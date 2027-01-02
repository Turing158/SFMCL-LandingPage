import type { Job, Tasks, Version } from "./src/types";
import { offlineLanModLoader } from "./src/offlineLan";

const stages = [
  { name: "检查环境", detail: "正在检查角色、游戏版本与 Java 环境…", delay: 900 },
  { name: "准备游戏文件", detail: "正在检查游戏文件与运行库…", delay: 1400 },
  { name: "启动 Java", detail: "正在准备启动参数并启动游戏…", delay: 1800 },
  { name: "游戏运行", detail: "游戏已启动 · 祝你玩得开心", delay: 0 },
];

interface LaunchSelection {
  version: Version;
  playerName: string;
  directory: string;
  offlineLan: boolean;
}

// Publish immutable task snapshots. The synced task store and launch controls
// then render their own click pulse, spinner, progress fill and state changes.
export function createLaunchSimulation(initial: Tasks) {
  let snapshot = structuredClone(initial);
  let sequence = 0;
  let disposed = false;
  let pendingLaunch: Promise<string> | undefined;
  const timers = new Map<string, number>();
  const waits = new Map<number, () => void>();
  const stopping = new Map<string, Promise<void>>();

  const wait = (delay: number) => new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      waits.delete(timer);
      resolve();
    }, delay);
    waits.set(timer, () => reject(new Error("软件预览已重置")));
  });
  const update = (id: string, change: (job: Job) => Job) => {
    snapshot = {
      ...snapshot,
      jobs: snapshot.jobs.map((job) => job.id === id ? change(job) : job),
    };
  };
  const clearTimer = (id: string) => {
    window.clearTimeout(timers.get(id));
    timers.delete(id);
  };

  function advance(id: string, index: number) {
    if (disposed || stopping.has(id)) return;
    const current = snapshot.jobs.find((job) => job.id === id);
    if (!current || current.status !== "running" || !current.launch) return;
    const stage = stages[index];
    update(id, (job) => ({
      ...job,
      currentStep: index,
      steps: stages.map((item, step) => ({
        name: item.name,
        status: step < index ? "completed" : step === index ? "running" : "queued",
        detail: step < index ? "成功" : step === index ? item.detail : "",
      })),
      launch: { ...job.launch!, running: index === stages.length - 1 },
      log: [...job.log, stage.detail],
    }));
    if (stage.delay) {
      timers.set(id, window.setTimeout(() => {
        timers.delete(id);
        advance(id, index + 1);
      }, stage.delay));
    }
  }

  function launch(selection: LaunchSelection): Promise<string> {
    if (disposed) return Promise.reject(new Error("软件预览已重置"));
    if (pendingLaunch) return pendingLaunch;
    const preparing = snapshot.jobs.find((job) =>
      job.launch && !job.launch.running && job.status === "running",
    );
    if (preparing) return Promise.resolve(preparing.id);
    const id = `showcase-launch-${++sequence}`;
    pendingLaunch = (async () => {
      // Leave time for the original request/indeterminate animation to appear.
      await wait(500);
      const skipLan = selection.offlineLan && offlineLanModLoader(selection.version.loader);
      const job: Job = {
        id,
        createdAt: Math.floor(Date.now() / 1000),
        title: `启动 ${selection.version.id}`,
        status: "running",
        steps: [],
        currentStep: 0,
        log: skipLan ? ["当前加载器暂不支持离线局域网，本次启动已自动关闭"] : [],
        launch: {
          versionId: selection.version.id,
          gameVersion: selection.version.version,
          directory: selection.directory,
          playerName: selection.playerName,
          offlineLan: selection.offlineLan && !skipLan,
          running: false,
        },
      };
      snapshot = { ...snapshot, jobs: [job, ...snapshot.jobs] };
      advance(id, 0);
      return id;
    })().finally(() => { pendingLaunch = undefined; });
    return pendingLaunch;
  }

  function cancel(id: string): Promise<void> {
    const pending = stopping.get(id);
    if (pending) return pending;
    const job = snapshot.jobs.find((item) => item.id === id);
    if (!job?.launch || job.status !== "running") return Promise.resolve();
    clearTimer(id);
    const wasRunning = job.launch.running;
    const ending = (async () => {
      await wait(650);
      const message = wasRunning ? "游戏已结束" : "启动已取消";
      update(id, (current) => ({
        ...current,
        status: wasRunning ? "completed" : "cancelled",
        clearable: true,
        launch: { ...current.launch!, running: false },
        steps: current.steps.map((step, index) => step.status === "completed" ? step : {
          ...step,
          status: wasRunning ? "completed" : "cancelled",
          detail: index === current.currentStep ? message : "",
        }),
        log: [...current.log, message],
      }));
    })().finally(() => { stopping.delete(id); });
    stopping.set(id, ending);
    return ending;
  }

  return {
    getSnapshot: () => snapshot,
    updateTasks(change: (tasks: Tasks) => Tasks) {
      snapshot = change(snapshot);
    },
    recordCompletedJob(title: string, log = [title + "已完成"]) {
      const id = `showcase-job-${++sequence}`;
      const job: Job = {
        id, title, status: "completed", clearable: true, steps: [], currentStep: 0, log,
      };
      snapshot = { ...snapshot, jobs: [job, ...snapshot.jobs] };
      return id;
    },
    launch,
    cancel,
    dispose() {
      disposed = true;
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
      waits.forEach((reject, timer) => {
        window.clearTimeout(timer);
        reject();
      });
      waits.clear();
    },
  };
}
