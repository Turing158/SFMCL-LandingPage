import type { Download, DownloadFile, DownloadSpec, Tasks } from "./src/types";
import type { createLaunchSimulation } from "./launchSimulation";

// Exercise the original task controls without fetching URLs or writing files.
export function createDownloadPreview(
  simulation: Pick<
    ReturnType<typeof createLaunchSimulation>,
    "getSnapshot" | "updateTasks"
  >,
  files = new Map<string, DownloadFile[]>(),
) {
  const timers = new Map<string, number>();
  let sequence = 0;

  const stop = (id: string) => {
    window.clearTimeout(timers.get(id));
    timers.delete(id);
  };
  const updateDownload = (
    id: string,
    change: (download: Download) => Download,
  ) =>
    simulation.updateTasks((tasks) => ({
      ...tasks,
      downloads: tasks.downloads.map((download) =>
        download.id === id ? change(download) : download,
      ),
    }));

  function advance(id: string) {
    stop(id);
    timers.set(
      id,
      window.setTimeout(() => {
        timers.delete(id);
        updateDownload(id, (download) => {
          if (download.status !== "running") return download;
          const downloaded = Math.min(
            download.total,
            download.downloaded + Math.ceil(download.total / 8),
          );
          const done = downloaded === download.total;
          return {
            ...download,
            downloaded,
            status: done ? "completed" : "running",
            completed: done
              ? download.fileCount
              : Math.floor((download.fileCount * downloaded) / download.total),
            speed: done ? 0 : 2_097_152,
            workers: done ? 0 : 1,
          };
        });
        if (
          simulation
            .getSnapshot()
            .downloads.some(
              (download) => download.id === id && download.status === "running",
            )
        )
          advance(id);
      }, 400),
    );
  }

  return {
    queue(file: DownloadSpec, directory: string, title: string) {
      const id = `showcase-direct-${++sequence}`;
      const total = 8_388_608;
      files.set(id, [
        {
          spec: { ...file, path: `${directory}/${file.path}`, size: total },
          status: "running",
          downloaded: 0,
          total,
          attempts: 1,
        },
      ]);
      simulation.updateTasks((tasks) => ({
        ...tasks,
        downloads: [
          {
            id,
            title,
            status: "running",
            folderDownload: true,
            downloaded: 0,
            total,
            unknownSize: false,
            completed: 0,
            failed: 0,
            fileCount: 1,
            speed: 2_097_152,
            workers: 1,
            steps: [],
          },
          ...tasks.downloads,
        ],
      }));
      advance(id);
      return id;
    },
    control(id: string, action: string) {
      const download = simulation
        .getSnapshot()
        .downloads.find((item) => item.id === id);
      if (!download) throw new Error("示例下载不存在");
      if (action === "clear") {
        if (!["completed", "failed", "cancelled"].includes(download.status))
          throw new Error("请先取消下载，再清理记录");
        stop(id);
        simulation.updateTasks((tasks) => ({
          ...tasks,
          downloads: tasks.downloads.filter((item) => item.id !== id),
        }));
        files.delete(id);
        return;
      }
      const status =
        action === "pause"
          ? "paused"
          : action === "cancel"
            ? "cancelled"
            : action === "resume" || action === "retry"
              ? "running"
              : null;
      if (!status) throw new Error("不支持的下载操作");
      if (
        (action === "pause" && download.status !== "running") ||
        (action === "resume" && download.status !== "paused") ||
        (action === "retry" && download.status !== "failed") ||
        (action === "cancel" &&
          ["completed", "cancelled"].includes(download.status))
      )
        return;
      stop(id);
      updateDownload(id, (item) => ({
        ...item,
        status,
        failed: 0,
        error: undefined,
        speed: status === "running" ? 2_097_152 : 0,
        workers: status === "running" ? 1 : 0,
      }));
      if (action === "retry") {
        const entries = files.get(id) || [];
        files.set(
          id,
          entries.map((file) =>
            file.status === "failed"
              ? { ...file, attempts: file.attempts + 1 }
              : file,
          ),
        );
      }
      if (status === "running") advance(id);
    },
    files(id: string, offset = 0) {
      const download = simulation
        .getSnapshot()
        .downloads.find((item) => item.id === id);
      if (!download) return [];
      const entries =
        files.get(id) ||
        Array.from(
          { length: download.fileCount },
          (_, index): DownloadFile => ({
            spec: {
              url: "",
              path: `C:/Minecraft/.minecraft/libraries/library-${index + 1}.jar`,
              size: 1_048_576,
            },
            status: "queued",
            downloaded: 0,
            total: 1_048_576,
            attempts: 1,
          }),
        );
      return entries
        .slice(offset, offset + 100)
        .map((file, index): DownloadFile => {
          const completed =
            download.status === "completed" ||
            index + offset < download.completed;
          const active =
            !completed &&
            index + offset < download.completed + Math.max(1, download.workers);
          return {
            ...file,
            status: completed
              ? "completed"
              : active
                ? download.status
                : "queued",
            downloaded: completed
              ? file.total!
              : active
                ? Math.floor(
                    (file.total! * download.downloaded) / download.total,
                  )
                : 0,
            attempts:
              completed || active ? Math.max(1, file.attempts) : file.attempts,
            error: active ? download.error : undefined,
          };
        });
    },
    clearJob(id: string) {
      const job = simulation.getSnapshot().jobs.find((item) => item.id === id);
      if (!job?.clearable) throw new Error("该任务暂时不能清理");
      stop(id);
      simulation.updateTasks((tasks) => ({
        ...tasks,
        jobs: tasks.jobs.filter((item) => item.id !== id),
      }));
    },
    cancelJob(id: string) {
      stop(id);
      simulation.updateTasks((tasks) => ({
        ...tasks,
        jobs: tasks.jobs.map((job) =>
          job.id === id
            ? {
                ...job,
                status: "cancelled",
                clearable: true,
                steps: job.steps.map((step) => ({
                  ...step,
                  status: "cancelled",
                  detail: "已取消",
                })),
                log: [...job.log, "示例任务已取消"],
              }
            : job,
        ),
      }));
    },
    retryJob(id: string) {
      const job = simulation.getSnapshot().jobs.find((item) => item.id === id);
      if (job?.status !== "failed" || !job.clearable || !job.retry)
        throw new Error("请从原页面重新发起任务");
      const update = (
        change: (job: Tasks["jobs"][number]) => Tasks["jobs"][number],
      ) =>
        simulation.updateTasks((tasks) => ({
          ...tasks,
          jobs: tasks.jobs.map((item) =>
            item.id === id ? change(item) : item,
          ),
        }));
      update((item) => ({
        ...item,
        status: "running",
        clearable: false,
        error: undefined,
        steps: [
          { name: "重新安装", status: "running", detail: "正在模拟重试…" },
        ],
        log: [...item.log, "重新执行示例任务"],
      }));
      timers.set(
        id,
        window.setTimeout(() => {
          timers.delete(id);
          update((item) => ({
            ...item,
            status: "completed",
            clearable: true,
            retry: undefined,
            steps: [
              { name: "重新安装", status: "completed", detail: "模拟安装完成" },
            ],
            log: [...item.log, "模拟安装完成，未下载或修改本地文件"],
          }));
        }, 1200),
      );
    },
    dispose() {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    },
  };
}
