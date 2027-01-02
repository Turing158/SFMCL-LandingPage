import type {
  Bootstrap,
  DownloadFile,
  ResourceInstallPlan,
  Settings,
  Tasks,
  Version,
  VersionSettings,
} from "./src/types";
import type { HomeContentConfig } from "./src/homeContentConfig";
import { playerPreviewDefaults } from "./src/playerPreview";
import type { MultiplayerSnapshot } from "./src/useMultiplayer";
import { version as launcherVersion } from "./source-manifest.json";
import { localModSamples, sampleCategories, searchSamples } from "./resourceSamples";
import { createLaunchSimulation } from "./launchSimulation";
import { getHostLaunch, getHostLaunches } from "./src/launchState";
import { independentGroups, launchSettingDefaults, resolveGameSettings, withJavaPaths } from "./src/gameSettings";
import { createModpackPreview } from "./modpackPreview";
import { networkProxyDefaults } from "./src/networkProxy";
import { createLoaderPreview, javaPackages, sampleLoaders, searchJava } from "./runtimeSamples";
import { createWorldPreview, sampleScreenshots } from "./worldPreview";
import { createBedrockPreview } from "./bedrockPreview";
import { createDownloadPreview } from "./downloadPreview";
import { directDownloadFile } from "./src/directDownload";

// Only the browser/IPC boundary is adapted. The application components and CSS
// are the original files, and all demo operations stay in this frame's memory.
// Register before the application mounts so dropped files and links cannot open
// desktop import overlays or replace the browser preview with a dropped URL.
const previewDragEvents = ["dragenter", "dragover", "dragleave", "drop"] as const;
const ignorePreviewDrop = (event: DragEvent) => {
  event.preventDefault();
  event.stopImmediatePropagation();
  if (event.dataTransfer) event.dataTransfer.dropEffect = "none";
};
previewDragEvents.forEach((event) =>
  window.addEventListener(event, ignorePreviewDrop, true),
);
if (import.meta.hot)
  import.meta.hot.dispose(() => {
    previewDragEvents.forEach((event) =>
      window.removeEventListener(event, ignorePreviewDrop, true),
    );
  });

const desktopDropEvents = new Set([
  "tauri://drag-enter",
  "tauri://drag-over",
  "tauri://drag-leave",
  "tauri://drag-drop",
  "yggdrasil-card-drop",
]);
type Payload = Record<string, any>;
const theme =
  new URLSearchParams(location.search).get("theme") === "dark"
    ? "dark"
    : "light";
