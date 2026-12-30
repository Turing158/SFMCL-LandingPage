import type { Installation } from "./src/pages/bedrock";
import type { BedrockBuild } from "./src/types";

// A small selection from the launcher's offline indexes. No download URLs.
function builds(
  packageType: BedrockBuild["packageType"],
  channel: BedrockBuild["channel"],
  versions: string[],
): BedrockBuild[] {
  return versions.map((version) => ({
    id: `${packageType}:${channel}:${version}`, packageType, channel, version,
  }));
}

const catalog = [
  ...builds("GDK", "release", [
    "1.26.71.1", "1.26.70.3", "1.26.65.1", "1.26.63.1", "1.26.62.1", "1.21.120.4",
  ]),
  ...builds("GDK", "preview", [
    "1.27.0.22", "1.27.0.20", "1.26.70.26", "1.26.70.24", "1.26.70.22",
  ]),
  ...builds("UWP", "release", [
    "1.21.114.1", "1.21.113.1", "1.21.111.1", "1.21.100.6", "1.21.94.1", "1.21.90.3",
  ]),
  ...builds("UWP", "preview", ["1.21.120.20", "1.21.110.26", "1.21.110.25"]),
  ...builds("UWP", "beta", ["1.19.0.34", "1.19.0.32", "1.18.30.30", "1.18.30.28"]),
];
function findBuild(id: string) {
  const build = catalog.find((item) => item.id === id);
  if (!build) throw new Error("找不到该基岩版示例");
  return build;
}

// Windows registers Preview separately. Release and Beta share one package.
const slot = (build: BedrockBuild) => build.channel === "preview" ? "preview" : "release";

export function createBedrockPreview(recordJob: (title: string, log: string[]) => string) {
  const installed = new Map<string, Installation>([
    ["release", {
      build: findBuild("UWP:release:1.21.100.6"), managed: false, name: null, icon: null,
    }],
    ["preview", {
      build: findBuild("GDK:preview:1.26.70.22"), managed: true, name: "预览世界", icon: null,
    }],
  ]);
  let wdapp = false;
  let developerMode = false;
  function local(id: string) {
    const item = installed.get(slot(findBuild(id)));
    if (item?.build.id !== id) throw new Error("示例安装记录已变更，请刷新列表");
    return item;
  }

  return {
    catalog: () => ({ items: catalog, warnings: [] }),
    scan: () => ({ items: [...installed.values()], wdapp, developerMode }),
    installGdkCore() {
      wdapp = true;
      // The launcher detects tool availability again when this exact job completes.
      return recordJob("安装 Microsoft GDK 核心工具包", ["已模拟准备 wdapp.exe，未修改系统。"]);
    },
    enableDeveloperMode() {
      developerMode = true;
      // Simulate returning from Windows Settings so the original page rescans.
      window.dispatchEvent(new Event("focus"));
    },
    install(id: string, name: string, downloadOnly: boolean, currentId?: string) {
      const build = findBuild(id);
      const current = installed.get(slot(build))?.build;
      const log = [`已模拟下载并校验 ${build.packageType} 安装包。`];
      if (downloadOnly) {
        return recordJob(`下载基岩版 ${build.version}（示例）`, [
          ...log, "安装包目录为 bedrock/packages，预览不会保存文件。",
        ]);
      }
      if (current?.id !== currentId) throw new Error("安装状态已变更，请刷新列表");
      if (current && current.version.localeCompare(build.version, "en", { numeric: true }) >= 0)
        throw new Error("无法直接降级，请选择仅下载");
      if (build.packageType === "GDK" && (!wdapp || !developerMode))
        throw new Error("请先准备 GDK 工具包并开启开发人员模式");
      installed.set(slot(build), { build, name, managed: true, icon: null });
      return recordJob(`安装基岩版 ${build.version}（示例）`, [
        ...log, "模拟安装完成，可在「版本管理 → 基岩版」查看。",
      ]);
    },
    customize(id: string, name: string, icon: string | null) {
      Object.assign(local(id), { name, icon });
    },
    uninstall(id: string) {
      installed.delete(slot(local(id).build));
    },
    launch(id: string) {
      const { build } = local(id);
      return `已模拟启动基岩版 ${build.version}，实际游玩需在 Windows 上拥有游戏许可。`;
    },
  };
}
