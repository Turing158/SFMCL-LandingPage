import type { ExportDraft, ExportInspection, ExportOptions, ExportPlan } from "./src/modpackExport";
import type { PackRecord, UpdateDiscovery, UpdateInfo, UpdatePlan } from "./src/modpackUpdate";
import type { Version } from "./src/types";

const files: ExportInspection["files"] = [
  { path: "config/options.toml", size: 512, selected: true, modified: "" },
  { path: "saves/Weekend World/level.dat", size: 2048, selected: false, modified: "" },
];
const currentPack: PackRecord = {
  instanceId: "1.20.1-Fabric",
  name: "周末冒险（示例）",
  version: "1.0.0",
  minecraft: "1.20.1",
  loader: { kind: "Fabric", version: "0.16.10" },
  origin: { source: "modrinth", projectId: "showcase-pack", versionId: "showcase-current" },
  includeOptional: false,
};
const nextPack: PackRecord = {
  ...currentPack,
  version: "1.1.0",
  origin: { source: "modrinth", projectId: "showcase-pack", versionId: "showcase-next" },
};

export function createModpackPreview(
  versions: Version[],
  recordCompletedJob: (title: string) => string,
) {
  const drafts = new Map<string, ExportDraft>();
  return {
    inspect(id: string): ExportInspection {
      const version = versions.find((item) => item.id === id);
      if (!version) throw new Error("找不到示例游戏版本");
      return {
        token: "showcase-export", gameDirectory: version.path,
        minecraft: version.version, loader: version.id === currentPack.instanceId ? currentPack.loader : null,
        shared: false, files, warnings: [], draft: drafts.get(id) ?? null,
      };
    },
    saveDraft(id: string, draft: ExportDraft) {
      drafts.set(id, structuredClone(draft));
    },
    exportPlan(paths: string[], options: ExportOptions): ExportPlan {
      const selected = files.filter((file) => paths.includes(file.path));
      const size = selected.reduce((total, file) => total + file.size, 0);
      return {
        token: "showcase-export-plan",
        items: selected.map(({ path, size }) => ({
          path, size, method: "embedded", project: null, version: null,
          reason: "本地示例文件",
        })),
        issues: [], warnings: [], totalSize: size, embeddedSize: size,
        manifest: { name: options.name, version: options.version, files: selected.map(({ path }) => path) },
      };
    },
    updateInfo(id: string): UpdateInfo {
      const record = id === currentPack.instanceId ? currentPack : null;
      return { record, current: record, backups: [] };
    },
    discover(id: string): UpdateDiscovery {
      const matching = id === currentPack.instanceId;
      return {
        status: matching ? "online" : "local",
        message: matching ? "找到在线示例整合包的更新" : "该示例版本没有在线整合包来源",
        currentOrigin: matching ? currentPack.origin : null,
        targetOrigin: matching ? nextPack.origin : null,
        current: null, target: null, includeOptional: false, inferOptional: false,
      };
    },
    prepare(id: string) {
      return recordCompletedJob(`检查整合包更新 · ${id}`);
    },
    updatePlan(token: string): UpdatePlan {
      return {
        token,
        current: { name: currentPack.name, version: currentPack.version,
          minecraft: currentPack.minecraft, loader: "Fabric" },
        target: nextPack,
        items: [
          { path: "mods/sodium.jar", localPath: "mods/sodium.jar",
            destinationPath: "mods/sodium.jar", action: "replace", conflict: false,
            reason: "示例整合包包含更新的模组版本" },
          { path: "config/options.toml", localPath: "config/options.toml",
            destinationPath: "config/options.toml", action: "conflict", conflict: true,
            reason: "示例配置在本地和新整合包中都有修改" },
        ],
        baselineMissing: false, warnings: [],
      };
    },
  };
}