const directory = "C:/Minecraft";
const data: Bootstrap = {
  version: launcherVersion,
  desktopCapabilities: {
    platform: "windows", hardwareAccelerationSetting: true, hideToTray: true,
    powershellAvailable: true,
  },
  dataDir: "C:/SFMCL-T",
  backgroundPath: "/assets/minecraft-wiki/forest.webp",
  defaultDownloadCacheDir: "C:/SFMCL-T/downloads/cache",
  players: [
    {
      uuid: "showcase-alex",
      name: "Alex",
      online: false,
      skin: "",
      slim: false,
    },
    {
      uuid: "showcase-steve",
      name: "Steve",
      online: false,
      skin: "",
      slim: false,
    },
  ],
  settings: {
    ...launchSettingDefaults,
    schemaVersion: 1,
    onboardingVersion: 1,
    gameDirs: [{ name: "我的世界", path: directory }],
    activeDir: directory,
    activeVersion: "1.21.4",
    activePlayer: "showcase-alex",
    javaPath: "",
    javaPaths: ["C:/Java/jdk-21/bin/javaw.exe"],
    autoMemory: true,
    memoryMb: 4096,
    isolation: true,
    fullscreen: false,
    width: 1280,
    height: 720,
    windowTitle: "",
    customInfo: "SFMCL-T",
    jvmArgsEnabled: false,
    jvmArgs: "",
    gameArgs: "",
    theme,
    accent: "forest",
    interfaceMotion: "on",
    titlebarTabs: true,
    autoUpdate: false,
    backgroundType: "none",
    background: "",
    backgroundOverlayOpacity: 65,
    backgroundBlur: 0,
    hardwareAcceleration: true,
    homeCleanMode: false,
    homeNoticeLayout: "masonry",
    ...playerPreviewDefaults,
    downloadTaskDisplay: "always",
    minecraftDownloadSource: "auto",
    autoDownloadJava: true,
    networkProxy: networkProxyDefaults,
    downloadConcurrency: 8,
    downloadConnectionLimit: 16,
    downloadCacheDir: "",
    microsoftClientId: "",
    closeOnLaunch: false,
  },
};
const versions: Version[] = [
  { id: "1.21.4", loader: "Vanilla", javaMajor: 21, favorite: true },
  { id: "1.20.1-Fabric", loader: "Fabric", javaMajor: 17, favorite: true },
  { id: "1.21.1-NeoForge", loader: "NeoForge", javaMajor: 21, favorite: true },
  { id: "1.20.1-Forge", loader: "Forge", javaMajor: 17, favorite: false },
  { id: "1.19.4-Quilt", loader: "Quilt", javaMajor: 17, favorite: false },
  { id: "1.16.5-OptiFine", loader: "OptiFine", javaMajor: 8, favorite: false },
  { id: "1.12.2-LiteLoader", loader: "LiteLoader", javaMajor: 8, favorite: false },
].map((version) => ({
  ...version,
  version: version.id.split("-")[0],
  kind: "release",
  path: `${directory}/.minecraft/versions/${version.id}`,
  directory,
  icon: "",
}));
const fabricVersion = versions[1];
let localMods = localModSamples(fabricVersion.path);
const worlds = createWorldPreview(fabricVersion.path);
const screenshots = new Map([versions[0], fabricVersion].map((v) => [v.id, sampleScreenshots()]));
const loaderPreview = createLoaderPreview(versions);
const tasks: Tasks = {
  jobs: [{
    id: "showcase-install", title: "安装 Minecraft 1.21.4", status: "completed", clearable: true,
    steps: ["检查环境", "下载游戏", "安装完成"].map((name) => ({
      name, status: "completed", detail: "成功",
    })),
    currentStep: 2, log: ["Minecraft 1.21.4 安装成功"],
  }, {
    id: "showcase-crash", title: "启动 1.20.1-Fabric（示例）", status: "failed", clearable: true,
    steps: [{ name: "启动 Java", status: "failed", detail: "Minecraft 异常退出" }],
    currentStep: 0, log: [],
    crashReport: {
      category: "mod", title: "缺少模组依赖",
      description: "此示例中的模组需要 Fabric API，Minecraft 因缺少依赖而退出。",
      suggestions: ["在对应版本的本地模组中检查 Fabric API。", "安装与 Minecraft 版本匹配的依赖后重新启动。"],
      exitCode: 1, acknowledged: true,
    },
  }, {
    id: "showcase-retry", title: "安装 Fabric API（重试示例）", status: "failed",
    clearable: true, retry: { kind: "modInstall" },
    steps: [{ name: "安装模组", status: "failed", detail: "示例安装中断，可点击重试" }],
    currentStep: 0, error: "此失败状态用于演示任务重试。", log: ["示例安装中断"],
  }],
  downloads: ["Minecraft 1.21.4", "Fabric API", "Sodium", "资源文件（重试示例）"].map((title, i) => ({
    id: `showcase-download-${i}`,
    title,
    status: i === 0 ? "running" : i === 1 ? "paused" : i === 2 ? "completed" : "failed",
    downloaded: i === 2 ? 104857600 : 67108864,
    total: 104857600,
    unknownSize: false,
    completed: i === 2 ? 80 : 51,
    failed: i === 3 ? 1 : 0,
    error: i === 3 ? "示例连接中断，可点击重试" : undefined,
    fileCount: 80,
    speed: i === 0 ? 5242880 : 0,
    workers: i === 0 ? 8 : 0,
    steps: [],
  })),
};
let homeContent: HomeContentConfig = {
  schemaVersion: 1,
  widgets: [
    { id: "showcase:player", type: "player", visible: true },
    { id: "showcase:version", type: "version", visible: true },
    { id: "builtin:notices", type: "notices", visible: true },
    {
      id: "showcase:guide", type: "info", visible: true,
      title: "试试直链下载与任务重试",
      content: "下载中心 → 直链下载 / 重试",
      note: "操作仅在浏览器中模拟，不会下载文件。刷新即可重置。",
    },
  ],
};
const notices: Payload[] = [
  {
    id: "showcase:welcome",
    preset: false,
    title: `SFMCL-T ${launcherVersion} 更新亮点`,
    category: "新版功能",
    content:
      "在「下载中心」点击「直链下载」，填写 HTTP / HTTPS 文件链接和示例保存位置，体验下载队列。\n\n点击失败下载或操作任务的「重试」，可查看模拟进度与完成状态。加入 SFMCL 联机或自定义房间后，还会显示游戏多人列表中的房间名称。",
  },
];
const hidden: string[] = [];
const versionSettings = new Map<string, VersionSettings>();
const copy = <T>(value: T): T => structuredClone(value);
const launchSimulation = createLaunchSimulation(tasks);
const bedrock = createBedrockPreview(launchSimulation.recordCompletedJob);
const modpackPreview = createModpackPreview(versions, launchSimulation.recordCompletedJob);
if (import.meta.hot) import.meta.hot.dispose(() => launchSimulation.dispose());
const downloadFiles = new Map(tasks.downloads.map((download) => [
  download.id,
  Array.from({ length: download.fileCount }, (_, index): DownloadFile => {
    const completed = download.status === "completed" || index < download.completed;
    const active = !completed && index < download.completed + 2;
    const name = index === 0 ? "client.jar" : `library-${index + 1}.jar`;
    const path = `${directory}/.minecraft/${index === 0 ? "versions/1.21.4" : "libraries"}/${name}`;
    const total = index === 0 ? 28311552 : 1048576;
    return {
      spec: { url: "", path, size: total },
      status: completed ? "completed" : active ? download.status : "queued",
      downloaded: completed ? total : active ? Math.floor(total * .64) : 0,
      total,
      attempts: completed || active ? 1 : 0,
    };
  }),
]));
const downloads = createDownloadPreview(launchSimulation, downloadFiles);
if (import.meta.hot) import.meta.hot.dispose(() => downloads.dispose());
const gameSettings = () => copy(data.settings);
// Removing an entry from the picker does not uninstall it. A scan can find it again.
const installedJava = new Set(data.settings.javaPaths);
const javaRuntime = (path: string) => {
  const item = javaPackages.find((entry) => path.includes(entry.id));
  return {
    path, major: item?.major ?? 21, version: item?.version ?? "21.0.1",
    architecture: item?.architecture ?? "x64",
  };
};
function installJava(item: (typeof javaPackages)[number], versionId?: string) {
  const path = `C:/SFMCL-T/java/${item.id}/bin/javaw.exe`;
  installedJava.add(path);
  const config = versionId && versionSettings.get(versionId);
  const add = (paths: string[]) => {
    if (!paths.includes(path)) paths.push(path);
  };
  add(data.settings.javaPaths);
  if (config && independentGroups(config).java) add(config.settings.javaPaths);
  return launchSimulation.recordCompletedJob(`安装 Java ${item.version}（示例）`);
}
const previewSuccess = (message = "操作成功") =>
  window.dispatchEvent(new CustomEvent("sfmcl-preview-success", { detail: message }));
