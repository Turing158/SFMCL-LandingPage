import { useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDownToLine,
  ArrowRight,
  Box,
  Check,
  ChevronRight,
  Coffee,
  Compass,
  ExternalLink,
  Folder,
  Github,
  Layers3,
  Monitor,
  Palette,
  Pipette,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import type { Theme } from "./App";
import { loaders, REPO, resourceGroups, VERSION } from "./data";
import { Landscape, MinecraftIcon } from "./Scene";
import LauncherPreview from "./LauncherPreview";
import ImportedModpack from "./ImportedModpack";
import { appearancePalettes } from "./appearancePalettes";
import { paletteVariables } from "../embed/sfmcl-ui/src/customPalette";
import HomeDeck from "./HomeDeck";
import MultiplayerInvite from "./MultiplayerInvite";

function Hero({ theme }: { theme: Theme }) {
  const heroGrid = useRef<HTMLDivElement>(null);
  const heroCopy = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const grid = heroGrid.current;
    const copy = heroCopy.current;
    const stage = grid?.closest<HTMLElement>(".deck-stage");
    const hero = grid?.parentElement;
    if (!grid || !copy || !stage || !hero) return;

    const fitPreview = () => {
      const gridStyle = getComputedStyle(grid);
      const heroStyle = getComputedStyle(hero);
      const frame = parseFloat(gridStyle.getPropertyValue("--hero-preview-frame"));
      const toolbar = grid.querySelector<HTMLElement>(".launcher-preview-holiday-controls")?.offsetHeight || 0;
      grid.style.setProperty("--hero-preview-toolbar-height", `${toolbar}px`);
      const availableHeight = stage.clientHeight - copy.offsetHeight
        - parseFloat(heroStyle.paddingTop) - parseFloat(heroStyle.paddingBottom)
        - parseFloat(gridStyle.rowGap) - 2;
      // Fit the original 7:4 window below the actual copy, including its frame.
      const width = Math.max(0, (availableHeight - frame - toolbar) * 1.75 + frame);
      grid.style.setProperty("--hero-preview-max-width", `${width}px`);
    };
    const observer = new ResizeObserver(fitPreview);
    observer.observe(stage);
    observer.observe(copy);
    const preview = grid.querySelector(".launcher-preview-slot");
    if (preview) observer.observe(preview);
    fitPreview();
    return () => observer.disconnect();
  }, []);

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-haze" aria-hidden="true" />
      <div className="hero-particles" aria-hidden="true">
        {Array.from({ length: 8 }, (_, index) => (
          <span key={index} />
        ))}
      </div>
      <span className="hero-cross cross-one" aria-hidden="true">
        +
      </span>
      <span className="hero-cross cross-two" aria-hidden="true">
        +
      </span>
      <div className="container hero-grid" ref={heroGrid}>
        <div className="hero-copy" ref={heroCopy}>
          <h1 id="hero-title">
            下一个世界，
            <br />
            <span className="hero-title-accent">
              从这里开始
              <svg viewBox="0 0 420 16" aria-hidden="true">
                <path d="M2 13h25V9h55V5h74V3h109v2h70v4h59v4h23" />
              </svg>
            </span>
            。
          </h1>
          <p className="hero-description">
            自动装好 Java，和好友一起出发。
          </p>
          <div className="hero-buttons">
            <Link to="/download" className="button button-primary">
              <ArrowDownToLine size={18} />
              免费下载 <ArrowRight size={17} />
            </Link>
            <a
              className="button button-outline"
              href={REPO}
              target="_blank"
              rel="noreferrer"
            >
              <Github size={18} />
              看看源码 <ExternalLink size={16} aria-hidden="true" />
            </a>
          </div>
          <div className="hero-meta">
            <span className="version-label">
              <span className="status-dot" />v{VERSION} · 界面预览
            </span>
            <span>Windows · Linux · macOS</span>
            <span>免费开源</span>
          </div>
        </div>
        <div className="hero-preview-column">
          <div className="hero-preview">
            <LauncherPreview theme={theme} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Features({ theme }: { theme: Theme }) {
  const [accent, setAccent] = useState(0);
  const [custom, setCustom] = useState<Partial<Record<Theme, string>>>({});
  const palette = appearancePalettes[accent];
  const colors = palette[theme];
  const customAccent = custom[theme];
  const preview = customAccent && paletteVariables({ ...colors, accent: customAccent });
  return (
    <section id="features" className="section features-section">
      <div className="container">
        <div className="section-heading feature-heading">
          <div>
            <h2>
              把准备交给启动器，
              <br />
              把时间留给世界。
            </h2>
          </div>
        </div>
        <div className="feature-grid">
          <article className="feature-card character-feature">
            <div className="card-label">
              <UserRound size={18} />
              <span>角色管理</span>
              <span className="mono">01</span>
            </div>
            <div className="character-visual">
              <div className="avatar-stage">
                <img
                  src="./assets/steve-front.png"
                  width="64"
                  height="128"
                  alt="Minecraft 默认角色像素形象"
                  loading="lazy"
                />
                <span className="stage-shadow" />
              </div>
              <div className="identity-card">
                <span className="mini-label">READY, PLAYER ONE</span>
                <strong>你好，冒险家。</strong>
                <span className="online-label">
                  <span className="status-dot" />
                  下一次出发，还是你。
                </span>
                <div className="identity-tags">
                  <span>Microsoft</span>
                  <span>离线角色</span>
                  <span>第三方登录</span>
                </div>
              </div>
            </div>
            <h3>带着熟悉的自己出发。</h3>
            <p>离线角色也能在本机游戏中换上皮肤。</p>
          </article>
          <article className="feature-card version-feature">
            <div className="card-label">
              <Folder size={18} />
              <span>版本管理</span>
              <span className="mono">02</span>
            </div>
            <div className="world-folders">
              <div>
                <span className="folder-icon">
                  <Folder size={24} />
                </span>
                <span>
                  <strong>原版生存</strong>
                  <small>Vanilla · 独立目录</small>
                </span>
                <Check size={16} />
              </div>
              <div>
                <span className="folder-icon">
                  <Layers3 size={24} />
                </span>
                <span>
                  <strong>模组冒险</strong>
                  <small>Fabric · 独立目录</small>
                </span>
                <Check size={16} />
              </div>
              <span className="folder-path mono">
                .minecraft / versions / your-world
              </span>
            </div>
            <h3>每个世界，各有空间。</h3>
            <p>管理模组、备份存档，随时翻看截图。</p>
          </article>
          <article className="feature-card download-feature">
            <div className="card-label">
              <ArrowDownToLine size={18} />
              <span>下载管理</span>
              <span className="mono">03</span>
            </div>
            <div className="download-illustration" aria-label="下载流程示意">
              <div>
                <Coffee size={24} aria-hidden="true" />
                <span>
                  Java 21<span className="mini-label">运行环境</span>
                </span>
                <Check size={17} />
              </div>
              <div className="illustration-progress">
                <span />
              </div>
              <div className="illustration-caption">
                <span>
                  <ShieldCheck size={13} /> 文件校验
                </span>
                <span>暂停 / 继续 / 重试</span>
              </div>
            </div>
            <h3>下载进度，心中有数。</h3>
            <p>自动安装所需的 Java，集中查看进度。</p>
          </article>
          <article
            className="feature-card appearance-feature"
            data-accent={preview ? "custom" : palette.id}
            style={{
              "--palette-accent": customAccent ?? colors.accent,
              "--palette-background": colors.bg,
              "--palette-panel": colors.panel,
              "--palette-soft": preview ? preview["--soft"] : colors.soft,
              "--palette-line": colors.line,
              "--palette-ink": colors.ink,
              "--palette-sidebar": colors.sidebar,
            } as CSSProperties}
          >
            <div className="card-label">
              <Palette size={18} />
              <span>外观定制</span>
              <span className="mono">04</span>
            </div>
            <div className="appearance-visual">
              <div className="palette-preview" aria-hidden="true">
                <div className="palette-stack" key={palette.id}>
                  <span className="palette-sheet palette-sheet-back" />
                  <span className="palette-sheet palette-sheet-front">
                    <span className="palette-sample" />
                    <span className="palette-stroke" />
                    <span className="palette-stroke palette-stroke-short" />
                    <span className="palette-strip">
                      <i /><i /><i />
                    </span>
                  </span>
                  <span className="palette-chip" />
                </div>
              </div>
              <div className="palette-picker" aria-label="主题配色预览">
                {appearancePalettes.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    className="palette-swatch"
                    style={{
                      "--swatch-color": item[theme].accent,
                      "--swatch-ink": item[theme].onAccent,
                    } as CSSProperties}
                    aria-label={`预览${item.name}`}
                    aria-pressed={!customAccent && accent === index}
                    onClick={() => {
                      setAccent(index);
                      setCustom({ ...custom, [theme]: undefined });
                    }}
                  >
                    {!customAccent && accent === index && <Check size={15} />}
                  </button>
                ))}
                <label
                  className="palette-swatch palette-custom"
                  data-selected={!!customAccent}
                  title="自定义主题强调色"
                  style={{ "--swatch-ink": preview ? preview["--on-accent"] : undefined } as CSSProperties}
                >
                  <Pipette size={15} aria-hidden="true" />
                  <input
                    type="color"
                    aria-label="自定义主题强调色"
                    value={customAccent ?? colors.accent}
                    onChange={(event) => setCustom({ ...custom, [theme]: event.target.value })}
                  />
                </label>
                <span aria-live="polite">{customAccent ? "自定义配色" : palette.name}</span>
              </div>
            </div>
            <h3>有像素感，也有你的风格。</h3>
            <p>四套预设，明暗模式也能分别调色。</p>
          </article>
        </div>
        <div className="feature-footnote">
          <Link to="/docs" className="text-link">
            看看所有功能 <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}

