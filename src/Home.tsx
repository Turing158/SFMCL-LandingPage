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
            畅玩 Java 版，Windows 还可试用基岩版。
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
                  <img src="./assets/DefaultGameIcon/Minecraft.png" alt="" width="24" height="24" />
                </span>
                <span>
                  <strong>Java 版</strong>
                  <small>Fabric · 独立目录</small>
                </span>
                <Check size={16} />
              </div>
              <div>
                <span className="folder-icon">
                  <img src="./assets/element/bedrock.png" alt="" width="24" height="24" />
                </span>
                <span>
                  <strong>基岩版（测试中）</strong>
                  <small>Windows · UWP / GDK</small>
                </span>
                <Check size={16} />
              </div>
            </div>
            <h3>两个版本，分开管理。</h3>
            <p>管理 Java 版存档，在 Windows 试用基岩版。</p>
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
            <p>下载、安装一起看，最多同时连接 128 路。</p>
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
          <p>
            三个平台都支持 Minecraft Java 版。Windows 还可
            <Link to="/docs/bedrock" className="inline-doc-link">试用基岩版</Link>。
          </p>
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
          <p>Java 版有六种加载器可选，四种支持安装后修改。</p>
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
            Java 版 · Modrinth 与 CurseForge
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
            <h2>三步启动 Java 版。</h2>
            <p>想玩 Windows 基岩版？<Link to="/docs/bedrock" className="inline-doc-link">查看安装与启动指南</Link></p>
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
    ["支持哪些系统和游戏版本？", <>Java 版支持 Windows 10 / 11、Ubuntu 等 Debian 系发行版和 macOS 14 及以上版本。<Link to="/docs/bedrock" className="inline-doc-link">基岩版</Link>仅限 Windows，安装和启动仍在测试中。</>],
    ["需要自己安装 Java 吗？", <>Java 版优先使用本机环境，缺少时默认自动下载安装，详见<Link to="/docs/java" className="inline-doc-link">Java 与启动设置</Link>。基岩版无需 Java。</>],
    ["支持哪些登录方式？", <>Java 版支持 Microsoft、离线、LittleSkin 和<Link to="/docs/accounts" className="inline-doc-link">第三方登录</Link>。基岩版需要相应的游戏许可，请在微软商店登录拥有游戏的账号。</>],
    ["已有游戏可以导入吗？", <>Java 版可添加已有目录或<Link to="/docs/modpacks" className="inline-doc-link">导入整合包</Link>。Windows 已安装的基岩版会自动出现在「版本管理 → 基岩版」。</>],
    [
      "如何重新查看新手引导？",
      <>在「设置 → 启动器设置 → 新手引导」点击「重新查看引导」，跟随提示认识登录、目录、Java 和启动入口。也可阅读<Link to="/docs" className="inline-doc-link">快速上手</Link>。</>,
    ],
    [
      "可以同时运行多个游戏吗？",
      <>
        Java 版运行后点击「继续启动」即可多开，展开进程列表可分别管理。基岩版同一渠道只保留一个系统安装版本。Java 版多开详见
        <Link to="/docs/java" className="inline-doc-link">启动设置</Link>。
      </>,
    ],
    [
      "如何和好友一起联机？",
      <>
        Java 版房主对局域网开放世界，在「陶瓦联机」建房并分享邀请码。SFMCL 联机和自定义联机也可自动填写游戏端口。连接步骤与离线角色设置详见
        <Link to="/docs/multiplayer" className="inline-doc-link">联机教程</Link>。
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