const idleMultiplayer: MultiplayerSnapshot = {
  state: "idle", sessionId: null, role: null,
  componentReady: true, componentVersion: "2.6.4",
  tunnelReady: true, tunnelVersion: "2026.10.7", componentJobId: null,
  terracottaReady: true, terracottaVersion: "0.4.2",
  name: "", gameVersion: "", address: null, worldOpen: false,
  members: [], error: null,
};
let multiplayer = idleMultiplayer;
const terracottaCode = "U/0000-0000-0000-0000";
const callbacks = new Map<number, (event: unknown) => void>();
const listeners = new Map<number, { event: string; handler: number }>();
let callbackId = 0;
let listenerId = 0;
let maximized = false;

export function setPreviewTheme(next: string) {
  data.settings.theme = next === "dark" ? "dark" : "light";
}
export function setPreviewExpanded(value: boolean) {
  maximized = value;
  listeners.forEach((listener, id) => {
    if (listener.event === "tauri://resize")
      callbacks.get(listener.handler)?.({
        event: listener.event,
        id,
        payload: { width: 1120, height: 640 },
      });
  });
}

async function request(operation: string, payload: Payload) {
  switch (operation) {
    case "bootstrap":
      return copy(data);
    case "tasks":
      return launchSimulation.getSnapshot();
    case "bedrock.catalog":
      return copy(bedrock.catalog());
    case "bedrock.installed":
      return copy(bedrock.scan());
    case "bedrock.installGdkCore":
      return bedrock.installGdkCore();
    case "bedrock.openDeveloperSettings":
      bedrock.enableDeveloperMode();
      previewSuccess("已模拟开启开发人员模式，未更改系统设置");
      return;
    case "bedrock.install":
      return bedrock.install(payload.id, payload.name, payload.downloadOnly, payload.currentId);
    case "bedrock.customize":
      return bedrock.customize(payload.id, payload.name, payload.icon);
    case "bedrock.uninstall":
      return bedrock.uninstall(payload.id);
    case "bedrock.launch":
      previewSuccess(bedrock.launch(payload.id));
      return null;
    case "bedrock.store":
      previewSuccess("请在 Windows 桌面版中打开微软商店");
      return;
    case "launch": {
      const version = versions.find((item) =>
        item.id === (payload.id || data.settings.activeVersion) &&
        item.directory === (payload.directory || data.settings.activeDir),
      );
      const player = data.players.find((item) => item.uuid === data.settings.activePlayer);
      if (!version) throw new Error("请先选择一个游戏版本");
      if (!player) throw new Error("请先选择一个角色");
      const config = versionSettings.get(version.id);
      const settings = config ? resolveGameSettings(config, data.settings) : data.settings;
      const paths = settings.javaPath ? [settings.javaPath] : settings.javaPaths;
      if (!paths.some((path) => javaRuntime(path).major === version.javaMajor)) {
        const item = javaPackages.find((entry) => entry.major === version.javaMajor &&
          entry.architecture === "x64" && entry.packageType === "jre");
        if (!item || settings.javaPath || !data.settings.autoDownloadJava)
          throw new Error(`请在「游戏设置」中下载或选择 Java ${version.javaMajor}`);
        installJava(item, version.id);
      }
      return launchSimulation.launch({
        version, playerName: player.name,
        directory: version.directory || directory,
        offlineLan: settings.offlineLan,
      });
    }
    case "jobs.cancel":
      return launchSimulation.getSnapshot().jobs.find((job) => job.id === payload.id)?.launch
        ? launchSimulation.cancel(payload.id) : downloads.cancelJob(payload.id);
    case "jobs.clear":
      return downloads.clearJob(payload.id);
    case "jobs.retry":
      return downloads.retryJob(payload.id);
    case "downloads.control":
      return downloads.control(payload.id, payload.action);
    case "downloads.folder.open":
      previewSuccess("此处为模拟下载，未保存文件；请在桌面启动器中打开下载目录");
      return;
    case "downloads.files":
      return copy(downloads.files(payload.id, payload.offset || 0));
    case "resources.download": {
      if (payload.kind !== "file") throw new Error("请在桌面启动器中下载此资源");
      const file = directDownloadFile(payload.file?.url || "", payload.file?.path || "");
      if (!payload.directory) throw new Error("请选择下载保存位置。");
      return downloads.queue(file, payload.directory, `直链下载 · ${file.path}`);
    }
    case "settings.save":
      data.settings = copy(payload as Settings);
      previewSuccess("设置修改成功");
      return copy(data.settings);
    case "versions.list":
      return copy(
        versions.filter((version) =>
          version.directory === (payload.directory || data.settings.activeDir),
        ).map((version) => ({
          ...version,
          isolation: data.settings.isolation,
          independentSettings:
            versionSettings.get(version.id)?.useGlobal === false,
        })),
      );
    case "versions.favorites":
      return copy(
        versions
          .filter((v) => v.favorite)
          .map((v) => ({ ...v, directory: v.directory || directory,
            directoryName: data.settings.gameDirs.find((d) => d.path === v.directory)?.name || "我的世界" })),
      );
    case "versions.select":
      data.settings.activeVersion = payload.id;
      if (payload.directory) data.settings.activeDir = payload.directory;
      return;
    case "versions.detail": {
      const version = versions.find((item) => item.id === payload.id) || versions[0];
      return {
        id: version.id, clientVersion: version.version,
        libraries: version.loader === "Fabric" ? [
          { name: `net.fabricmc:fabric-loader:${loaderPreview.info(version.id).current?.version}` },
        ] : [],
      };
    }
    case "versions.loader.info":
      return copy(loaderPreview.info(payload.id));
    case "versions.loader.start":
      loaderPreview.apply(payload.id, payload.loader, payload.newName);
      return launchSimulation.recordCompletedJob(`修改加载器 · ${payload.newName || payload.id}（示例）`);
    case "versions.loader.restore":
      loaderPreview.restore(payload.id, payload.backup);
      return;
    case "versions.settings.get":
      return copy(
        versionSettings.get(payload.id) || {
          useGlobal: true,
          settings: gameSettings(),
        },
      );
    case "versions.settings.save":
      versionSettings.set(payload.id, copy(payload.config));
      previewSuccess("设置修改成功");
      return copy(payload.config);
    case "players.list":
      return copy(data.players);
    case "players.select":
      data.settings.activePlayer = payload.id;
      return;
    case "players.skin": {
      const player = data.players.find((item) => item.uuid === payload.id);
      if (player) player.slim = payload.slim;
      return;
    }
    case "system.memory":
      return { availableMb: 16384 };
    case "multiplayer.status":
      return copy(multiplayer);
    case "multiplayer.avatar":
      return;
    case "multiplayer.detect-lan-port": {
      const games = getHostLaunches(launchSimulation.getSnapshot());
      const host = getHostLaunch(games, payload.launchId || "");
      return host?.launch?.running ? { launchId: host.id, port: 51234 } : null;
    }
    case "multiplayer.check-local-port":
      return { reachable: Number(payload.port) === 51234 };
    case "multiplayer.official.preview":
    case "multiplayer.preview":
      return { name: "周末的生存世界（示例）", gameVersion: "1.21.4", server: "" };
    case "multiplayer.prepare":
      return copy(multiplayer);
    case "multiplayer.create":
    case "multiplayer.official.create":
    case "multiplayer.join":
    case "multiplayer.official.join":
    case "multiplayer.terracotta.create":
    case "multiplayer.terracotta.join": {
      const hosting = operation.endsWith(".create");
      const service = operation.includes(".terracotta.") ? "terracotta"
        : operation.includes(".official.") ? "official" : "custom";
      const games = getHostLaunches(launchSimulation.getSnapshot());
      const host = getHostLaunch(games, payload.launchId || "");
      if (hosting && service === "terracotta" && !host?.launch?.running) throw new Error("请先启动游戏");
      const selected = versions.find((v) => v.id === data.settings.activeVersion);
      const code = service === "terracotta" ? terracottaCode
        : service === "official" ? "ABCDEFGH" : `SFMCL${payload.server ? 1 : 2}.DEMO`;
      multiplayer = {
        ...idleMultiplayer,
        state: "ready", sessionId: `showcase-${service}`, service,
        role: hosting ? "host" : "guest", name: `${payload.name || "周末的生存世界"}（示例）`,
        gameVersion: hosting ? host?.launch?.gameVersion || selected?.version || "" : "1.21.4",
        address: hosting ? null : "127.0.0.1:51234", worldOpen: true,
        lanDiscoveryName: !hosting && service !== "terracotta" ? "SFMCL 联机 · 周末的生存世界（示例）" : undefined,
        inviteCode: hosting ? code : null,
        members: [
          { id: "showcase-local", name: (hosting && host?.launch?.playerName) ||
              data.players.find((p) => p.uuid === data.settings.activePlayer)?.name || "Alex",
            ip: "127.0.0.1", connection: hosting ? "host" : "local", latency: null, local: true },
          { id: "showcase-friend", name: "Mia", ip: "",
            connection: service === "terracotta" ? (hosting ? "guest" : "host") : "direct",
            latency: 42, local: false },
        ],
      };
      return copy(multiplayer);
    }
    case "multiplayer.invitation":
      return multiplayer.inviteCode || "";
    case "multiplayer.leave":
      multiplayer = idleMultiplayer;
      return copy(multiplayer);
    case "system.monitors":
      return {
        supported: true,
        monitors: [
          { id: "showcase-display", primary: true, width: 1920, height: 1080 },
        ],
      };
    case "game.launch-options":
      return {
        supportsQuickPlay: true,
        directory,
        worlds: [{ id: "My World", name: "我的世界" }],
      };
    case "java.packages.info":
      return { majors: [...new Set(javaPackages.map((item) => item.major))], architecture: "x64", platform: "windows" };
    case "java.packages.search":
      return searchJava(payload);
    case "java.packages.install": {
      const item = javaPackages.find((entry) => entry.id === payload.id);
      if (!item) throw new Error("未找到示例安装包");
      return installJava(item, payload.versionId);
    }
    case "java.discover":
      return Array.from(installedJava, javaRuntime);
    case "java.list":
      return (payload.paths || data.settings.javaPaths).map(javaRuntime);
    case "java.probe":
      return javaRuntime(payload.path);
    case "java.paths.save": {
      const paths = copy(payload.paths);
      const config = versionSettings.get(payload.versionId);
      if (config && independentGroups(config).java)
        config.settings = withJavaPaths(config.settings, paths, payload.removedPath);
      else
        data.settings = withJavaPaths(data.settings, paths, payload.removedPath);
      return copy(paths);
    }
    case "home.content.get":
      return copy(homeContent);
    case "home.content.save":
      homeContent = copy(payload as HomeContentConfig);
      return copy(homeContent);
    case "notices.list":
      return copy(notices);
    case "notices.refresh":
      return { items: copy(notices), error: "" };
    case "notices.hidden":
      return copy(hidden);
    case "manifest":
      return {
        versions: ["1.21.4", "1.20.1", "1.19.4"].map((id) => ({
          id,
          type: "release",
          releaseTime: "2024-12-03T00:00:00Z",
          url: "",
        })),
      };
    case "loaders":
      return sampleLoaders(payload.minecraft, payload.kind);
    case "resources.categories":
      return sampleCategories(payload.kind);
    case "resources.search":
      return searchSamples({ ...payload, kind: payload.kind });
    case "resources.local": {
      if (payload.kind === "screenshot") return copy(screenshots.get(payload.versionId) ?? []);
      if (payload.versionId !== fabricVersion.id) return [];
      if (payload.kind === "mod") return copy(localMods);
      return payload.kind === "world" ? copy(worlds.list()) : [];
    }
    case "resources.deleteScreenshot": {
      const items = screenshots.get(payload.versionId) ?? [];
      screenshots.set(payload.versionId, items.filter((item) => item.path !== payload.path));
      return;
    }
    case "resources.worldBackups.list":
      return copy(worlds.get(payload.target.worldId).backups);
    case "path.open":
    case "resources.worldBackups.open":
      previewSuccess("请在桌面启动器中打开本地文件或目录");
      return;
    case "resources.worldBackups.create":
      worlds.backup(payload.target.worldId);
      return;
    case "resources.worldBackups.restore":
      return worlds.restore(payload.target.worldId, payload.name);
    case "resources.worldBackups.delete": {
      const world = worlds.get(payload.target.worldId);
      world.backups = world.backups.filter((item) => item.name !== payload.name);
      return true;
    }
    case "resources.localSize":
      return 1048576;
    case "resources.localProject":
      return null;
    case "resources.batchMods": {
      const paths: string[] = payload.paths;
      const disabled = payload.action === "disable";
      const renamed = new Map(paths.map((path) => [
        path, disabled ? `${path}.disabled` : path.replace(/\.disabled$/, ""),
      ]));
      localMods = localMods.flatMap((mod) => {
        const path = renamed.get(mod.path);
        if (!path) return [mod];
        return payload.action === "delete" ? [] : [{ ...mod, path, disabled }];
      });
      return paths.map((path) => ({
        path, renamedTo: payload.action === "delete" ? null : renamed.get(path), error: null,
      }));
    }
    case "resources.checkModUpdate":
      return /\/sodium\.jar(?:\.disabled)?$/.test(payload.path)
        ? { status: "available", token: "showcase-sodium", source: "modrinth",
            current: "0.5.10", version: "0.5.11", changelog: "示例更新 · 改善区块渲染稳定性。" }
        : { status: "latest" };
    case "resources.modUpdatePlan":
      return {
        token: "showcase-mod-update",
        items: [{
          projectId: "fabric-api", versionId: "showcase-fabric-api",
          name: "Fabric API", version: "0.92.2",
          kind: "mod", status: "install", main: false,
          path: `${fabricVersion.path}/mods/fabric-api.jar`,
        }],
        issues: [], warnings: [],
      } satisfies ResourceInstallPlan;
    case "resources.discardInstallPlan":
      return;
    case "resources.datapacks.list":
      return { packs: copy(worlds.get(payload.target.worldId).packs) };
    case "resources.datapacks.edit": {
      const world = worlds.get(payload.target.worldId);
      world.packs = world.packs.flatMap((pack) => {
        if (pack.name !== payload.name) return [pack];
        if (payload.action === "delete") return [];
        return [{ ...pack, state: payload.action === "enable" ? "enabled" : "disabled" }];
      });
      return;
    }
    case "modpacks.export.inspect":
      return modpackPreview.inspect(payload.id);
    case "modpacks.export.saveDraft":
      modpackPreview.saveDraft(payload.id, payload.draft);
      return;
    case "modpacks.export.plan":
      return modpackPreview.exportPlan(payload.paths, payload.options);
    case "modpacks.update.info":
      return modpackPreview.updateInfo(payload.id);
    case "modpacks.update.discover":
      return modpackPreview.discover(payload.id);
    case "modpacks.update.prepare":
      return modpackPreview.prepare(payload.id);
    case "modpacks.update.plan":
      return modpackPreview.updatePlan(payload.token);
    case "modpacks.export.discard":
    case "modpacks.update.discard":
      return;
    case "image":
      if (payload.path === data.backgroundPath || payload.path === data.settings.background)
        return "/assets/minecraft-wiki/forest.webp";
      return "/assets/steve.png";
    case "updates":
      return { status: "latest", currentVersion: data.version, latestVersion: data.version };
    default:
      previewSuccess();
      return { success: true, message: "操作成功" };
  }
}

