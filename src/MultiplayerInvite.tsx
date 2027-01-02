import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Copy, UsersRound } from "lucide-react";
import { Link } from "react-router-dom";
import "./multiplayer-invite.css";

const exampleInvite = "ABCD-EFGH";

export default function MultiplayerInvite() {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "manual">(
    "idle",
  );
  const resetCopy = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  useEffect(() => () => clearTimeout(resetCopy.current), []);

  const copyInvite = async () => {
    try {
      if (!navigator.clipboard?.writeText)
        throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(exampleInvite);
      setCopyState("copied");
    } catch {
      setCopyState("manual");
    }
    clearTimeout(resetCopy.current);
    resetCopy.current = setTimeout(() => setCopyState("idle"), 3000);
  };

  const copyCaption =
    copyState === "copied"
      ? "邀请码 · 已复制"
      : copyState === "manual"
        ? "请手动复制下方邀请码"
        : "邀请码";

  return (
    <section
      className="section multiplayer-section"
      id="multiplayer"
      aria-labelledby="multiplayer-title"
    >
      <div className="container multiplayer-grid">
        <div className="multiplayer-copy">
          <div className="multiplayer-label">
            <UsersRound size={18} aria-hidden="true" />
            <span>Java 版好友联机</span>
          </div>
          <h2 id="multiplayer-title">
            好世界，
            <br className="multiplayer-title-break" />
            <span className="multiplayer-accent">
              一起分享。
              <svg viewBox="0 0 330 14" aria-hidden="true">
                <path d="M0 11h30V7h60V3h150v4h60v4h30" />
              </svg>
            </span>
          </h2>
          <p className="multiplayer-lead">
            从一个人的存档，
            <br className="multiplayer-desktop-break" />
            到我们一起的世界。
          </p>
          <p className="multiplayer-description">
            开放世界，分享邀请码。
            <br className="multiplayer-desktop-break" />
            加入房间，在游戏多人列表找到好友。
          </p>
          <div className="multiplayer-actions">
            <Link
              to="/docs/multiplayer"
              className="button button-primary multiplayer-tutorial"
            >
              看看怎么联机 <ArrowRight size={19} aria-hidden="true" />
            </Link>
          </div>
          <div className="multiplayer-modes" aria-label="支持的联机方式">
            <span>陶瓦联机</span>
            <span>SFMCL 联机</span>
            <span>自定义联机</span>
          </div>
        </div>

        <div className="multiplayer-visual">
          <div className="multiplayer-photo multiplayer-frame">
            <img
              src="./assets/minecraft-wiki/plains.webp"
              alt="Minecraft 平原与森林，一起探索的方块世界"
              width={960}
              height={540}
              loading="lazy"
              decoding="async"
            />
            <div className="multiplayer-photo-shade" aria-hidden="true" />
            <div className="multiplayer-photo-caption">
              <span className="tiny-square" aria-hidden="true" />
              这个世界，给你留了位置。
            </div>
            <span className="multiplayer-photo-word" aria-hidden="true">
              LET&apos;S PLAY
              <br />
              TOGETHER.
            </span>
          </div>

          <div className="multiplayer-badge">
            <img
              src="./assets/minecraft-wiki/steve-head.png"
              alt=""
              width={34}
              height={34}
              loading="lazy"
            />
            <span>
              下次见面，<strong>在同一个世界。</strong>
            </span>
          </div>

          <article
            className="multiplayer-invite-card multiplayer-frame"
            aria-labelledby="multiplayer-room-title"
          >
            <div className="multiplayer-invite-heading">
              <span className="multiplayer-room-symbol">
                <UsersRound size={20} aria-hidden="true" />
              </span>
              <div>
                <p className="multiplayer-invite-kicker">一份来自好友的邀请</p>
                <h3 id="multiplayer-room-title">周末，一起回家。</h3>
              </div>
              <span className="multiplayer-demo-tag">房间示意</span>
            </div>
            <p className="multiplayer-room-version">
              <span className="tiny-square" aria-hidden="true" />
              Minecraft 1.21.4 · 原版生存
            </p>
            <div className="multiplayer-invite-code">
              <div>
                <span
                  className="multiplayer-code-caption"
                  role="status"
                  aria-live="polite"
                  aria-atomic="true"
                >
                  <span className="sr-only">{copyCaption}</span>
                  <span
                    className="multiplayer-caption-layer"
                    data-active={copyState === "idle"}
                    aria-hidden="true"
                  >
                    邀请码
                  </span>
                  <span
                    className="multiplayer-caption-layer"
                    data-active={copyState === "copied"}
                    aria-hidden="true"
                  >
                    邀请码 · 已复制
                  </span>
                  <span
                    className="multiplayer-caption-layer"
                    data-active={copyState === "manual"}
                    aria-hidden="true"
                  >
                    请手动复制下方邀请码
                  </span>
                </span>
                <strong>{exampleInvite}</strong>
              </div>
              <button
                type="button"
                className="multiplayer-copy-button"
                onClick={() => void copyInvite()}
                aria-label={`复制邀请码 ${exampleInvite}`}
              >
                <span
                  className="multiplayer-copy-content"
                  data-active={copyState !== "copied"}
                  aria-hidden="true"
                >
                  <Copy size={15} />
                  <span>复制邀请</span>
                </span>
                <span
                  className="multiplayer-copy-content"
                  data-active={copyState === "copied"}
                  aria-hidden="true"
                >
                  <Check size={15} aria-hidden="true" />
                  <span>已复制</span>
                </span>
              </button>
            </div>
            <div className="multiplayer-invite-footer">
              <span>
                <i className="tiny-square" aria-hidden="true" />
                SFMCL 联机
              </span>
              <span>
                你的小队，等你集合 <ArrowRight size={13} aria-hidden="true" />
              </span>
            </div>
          </article>
          <span
            className="multiplayer-cross multiplayer-cross-one"
            aria-hidden="true"
          >
            +
          </span>
          <span
            className="multiplayer-cross multiplayer-cross-two"
            aria-hidden="true"
          >
            +
          </span>
          <span className="multiplayer-dots" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
