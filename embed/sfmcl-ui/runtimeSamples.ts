import type { LoaderModifyInfo } from "./src/loaderModify";
import type { Loader, Version } from "./src/types";

// A small offline catalog keeps search, recommended filters and install tasks
// usable without fetching packages or making changes outside the preview.
const packages = [
  ["25.0.3", "temurin", "x64", "jre", 49],
  ["21.0.11", "zulu", "x64", "jre", 48],
  ["21.0.11", "temurin", "x64", "jdk", 192],
  ["21.0.11", "zulu", "arm64", "jdk", 185],
  ["17.0.19", "temurin", "x64", "jre", 43],
  ["17.0.19", "zulu", "x64", "jdk", 178],
  ["8.0.492", "zulu", "x64", "jre", 37],
  ["8.0.492", "temurin", "x86", "jre", 33],
] as const;
export const javaPackages = packages.map(([version, distribution, architecture, packageType, size]) => {
  const id = `${distribution}-${packageType}-${version}-win-${architecture}`;
  return {
    id, major: Number(version.split(".")[0]), version, distribution,
    architecture, packageType, name: `${id}.zip`, size: size * 1024 * 1024,
  };
});

export function searchJava(query: Record<string, string | number>) {
  const items = javaPackages.filter((item) =>
    (!query.major || query.major === item.major) &&
    (!query.version || item.version.startsWith(String(query.version))) &&
    (["architecture", "distribution", "packageType"] as const).every(
      (key) => query[key] === "all" || item[key] === query[key],
    ),
  );
  return { items, hasMore: false, warnings: [] };
}

export function sampleLoaders(minecraft: string, kind: string): Loader[] {
  const forge: Record<string, string[]> = {
    "1.21.4": ["54.1.0"], "1.21.1": ["52.0.28"], "1.20.1": ["47.3.0", "47.2.18"],
    "1.19.4": ["45.2.0"], "1.16.5": ["36.2.39"], "1.12.2": ["14.23.5.2860"],
  };
  const neoForge: Record<string, string[]> = {
    "1.21.4": ["21.4.100"], "1.21.1": ["21.1.100", "21.1.90"],
  };
  const choices: Record<string, string[]> = {
    Forge: forge[minecraft] ?? [],
    NeoForge: neoForge[minecraft] ?? [],
    Fabric: minecraft === "1.12.2" ? [] : ["0.16.14", "0.16.10"],
    Quilt: minecraft === "1.12.2" ? [] : ["0.27.1", "0.26.4"],
  };
  return (choices[kind] ?? []).map((version) => ({ kind, version, metadata: {} }));
}

export function createLoaderPreview(versions: Version[]) {
  const current = new Map<string, Loader | null>();
  const backups = new Map<string, { id: string; createdAt: number; loader: Loader | null }[]>();
  for (const version of versions) {
    const choices = sampleLoaders(version.version, version.loader);
    current.set(version.id, choices.at(-1) ?? (version.loader === "Vanilla" ? null : {
      kind: version.loader, version: version.loader === "OptiFine" ? "HD U G8" : "1.12.2",
      metadata: {},
    }));
  }

  function info(id: string): LoaderModifyInfo {
    const version = versions.find((v) => v.id === id);
    if (!version) throw new Error("未找到示例版本");
    const canModify = !["OptiFine", "LiteLoader"].includes(version.loader);
    return {
      minecraft: version.version, current: current.get(id) ?? null,
      canModify, fingerprint: id, warnings: [],
      reason: canModify ? "" : "此示例仅支持另存为新实例。",
      backups: (backups.get(id) ?? []).map(({ id, createdAt }) => ({ id, createdAt, state: "completed" })),
    };
  }

  function apply(id: string, loader: Loader | null, newName?: string) {
    const version = versions.find((v) => v.id === id);
    if (!version) throw new Error("未找到示例版本");
    if (newName) {
      if (versions.some((v) => v.id === newName)) throw new Error("已有同名版本");
      versions.push({
        ...version, id: newName, loader: loader?.kind ?? "Vanilla",
        path: `${version.directory}/.minecraft/versions/${newName}`, favorite: false,
      });
    } else {
      const time = Date.now();
      const backup = { id: String(time), createdAt: Math.floor(time / 1000), loader: current.get(id) ?? null };
      backups.set(id, [backup, ...(backups.get(id) ?? [])]);
      version.loader = loader?.kind ?? "Vanilla";
    }
    current.set(newName || id, loader);
  }

  function restore(id: string, backupId: string) {
    const version = versions.find((v) => v.id === id);
    const backup = backups.get(id)?.find((entry) => entry.id === backupId);
    if (!version || !backup) throw new Error("未找到修改前的备份");
    version.loader = backup.loader?.kind ?? "Vanilla";
    current.set(id, backup.loader);
    backups.set(id, backups.get(id)!.filter((entry) => entry !== backup));
  }
  return { info, apply, restore };
}