const runtime = window as unknown as {
  isTauri: boolean;
  __TAURI_INTERNALS__: unknown;
  __TAURI_EVENT_PLUGIN_INTERNALS__: unknown;
};
runtime.isTauri = true;
runtime.__TAURI_EVENT_PLUGIN_INTERNALS__ = {
  unregisterListener: (id: number) => listeners.delete(id),
};
runtime.__TAURI_INTERNALS__ = {
  metadata: {
    currentWindow: { label: "main" },
    currentWebview: { label: "main" },
  },
  transformCallback: (callback: (event: unknown) => void) => {
    const id = ++callbackId;
    callbacks.set(id, callback);
    return id;
  },
  unregisterCallback: (id: number) => callbacks.delete(id),
  invoke: async (command: string, args: Payload = {}) => {
    if (command === "request")
      return request(args.operation, args.payload || {});
    if (command === "plugin:event|listen") {
      const id = ++listenerId;
      if (!desktopDropEvents.has(args.event))
        listeners.set(id, { event: args.event, handler: args.handler });
      return id;
    }
    if (command === "plugin:event|unlisten") {
      listeners.delete(args.eventId);
      return;
    }
    if (command === "plugin:window|is_maximized") return maximized;
    if (command === "plugin:window|toggle_maximize") {
      maximized = !maximized;
      window.parent.postMessage(
        { type: "sfmcl-preview-expand", expanded: maximized },
        location.origin,
      );
      listeners.forEach((listener, id) => {
        if (listener.event === "tauri://resize")
          callbacks.get(listener.handler)?.({
            event: listener.event,
            id,
            payload: { width: 1120, height: 640 },
          });
      });
      return;
    }
    if (command === "plugin:window|close") {
      window.parent.postMessage(
        { type: "sfmcl-preview-close" },
        location.origin,
      );
      return;
    }
    if (command === "plugin:dialog|open" || command === "plugin:dialog|save") {
      if (args.options?.title === "选择下载保存位置") {
        previewSuccess("已选择示例目录，不会访问本地文件");
        return "C:/SFMCL-T/downloads/showcase";
      }
      previewSuccess("请在桌面启动器中选择本地文件");
      return null;
    }
    if (command === "plugin:opener|open_url") {
      previewSuccess("打开成功");
      return;
    }
    if (
      command === "minimize_window" ||
      command === "startup_window" ||
      command === "plugin:window|start_dragging" ||
      command === "plugin:window|minimize"
    )
      return;
    previewSuccess();
    return;
  },
};