function Platform() {
  const technologies = [
    { icon: Box, name: "Rust", label: "扎实的核心" },
    { icon: Layers3, name: "Tauri 2", label: "轻巧的桌面体验" },
    { icon: Monitor, name: "跨平台", label: "Windows · Linux · macOS" },
    { icon: Github, name: "MIT", label: "开源，也自由" },
  ];
  return (
    <section className="section platform-section" id="platform">
      <div className="container">
        <div className="section-heading centered">
          <h2>像素之下，<br />是扎实的准备。</h2>
          <p>为 Minecraft Java 版而打造。</p>
        </div>
        <div className="tech-grid">
          {technologies.map((item) => (
            <article className="tech-card" key={item.name}>
              <item.icon size={38} strokeWidth={1.4} />
              <strong>{item.name}</strong><h3>{item.label}</h3>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Loaders() {
  return (
    <section className="section loader-section" id="loaders">
      <div className="container">
        <div className="section-heading centered">
          <h2>原版，或不止原版。</h2>
          <p>安装时有六种选择，装好后也能修改。</p>
        </div>
        <div className="loader-ribbon" style={{ "--loader-count": loaders.length } as CSSProperties}>
          <div className="loader-ribbon-viewport">
            <div className="loader-rope-track" aria-hidden="true">
              <svg className="loader-rope" viewBox={`0 0 ${(loaders.length * 2 + 1) * 180} 44`} preserveAspectRatio="none">
                <path d={`M0 6 ${Array.from({ length: loaders.length * 2 + 1 }, (_, index) =>
                  `Q${index * 180 + 90} 38 ${(index + 1) * 180} 6`).join(" ")}`} />
              </svg>
            </div>
            <div className="loader-marquee">
              {[0, 1].map((copy) => (
                <ul
                  key={copy}
                  className="loader-group"
                  aria-label={copy === 0 ? "支持的加载器" : undefined}
                  aria-hidden={copy === 1 ? true : undefined}
                >
                  {loaders.map((item, index) => (
                    <li key={item.name} className="loader-card">
                      <span className="loader-eyelet" aria-hidden="true" />
                      <span
                        className="loader-card-face"
                        style={{ animationDelay: `${index * -0.8}s` }}
                      >
                        <span className="loader-icon">
                          <img
                            src={`./assets/loaders/${item.image}`}
                            alt=""
                            width="48"
                            height="48"
                            loading="eager"
                            draggable={false}
                          />
                        </span>
                        <strong>{item.name}</strong>
                      </span>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </div>
        <div className="loader-guide">
          <Link to="/docs/install" className="text-link">了解如何安装与修改加载器 <ArrowRight size={16} /></Link>
        </div>
      </div>
    </section>
  );
}

function Resources() {
  const [selected, setSelected] = useState(0);
  const group = resourceGroups[selected];
  return (
    <section className="section resource-section" id="resources">
      <div className="container">
        <div className="section-heading resource-heading">
          <div>
            <h2>给世界，加点新鲜感。</h2>
          </div>
          <span className="resource-source">
            <Compass size={16} />
            连接 Modrinth 与 CurseForge
          </span>
        </div>
        <div className="resource-selector" aria-label="选择资源分类">
          {resourceGroups.map((item, index) => (
            <button
              aria-pressed={selected === index}
              key={item.id}
              className={selected === index ? "selected" : ""}
              onClick={() => setSelected(index)}
            >
              {item.name}
              {selected === index && <Check size={15} aria-hidden="true" />}
            </button>
          ))}
        </div>
        <div className="resource-description" key={group.id} aria-live="polite">
          <h3>{group.heading}</h3>
          <p>{group.description}</p>
        </div>
        <div className="resource-grid" aria-live="polite">
          {group.cards.map((card, index) => (
            <a
              className="resource-card"
              key={card.slug}
              href={`https://modrinth.com/${card.slug === "iris" ? "mod" : group.projectType}/${card.slug}`}
              target="_blank"
              rel="noreferrer"
              aria-label={`${card.localizedName ? card.localizedName.name + " · " : ""}${card.title}（在新标签页打开项目页）`}
            >
              <div className="resource-art resource-project-art" style={{ "--art-tint": card.tint } as CSSProperties}>
                <div className="resource-art-grid" aria-hidden="true" />
                <span className="art-index" aria-hidden="true">0{index + 1}</span>
                <img className="resource-project-icon" src={`./assets/resource-${card.slug}.png`}
                  alt={`${card.title} 项目图标`} width={82} height={82} loading="lazy" decoding="async" />
                <span className="resource-tag">{card.localizedName?.name ?? card.tag}</span>
                <ExternalLink className="resource-art-arrow" size={19} aria-hidden="true" />
              </div>
              <div className="resource-card-copy">
                <h4>{card.title}</h4>
                <p>{card.desc}</p>
              </div>
            </a>
          ))}
        </div>
        <div className="resource-footer">
          <Link to="/docs/resources" className="text-link">
            探索资源中心 <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}

function QuickStart() {
  const steps = [
    {
      icon: "steve-head",
      title: "选择你的角色",
      text: "登录账号，或创建离线角色。",
      note: "角色管理",
    },
    {
      icon: "grass-block",
      title: "准备我的世界",
      text: "安装版本与加载器，或导入整合包。",
      note: "版本管理",
    },
    {
      icon: "diamond-sword",
      title: "开始这次冒险",
      text: "点击「开始游戏」，自动补齐 Java。",
      note: "开始游戏",
    },
  ];
  return (
    <section className="section quickstart-section" id="quickstart">
      <div className="container">
        <div className="section-heading">
          <div>
            <h2>三步，然后出发。</h2>
            <p>首次打开时，跟着新手引导试一遍。</p>
          </div>
        </div>
        <div className="steps-grid">
          {steps.map((step, index) => (
            <article className="step" key={step.title}>
              <div className="step-top">
                <span className="step-number mono">0{index + 1}</span>
                <MinecraftIcon file={step.icon} size={25} />
              </div>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
              <span className="step-note">
                <span className="tiny-square" />
                {step.note}
              </span>
            </article>
          ))}
        </div>
        <div className="quickstart-guide">
          <Link to="/docs" className="button button-outline">打开上手指南 <ArrowRight size={16} /></Link>
        </div>
      </div>
    </section>
  );
}

function Faq() {
  const questions: [string, ReactNode][] = [
    ["支持哪些系统？", "支持 Windows 10 / 11、Ubuntu 等基于 Debian 的 Linux 发行版和 macOS 14 及以上版本。可在下载页按处理器架构选择安装包。"],
    ["需要自己安装 Java 吗？", <>通常不用。启动器优先使用已有的兼容 Java，缺少时默认联网下载安装。也可以手动下载或添加本机环境，详见<Link to="/docs/java" className="faq-doc-link">Java 与启动设置</Link>。</>],
    ["支持哪些登录方式？", <>支持 Microsoft、离线、LittleSkin 和第三方登录。离线皮肤仅在本机游戏中显示。详见<Link to="/docs/accounts" className="faq-doc-link">角色与登录</Link>。</>],
    ["已有游戏可以导入吗？", <>可以。添加已有游戏目录或拖入整合包。已安装的版本也可以制作、导出或更新整合包。详见<Link to="/docs/modpacks" className="faq-doc-link">整合包指南</Link>。</>],
    [
      "如何重新查看新手引导？",
      <>在「设置 → 启动器设置 → 新手引导」点击「重新查看引导」，跟随提示认识登录、目录、Java 和启动入口。也可阅读<Link to="/docs" className="faq-doc-link">快速上手</Link>。</>,
    ],
    [
      "可以同时运行多个游戏吗？",
      <>
        可以。点击「继续启动」可启动另一实例，展开进程列表可分别管理。隐藏到托盘会在启动进度达到 100% 后保存界面，重新显示后恢复操作；退出启动器后游戏继续运行。操作详见
        <Link to="/docs/java" className="faq-doc-link">启动设置</Link>。
      </>,
    ],
    [
      "如何和好友一起联机？",
      <>
        房主对局域网开放世界，在「陶瓦联机」建房并分享邀请码。SFMCL 联机和自定义联机也可自动填写游戏端口。连接步骤与离线角色设置详见
        <Link to="/docs/multiplayer" className="faq-doc-link">联机教程</Link>。
      </>,
    ],
  ];
  return (
    <section className="section faq-section" id="faq">
      <div className="container faq-grid">
        <div>
          <h2>
            出发前，
            <br />
            你可能想知道。
          </h2>
          <a
            href={`${REPO}/issues`}
            target="_blank"
            rel="noreferrer"
            className="text-link"
          >
            还有问题？告诉我们 <ExternalLink size={15} aria-hidden="true" />
          </a>
        </div>
        <div className="faq-list">
          {questions.map(([question, answer], index) => (
            <details key={question} name="home-faq">
              <summary>
                <span className="mono">0{index + 1}</span>
                <h3>{question}</h3>
                <ChevronRight size={19} />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Cta() {
  return (
    <section className="cta-section">
      <span className="cta-backdrop" aria-hidden="true" />
      <div className="container cta-inner">
        <div>
          <h2>
            世界已经在那里。
            <br />
            就等你出发。
          </h2>
          <p>免费、开源，为冒险而准备。</p>
          <Link to="/download" className="button button-lime">
            <ArrowDownToLine size={18} />
            下载 SFMCL-T <ArrowRight size={17} />
          </Link>
        </div>
        <div className="cta-art">
          <span className="cta-pixel-word">
            LET'S
            <br />
            PLAY.
          </span>
          <Landscape variant="plains" />
        </div>
      </div>
    </section>
  );
}

export default function Home({
  theme,
  footer,
}: {
  theme: Theme;
  footer: ReactNode;
}) {
  return (
    <HomeDeck slides={[
      { id: "intro", title: "从这里开始", content: <Hero theme={theme} /> },
      { id: "platform", title: "像素之下", content: <Platform /> },
      { id: "features", title: "准备好冒险", content: <Features theme={theme} /> },
      { id: "modpacks", title: "装下新世界", content: <ImportedModpack /> },
      { id: "loaders", title: "不止原版", content: <Loaders /> },
      { id: "resources", title: "发现新鲜感", content: <Resources /> },
      { id: "multiplayer", title: "一起开个世界", content: <MultiplayerInvite /> },
      { id: "quickstart", title: "三步出发", content: <QuickStart /> },
      { id: "faq", title: "出发前的疑问", content: <Faq /> },
      { id: "download", title: "下一次冒险", content: <><Cta />{footer}</> },
    ]} />
  );
}
