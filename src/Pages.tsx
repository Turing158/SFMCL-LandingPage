import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Link } from "react-router-dom";
import {
  ArrowDownToLine,
  ArrowRight,
  ExternalLink,
  FileBox,
  Github,
  Info,
  Laptop,
  Monitor,
  Package,
  RefreshCw,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { RELEASES, REPO } from "./data";
import { Landscape } from "./Scene";
import type { ReleaseState } from "./useReleases";

// Published packages can lag behind the launcher preview.
const downloadVersion = "v1.1.3";

const downloadPlatforms = [
  {
    id: "windows",
    name: "Windows",
    icon: Monitor,
    description: "适用于 Windows 10 / 11，提供 x64 和 x86 两种架构。",
  },
  {
    id: "linux",
    name: "Linux",
    icon: Terminal,
    description: "适用于 Ubuntu 等基于 Debian 的发行版，提供 x64 和 ARM64 安装包。",
    fileName: "SFMCL-T installer.deb",
  },
  {
    id: "macos",
    name: "macOS",
    icon: Laptop,
    description: "适用于 macOS 14 及以上版本，提供 Apple 芯片与 Intel 芯片的安装包。",
    fileName: "SFMCL-T installer.dmg",
  },
] as const;

const downloadArchitectures = {
  windows: [
    { name: "x64", detail: "64 位" },
    { name: "x86", detail: "32 位" },
  ] as const,
  linux: [
    { name: "x64", detail: "x86_64 · .deb", size: 8_217_744 },
    { name: "ARM64", detail: "AArch64 · .deb", size: 8_162_782 },
  ],
  macos: [
    { name: "ARM64", detail: "Apple 芯片 · .dmg", size: 7_020_639 },
    { name: "x64", detail: "Intel 芯片 · .dmg", size: 7_260_812 },
  ],
};

const windowsPackages = [
  {
    name: "单文件版",
    icon: FileBox,
    description: "下载 EXE 后直接运行，需先安装 WebView2 Runtime。",
    fileName: "SFMCL-T.exe",
    sizes: { x64: 6_144_512, x86: 5_659_648 },
  },
  {
    name: "安装包版",
    icon: Package,
    description: "按安装向导完成设置，可联网补装 WebView2。",
    fileName: "SFMCL-T installer.exe",
    sizes: { x64: 6_280_573, x86: 6_096_028 },
  },
];

function ReleaseFeedback({ releaseState }: { releaseState: ReleaseState }) {
  if (releaseState.loading)
    return (
      <div className="release-feedback" role="status">
        <span className="loading-dot" />
        正在获取 GitHub 发布信息…
      </div>
    );
  if (releaseState.error)
    return (
      <div className="release-feedback feedback-error" role="status">
        <Info size={17} />
        <span>{releaseState.error}</span>
        <button className="text-link" onClick={releaseState.retry}>
          <RefreshCw size={14} />
          重试
        </button>
      </div>
    );
  if (!releaseState.releases.length)
    return (
      <div className="release-feedback">
        <Info size={17} />
        暂未找到已发布版本，可在 GitHub 查看项目最新进展。
      </div>
    );
  return null;
}

function DownloadAction({
  name,
  detail,
  platform,
  fileName,
  size,
}: {
  name: string;
  detail: string;
  platform: (typeof downloadPlatforms)[number]["id"];
  fileName: string;
  size: number;
}) {
  const folder = `downloads/${downloadVersion}/${platform}/${name.toLowerCase()}`;
  const href = `${import.meta.env.BASE_URL}${folder}/${encodeURIComponent(fileName)}`;

  return (
    <a
      className="button button-outline download-action"
      href={href}
      download={fileName}
      title={fileName}
    >
      <ArrowDownToLine size={17} aria-hidden="true" />
      <span>
        <strong>下载 {name}</strong>
        <small>
          {detail} · {(size / 1024 / 1024).toFixed(2)} MiB
        </small>
      </span>
    </a>
  );
}

function WindowsDownloadPackages() {
  return (
    <div className="download-packages">
      {windowsPackages.map(({ name, icon: Icon, description, fileName, sizes }) => (
        <section className="download-package" key={name}>
          <div className="download-package-heading">
            <span className="package-icon">
              <Icon size={22} aria-hidden="true" />
            </span>
            <h3>{name}</h3>
          </div>
          <p>{description}</p>
          <div className="download-actions" role="group" aria-label={name}>
            {downloadArchitectures.windows.map((architecture) => (
              <DownloadAction
                key={architecture.name}
                {...architecture}
                platform="windows"
                fileName={fileName}
                size={sizes[architecture.name]}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export function Download() {
  const [platformIndex, setPlatformIndex] = useState(0);
  const [cardSize, setCardSize] = useState<{ width: number; height: number }>();
  const cardContent = useRef<HTMLDivElement>(null);
  const platform = downloadPlatforms[platformIndex].id;

  useLayoutEffect(() => {
    const content = cardContent.current;
    if (!content) return;

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setCardSize({ width, height });
    });
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  function handlePlatformKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    const count = downloadPlatforms.length;
    let nextIndex: number;
    switch (event.key) {
      case "ArrowLeft":
        nextIndex = (platformIndex + count - 1) % count;
        break;
      case "ArrowRight":
        nextIndex = (platformIndex + 1) % count;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = count - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    setPlatformIndex(nextIndex);
    const tabs = event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    tabs[nextIndex]?.focus();
  }

  return (
    <main id="main-content" tabIndex={-1} className="inner-page download-page">
      <div className="container">
        <div className="page-heading centered">
          <h1>下一次冒险，从下载开始。</h1>
          <span className="version-label">
            <span className="status-dot" />
            {downloadVersion}
          </span>
        </div>
        <div className="download-layout">
          <div
            className="download-tabs"
            role="tablist"
            aria-label="下载平台"
            style={{ "--download-tab-index": platformIndex } as CSSProperties}
            onKeyDown={handlePlatformKeyDown}
          >
            {downloadPlatforms.map(({ id, name, icon: Icon }, index) => (
              <button
                key={id}
                type="button"
                id={`download-tab-${id}`}
                role="tab"
                aria-selected={platform === id}
                aria-controls={`download-panel-${id}`}
                tabIndex={platform === id ? 0 : -1}
                onClick={() => setPlatformIndex(index)}
              >
                <Icon size={17} aria-hidden="true" />
                {name}
              </button>
            ))}
          </div>
          <div className="download-card" style={cardSize}>
            <div className="download-card-content" ref={cardContent}>
              {downloadPlatforms.map((platformInfo) => {
                const { id, name, description } = platformInfo;
                const active = platform === id;
                return (
                  <div
                    key={id}
                    className="download-panel"
                    data-active={active}
                    data-compact={id !== "windows"}
                    id={`download-panel-${id}`}
                    role="tabpanel"
                    aria-labelledby={`download-tab-${id}`}
                    aria-hidden={!active}
                    inert={!active}
                    tabIndex={active ? 0 : -1}
                  >
                    <div className="download-panel-heading">
                      <h2>
                        SFMCL-T <span>· {name}</span>
                      </h2>
                      <p>{description}</p>
                    </div>
                    {id === "windows" ? (
                      <WindowsDownloadPackages />
                    ) : (
                      <div
                        className="download-actions"
                        role="group"
                        aria-label="处理器架构"
                      >
                        {downloadArchitectures[id].map((architecture) => (
                          <DownloadAction
                            key={architecture.name}
                            {...architecture}
                            platform={id}
                            fileName={platformInfo.fileName}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <div className="download-notes">
          <div>
            <ShieldCheck size={20} />
            <strong>运行前的准备</strong>
          </div>
          <p>
            启动 Minecraft Java 版时会优先使用已有的兼容 Java，缺少时默认联网下载并安装。
            {platform === "windows" && (
              <>
                单文件版还需要系统已安装{" "}
                <a
                  href="https://developer.microsoft.com/microsoft-edge/webview2/"
                  target="_blank"
                  rel="noreferrer"
                >
                  WebView2 Runtime <ExternalLink size={12} />
                </a>
                。
              </>
            )}
          </p>
          {platform === "windows" && (
            <p>
              x64 适用于 Windows 10 / 11 64 位系统。x86 适用于 Windows 10 32
              位系统，也可在 64 位 Windows 上运行。
              <Link to="/docs/bedrock">基岩版安装与启动</Link>仅在 Windows 开放测试，需对应的游戏许可。
            </p>
          )}
          {platform === "macos" && (
            <p>此版本未经 Developer ID 签名与 Apple 公证。若首次打开受到拦截，请先核实文件来源，再参阅
              <a href="https://support.apple.com/zh-cn/102445" target="_blank" rel="noreferrer">Apple 支持 <ExternalLink size={12} /></a>。
            </p>
          )}
          <Link to="/docs" className="text-link">
            下载后怎么开始？看看上手指南 <ArrowRight size={15} />
          </Link>
        </div>
        <div className="download-source">
          <div>
            <Terminal size={22} />
            <span>
              <strong>喜欢自己动手？</strong>
              <small>从源码运行，或为项目贡献一个新想法。</small>
            </span>
          </div>
          <a href={REPO} target="_blank" rel="noreferrer" className="text-link">
            查看源码与开发说明 <ExternalLink size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
      <Landscape className="download-landscape" />
    </main>
  );
}

export function Changelog({ releaseState }: { releaseState: ReleaseState }) {
  return (
    <main id="main-content" tabIndex={-1} className="inner-page changelog-page">
      <div className="container narrow-container">
        <div className="page-heading">
          <h1>每一步，都向新世界靠近。</h1>
          <p>这里展示项目在 GitHub 上发布的版本与更新记录。</p>
        </div>
        <ReleaseFeedback releaseState={releaseState} />
        <div className="release-timeline">
          {releaseState.releases.map((release) => (
            <article className="release-entry" key={release.id}>
              <div className="release-date">
                <span className="timeline-dot" />
                {release.published_at
                  ? new Intl.DateTimeFormat("zh-CN", {
                      dateStyle: "medium",
                      timeZone: "Asia/Shanghai",
                    }).format(new Date(release.published_at))
                  : "发布时间待确认"}
              </div>
              <div className="release-entry-content">
                <div className="release-entry-heading">
                  <h2>{release.name || release.tag_name}</h2>
                  <span className="version-label">
                    {release.prerelease ? "预发布" : "稳定版"}
                  </span>
                </div>
                <div className="release-body">
                  <Markdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      table: ({ children }) => (
                        <div
                          className="release-table-scroll"
                          role="region"
                          aria-label="更新日志表格"
                          tabIndex={0}
                        >
                          <table>{children}</table>
                        </div>
                      ),
                      a: ({ children, href }) => (
                        <a href={href} target="_blank" rel="noreferrer">
                          {children}
                        </a>
                      ),
                    }}
                  >
                    {release.body ||
                      "此版本未提供文字更新说明，请前往 GitHub 查看发布详情与文件。"}
                  </Markdown>
                </div>
                <a
                  href={release.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-link"
                >
                  查看发布详情 <ExternalLink size={15} aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
        <a
          href={RELEASES}
          target="_blank"
          rel="noreferrer"
          className="button button-outline"
        >
          <Github size={17} />
          查看全部 GitHub Releases <ExternalLink size={15} aria-hidden="true" />
        </a>
      </div>
    </main>
  );
}
