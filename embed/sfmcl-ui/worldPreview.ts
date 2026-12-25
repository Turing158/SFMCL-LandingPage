import type { LocalResource } from "./src/types";

type Datapack = { name: string; description: string; directory: boolean; state: string };
type Backup = { name: string; path: string; createdAt: number; size: number; packs: Datapack[] };
type World = { resource: LocalResource; packs: Datapack[]; backups: Backup[] };

export function createWorldPreview(versionPath: string) {
  const worlds = new Map<string, World>();
  const add = (id: string, name: string, packs: Datapack[]) => {
    const resource: LocalResource = {
      name, kind: "world", path: `${versionPath}/saves/${id}`,
      entryType: "directory", description: "Minecraft 1.20.1",
      version: "1.20.1", authors: "", icon: "/assets/minecraft-wiki/grass-block.png",
      disabled: false, size: null,
      details: { gameMode: 0, difficulty: 2, seed: "158", gameRules: { keepInventory: false } },
    };
    worlds.set(id, { resource, packs, backups: [] });
    return resource.path;
  };
  function get(id: string) {
    const world = worlds.get(id);
    if (!world) throw new Error("未找到示例存档");
    return world;
  }
  function backup(id: string, createdAt = Date.now()) {
    const world = get(id);
    const name = `${id}-${createdAt}.zip`;
    world.backups.unshift({
      name, createdAt, path: `${versionPath}/.tmcl/world-backups/${name}`,
      size: 12582912, packs: structuredClone(world.packs),
    });
  }
  function restore(id: string, name: string) {
    const entry = get(id).backups.find((item) => item.name === name);
    if (!entry) throw new Error("未找到示例备份");
    const restored = `周末的生存世界（恢复 ${worlds.size}）`;
    return add(restored, restored, structuredClone(entry.packs));
  }

  add("Weekend World", "周末的生存世界", [
    { name: "terralith.zip", description: "示例地形数据包", directory: false, state: "enabled" },
  ]);
  backup("Weekend World", Date.now() - 86400000);
  return { list: () => Array.from(worlds.values(), (world) => world.resource), get, backup, restore };
}

export function sampleScreenshots(): LocalResource[] {
  return ["sunrise", "plains", "forest"].map((scene, index) => {
    const path = `/assets/minecraft-wiki/${scene}.webp`;
    return {
      name: ["山间日出.png", "平原探险.png", "森林营地.png"][index],
      kind: "screenshot", path, icon: path, entryType: "file",
      description: "", version: "", authors: "", disabled: false,
      size: [1903482, 2138965, 1824230][index],
      details: { modifiedAt: Date.now() - (index + 1) * 3600000 },
    };
  });
}
