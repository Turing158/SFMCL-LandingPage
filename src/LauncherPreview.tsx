import { useCallback, useEffect, useRef, useState } from "react";
import { Monitor, Play, RotateCcw } from "lucide-react";
import type { Theme } from "./App";

const videoSource = "https://player.bilibili.com/player.html?isOutside=true&aid=117715440244869&bvid=BV1Sv1CzTE1m&cid=44100028646&p=1&autoplay=0";

export default function LauncherPreview({ theme }: { theme: Theme }) {
  const [showingVideo, setShowingVideo] = useState(false);
  const [slideVisible, setSlideVisible] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [closing, setClosing] = useState(false);
  const [scale, setScale] = useState(1);
  const [holiday, setHoliday] = useState<{ name: string; daily: boolean } | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const closeTimer = useRef<number | null>(null);
  const initialSource = useRef(`./embed/sfmcl-ui/index.html?theme=${theme}`);
  const openPreview = useCallback(() => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
    setClosing(false);
    setExpanded(true);
  }, []);
  const closePreview = useCallback(() => {
    if (closeTimer.current !== null) return;
    setClosing(true);
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = null;
      setExpanded(false);
      setClosing(false);
    }, 180);
  }, []);
  useEffect(
    () => () => {
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    },
    [],
  );
  const syncTheme = () =>
    frame.current?.contentWindow?.postMessage(
      { type: "sfmcl-preview-theme", theme },
      location.origin,
    );
  const syncMotion = useCallback(() => {
    const slide = panel.current?.closest<HTMLElement>(".deck-slide");
    frame.current?.contentWindow?.postMessage(
      {
        type: "sfmcl-preview-motion",
        paused: frame.current.hidden || slide?.dataset.visible === "false" || slide?.dataset.motion === "running",
      },
      location.origin,
    );
  }, []);
  useEffect(syncTheme, [theme]);
  useEffect(syncMotion, [showingVideo, syncMotion]);
  useEffect(() => {
    const slide = panel.current?.closest<HTMLElement>(".deck-slide");
    if (!slide) return;
    const updateSlide = () => {
      setSlideVisible(slide.dataset.visible !== "false");
      syncMotion();
    };
    const observer = new MutationObserver(updateSlide);
    observer.observe(slide, { attributes: true, attributeFilter: ["data-visible", "data-motion"] });
    updateSlide();
    return () => observer.disconnect();
  }, [syncMotion]);
  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const resize = () => setScale(element.clientWidth / 1120);
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    resize();
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    frame.current?.contentWindow?.postMessage(
      { type: "sfmcl-preview-expanded", expanded },
      location.origin,
    );
    if (!expanded) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement as HTMLElement | null;
    const saved: { element: HTMLElement; inert: boolean }[] = [];
    let element: HTMLElement | null = panel.current;
    while (element?.parentElement) {
      for (const sibling of element.parentElement.children) {
        if (sibling !== element && sibling instanceof HTMLElement) {
          saved.push({ element: sibling, inert: sibling.inert });
          sibling.inert = true;
        }
      }
      element = element.parentElement;
    }
    document.body.style.overflow = "hidden";
    frame.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = previousOverflow;
      saved.forEach(({ element, inert }) => {
        element.inert = inert;
      });
      const target = previousFocus?.isConnected
        ? previousFocus
        : frame.current;
      target?.focus({ preventScroll: true });
    };
  }, [expanded]);
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (
        event.origin !== location.origin ||
        event.source !== frame.current?.contentWindow
      )
        return;
      const data = event.data;
      if (data?.type === "sfmcl-preview-ready") {
        syncMotion();
        frame.current?.contentWindow?.postMessage(
          { type: "sfmcl-preview-holiday-query" }, location.origin,
        );
      }
      if (data?.type === "sfmcl-preview-holiday-state" &&
          typeof data.daily === "boolean") {
        setHoliday(typeof data.name === "string"
          ? { name: data.name, daily: data.daily } : null);
      }
      if (data?.type === "sfmcl-preview-close" && expanded) closePreview();
      if (data?.type === "sfmcl-preview-expand") {
        if (data.expanded === true && !showingVideo) openPreview();
        else if (expanded) closePreview();
      }
      if (
        data?.type === "sfmcl-preview-wheel" &&
        !expanded &&
        Number.isFinite(data.deltaY)
      ) {
        const unit =
          data.deltaMode === 1 ? 16 : data.deltaMode === 2 ? innerHeight : 1;
        const delta = Math.max(-320, Math.min(320, data.deltaY * unit));
        const scrollEvent = new CustomEvent("sfmcl-site-wheel", {
          detail: { deltaY: delta }, cancelable: true,
        });
        if (!window.dispatchEvent(scrollEvent)) return;
        window.scrollBy({
          top: delta,
          behavior: "instant",
        });
      }
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && expanded) closePreview();
    };
    window.addEventListener("message", onMessage);
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("message", onMessage);
      window.removeEventListener("keydown", escape);
    };
  }, [expanded, showingVideo, closePreview, openPreview, syncMotion]);
  return (
    <>
      <div className={`launcher-preview-slot ${holiday ? "has-holiday-controls" : ""}`}>
        <div
          ref={panel}
          className={`launcher-preview-panel ${expanded ? "is-expanded" : ""} ${closing ? "is-closing" : ""}`}
        >
          {expanded && (
            <button
              className="launcher-preview-backdrop"
              onClick={closePreview}
              aria-label="关闭放大预览"
              tabIndex={-1}
            />
          )}
          {!expanded && (
            <div className="launcher-preview-sign">
              <div className="launcher-preview-switch" role="group" aria-label="展示内容">
                <button type="button" aria-pressed={!showingVideo} onClick={() => setShowingVideo(false)}>
                  <Monitor size={15} aria-hidden="true" />
                  软件
                </button>
                <button type="button" aria-pressed={showingVideo} onClick={() => setShowingVideo(true)}>
                  <Play size={15} aria-hidden="true" />
                  视频
                </button>
              </div>
            </div>
          )}
          <div className="launcher-preview">
            <div className="launcher-viewport" ref={viewport}>
              <iframe
                ref={frame}
                className="launcher-software-frame"
                src={initialSource.current}
                title="SFMCL-T 原版前端界面"
                hidden={showingVideo}
                width="1120"
                height="640"
                style={{ transform: `scale(${scale})` }}
                onLoad={() => { syncTheme(); syncMotion(); }}
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
              />
              {showingVideo && slideVisible && (
                <iframe
                  className="launcher-video-frame"
                  src={videoSource}
                  title="SFMCL-T 演示视频（哔哩哔哩）"
                  scrolling="no"
                  sandbox="allow-scripts allow-same-origin"
                  allowFullScreen
                />
              )}
            </div>
            {holiday && (
              <div className="launcher-preview-holiday-controls" data-hidden={showingVideo}>
                <span role="status">{holiday.name} · {holiday.daily ? "日常界面" : "节日界面"}</span>
                <button
                  type="button"
                  className="launcher-preview-holiday-toggle"
                  onClick={() => frame.current?.contentWindow?.postMessage(
                    { type: "sfmcl-preview-holiday-toggle", daily: !holiday.daily }, location.origin,
                  )}
                >
                  <RotateCcw size={15} aria-hidden="true" />
                  {holiday.daily ? "恢复节日界面" : "切回日常界面"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