// The iframe passes scrolling to the site unless an application panel has room
// to scroll. Native application input, popovers and internal scrolling remain.
window.addEventListener(
  "wheel",
  (event) => {
    let node = event.target instanceof Element ? event.target : null;
    while (node && node !== document.body) {
      const style = getComputedStyle(node);
      const room =
        event.deltaY > 0
          ? node.scrollTop + node.clientHeight < node.scrollHeight - 1
          : node.scrollTop > 0;
      if (
        /(auto|scroll)/.test(style.overflowY) &&
        node.scrollHeight > node.clientHeight &&
        room
      )
        return;
      node = node.parentElement;
    }
    if (window.parent !== window) {
      event.preventDefault();
      window.parent.postMessage(
        {
          type: "sfmcl-preview-wheel",
          deltaY: event.deltaY,
          deltaMode: event.deltaMode,
        },
        location.origin,
      );
    }
  },
  { passive: false },
);
window.addEventListener(
  "keydown",
  (event) => {
    if (
      event.key === "Escape" &&
      !document.querySelector(
        'dialog[open], [role="dialog"], [role="menu"], [role="listbox"], .pixel-select-popup[data-state="open"]',
      )
    ) {
      window.parent.postMessage(
        { type: "sfmcl-preview-close" },
        location.origin,
      );
    }
  },
  true,
);
