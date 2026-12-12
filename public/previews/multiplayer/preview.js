const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const params = new URLSearchParams(location.search);
const schemes = {
  a: "用一张好友邀请卡，让「一起玩」成为资源探索之后的自然下一步。",
  b: "把三种联机方式摆在一起，先看懂区别，再选择适合小队的入口。",
  c: "把建房、分享、加入画成一条连接路线，让联机过程一眼可见。",
};
const chapters = {
  resources: { number: "06", caption: "前一章节 · 发现新鲜感" },
  multiplayer: { number: "07", caption: "新章节 · 一起开个世界" },
  quickstart: { number: "08", caption: "后一章节 · 三步出发" },
};
const chapterIds = Object.keys(chapters);
let scheme = Object.hasOwn(schemes, params.get("scheme"))
  ? params.get("scheme")
  : "a";
let chapter = Object.hasOwn(chapters, params.get("chapter"))
  ? params.get("chapter")
  : "multiplayer";
let theme = params.get("theme") === "dark" ? "dark" : "light";
let toastTimer;
let lastJoinTrigger;

function saveUrl() {
  const url = new URL(location.href);
  url.searchParams.set("scheme", scheme);
  url.searchParams.set("chapter", chapter);
  url.searchParams.set("theme", theme);
  history.replaceState(null, "", url);
}

function setChapter(next, persist = true) {
  chapter = next;
  $(".site-preview").dataset.chapter = next;
  for (const id of chapterIds) $("#chapter-" + id).hidden = id !== next;
  for (const button of $$(
    ".context-nav [data-chapter], .chapter-rail [data-goto]",
  )) {
    const current = (button.dataset.chapter || button.dataset.goto) === next;
    if (current) button.setAttribute("aria-current", "step");
    else button.removeAttribute("aria-current");
  }
  $("#chapter-number").textContent = chapters[next].number;
  $("#chapter-caption").textContent = chapters[next].caption;
  $("#previous-chapter").disabled = next === "resources";
  $("#next-chapter").disabled = next === "quickstart";
  if (persist) saveUrl();
}

function setScheme(next, persist = true) {
  scheme = next;
  for (const button of $$("[data-scheme]")) {
    const active = button.dataset.scheme === next;
    button.setAttribute("aria-selected", String(active));
    button.tabIndex = active ? 0 : -1;
  }
  for (const key of Object.keys(schemes))
    $("#scheme-" + key).hidden = key !== next;
  $("#preview-content").setAttribute("aria-labelledby", "tab-" + next);
  $("#scheme-description").textContent = schemes[next];
  setChapter("multiplayer", false);
  if (persist) saveUrl();
}

function setTheme(next, persist = true) {
  theme = next;
  document.documentElement.dataset.theme = next;
  $("meta[name='theme-color']").content =
    next === "dark" ? "#111e18" : "#f5f7f1";
  $("#theme-toggle").setAttribute(
    "aria-label",
    `切换到${next === "light" ? "深色" : "浅色"}模式`,
  );
  $("#theme-toggle use").setAttribute(
    "href",
    next === "light" ? "#i-moon" : "#i-sun",
  );
  $("#theme-toggle span").textContent = next === "light" ? "深色" : "浅色";
  if (persist) saveUrl();
}

function toast(message) {
  clearTimeout(toastTimer);
  $("#toast").textContent = message;
  $("#toast").classList.add("visible");
  toastTimer = setTimeout(() => $("#toast").classList.remove("visible"), 2600);
}

async function copyExample(button) {
  const code = button.dataset.copy;
  try {
    if (!navigator.clipboard?.writeText)
      throw new Error("Clipboard unavailable");
    await navigator.clipboard.writeText(code);
    toast("已复制示例邀请码 · 真实联机请使用房主的邀请码");
  } catch {
    toast("无法自动复制，可手动选择示例邀请码：" + code);
  }
}

for (const button of $$("[data-scheme]"))
  button.addEventListener("click", () => setScheme(button.dataset.scheme));
$(".scheme-tabs").addEventListener("keydown", (event) => {
  const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
  if (!keys.includes(event.key)) return;
  event.preventDefault();
  const ids = Object.keys(schemes);
  const offset = event.key === "ArrowLeft" ? -1 : 1;
  const index =
    event.key === "Home"
      ? 0
      : event.key === "End"
        ? 2
        : (ids.indexOf(scheme) + offset + 3) % 3;
  setScheme(ids[index]);
  $("#tab-" + ids[index]).focus();
});
for (const button of $$(".context-nav [data-chapter]"))
  button.addEventListener("click", () => setChapter(button.dataset.chapter));
for (const button of $$("[data-goto]"))
  button.addEventListener("click", () => {
    const insideChapter = Boolean(button.closest(".chapter"));
    setChapter(button.dataset.goto);
    if (insideChapter) $("#preview-content").focus({ preventScroll: true });
  });
$("#previous-chapter").addEventListener("click", () =>
  setChapter(chapterIds[Math.max(0, chapterIds.indexOf(chapter) - 1)]),
);
$("#next-chapter").addEventListener("click", () =>
  setChapter(chapterIds[Math.min(2, chapterIds.indexOf(chapter) + 1)]),
);
$("#theme-toggle").addEventListener("click", () =>
  setTheme(theme === "light" ? "dark" : "light"),
);
for (const button of $$("[data-copy]"))
  button.addEventListener("click", () => copyExample(button));

const modes = {
  terracotta: {
    title: "分享完整陶瓦码，邀请好友加入。",
    text: "房主开放世界后创建房间，好友在「陶瓦联机」粘贴包含 U/ 前缀的完整邀请码。",
    code: "U/XXXX-XXXX-XXXX-XXXX",
  },
  sfmcl: {
    title: "分享八位邀请码，就从这里开始。",
    text: "房主开放世界并创建房间，好友在同一标签页输入邀请码加入。",
    code: "ABCD-EFGH",
  },
  custom: {
    title: "按需连接，把入口放进邀请码。",
    text: "共享 EasyTier 节点或 Cloudflare 临时隧道；好友粘贴房主生成的完整长邀请码加入。",
    code: "SFMCL1.… / SFMCL2.…",
  },
};
for (const button of $$("[data-mode]"))
  button.addEventListener("click", () => {
    const mode = modes[button.dataset.mode];
    for (const card of $$("[data-mode]")) {
      const active = card === button;
      card.setAttribute("aria-pressed", String(active));
      card.classList.toggle("selected", active);
      $(".mode-footer use", card).setAttribute(
        "href",
        active ? "#i-check" : "#i-arrow",
      );
    }
    $("#mode-detail-title").textContent = mode.title;
    $("#mode-detail-text").textContent = mode.text;
    $("#mode-example").textContent = mode.code;
    $("#mode-copy").dataset.copy = mode.code;
    $("#mode-copy").hidden = button.dataset.mode === "custom";
  });

const flowCopy = {
  1: "先由房主开放世界，再把这份邀请传给好友。",
  2: "房主创建房间后，复制完整邀请码，发给要一起玩的好友。",
  3: "好友输入邀请码加入，再选好角色与版本，启动并连接。",
};
for (const button of $$(".flow-steps [data-step]"))
  button.addEventListener("click", () => {
    const step = button.dataset.step;
    $(".connection-board").dataset.step = step;
    for (const item of $$(".flow-steps [data-step]"))
      item.setAttribute("aria-pressed", String(item === button));
    $("#board-caption").textContent = flowCopy[step];
    $("#host-state").textContent =
      step === "1" ? "世界已开放" : "示例房间已创建";
    $("#guest-state").textContent =
      step === "3" ? "准备启动并连接" : "等待好友加入";
  });

const resources = {
  mods: {
    heading: "在启动器里，搜「钠」就能找到 Sodium。",
    type: "mod",
    cards: [
      [
        "sodium",
        "Sodium",
        "性能优化",
        "让方块世界的每一帧，都更加流畅。",
        "#f6e8de",
      ],
      [
        "jei",
        "Just Enough Items",
        "实用工具",
        "从合成配方到物品用途，随手可查。",
        "#e5ead9",
      ],
      ["appleskin", "AppleSkin", "游戏辅助", "让每一餐心中有数。", "#efe1df"],
    ],
  },
  resourcepacks: {
    heading: "熟悉的方块，全新的质感。",
    type: "resourcepack",
    cards: [
      [
        "fresh-animations",
        "Fresh Animations",
        "生动世界",
        "让世界里的小伙伴更加生动。",
        "#e4e9d7",
      ],
      [
        "faithful-32x",
        "Faithful 32x",
        "经典材质",
        "为熟悉的像素增添细节。",
        "#e8dfcf",
      ],
      [
        "better-leaves",
        "Better Leaves",
        "自然风景",
        "让树梢多一点自然气息。",
        "#dce8ce",
      ],
    ],
  },
  shaders: {
    heading: "同一个世界，也能有不同的光。",
    type: "shader",
    cards: [
      [
        "bsl-shaders",
        "BSL Shaders",
        "光影氛围",
        "为下一次冒险换一种光线。",
        "#e5dccb",
      ],
      [
        "complementary-reimagined",
        "Complementary",
        "细腻光影",
        "在光与影之间发现世界。",
        "#e5e3d6",
      ],
      ["iris", "Iris", "光影支持", "为兼容的光影准备环境。", "#e0dfef"],
    ],
  },
  datapacks: {
    heading: "用数据包，打开另一种玩法。",
    type: "datapack",
    cards: [
      [
        "terralith",
        "Terralith",
        "世界探索",
        "在原版方块中发现新地形。",
        "#e1e7cd",
      ],
      ["tectonic", "Tectonic", "地形生成", "让山川更有起伏。", "#e5dfd0"],
      ["incendium", "Incendium", "下界冒险", "准备好探索新的下界。", "#efd9d0"],
    ],
  },
};
function showResources(id) {
  const group = resources[id];
  for (const button of $$("[data-resource]"))
    button.setAttribute("aria-pressed", String(button.dataset.resource === id));
  $("#resource-heading").textContent = group.heading;
  $("#resource-grid").replaceChildren(
    ...group.cards.map(([slug, name, tag, description, tint]) => {
      const card = document.createElement("a");
      card.className = "resource-card pixel-frame";
      card.href = `https://modrinth.com/${slug === "iris" ? "mod" : group.type}/${slug}`;
      card.target = "_blank";
      card.rel = "noreferrer";
      card.setAttribute("aria-label", name + "（在新标签页打开）");
      const image = document.createElement("div");
      image.className = "resource-image";
      image.style.setProperty("--tint", tint);
      const img = document.createElement("img");
      img.src = "../../assets/resource-" + slug + ".png";
      img.alt = name + " 项目图标";
      img.width = img.height = 65;
      const tagElement = document.createElement("span");
      tagElement.className = "resource-tag";
      tagElement.textContent = tag;
      image.append(img, tagElement);
      const copy = document.createElement("div");
      copy.className = "resource-card-copy";
      const title = document.createElement("h3");
      title.textContent = name;
      const paragraph = document.createElement("p");
      paragraph.textContent = description;
      copy.append(title, paragraph);
      card.append(image, copy);
      return card;
    }),
  );
}
for (const button of $$("[data-resource]"))
  button.addEventListener("click", () =>
    showResources(button.dataset.resource),
  );

const dialog = $("#join-dialog");
for (const button of $$("[data-open-join]"))
  button.addEventListener("click", () => {
    lastJoinTrigger = button;
    $("#join-form").reset();
    $("#invite-error").textContent = "";
    $("#invite-input").removeAttribute("aria-invalid");
    $("#join-success").hidden = true;
    $("#join-submit").innerHTML =
      '查看示例房间<svg class="icon"><use href="#i-arrow" /></svg>';
    dialog.showModal();
    $("#invite-input").focus();
  });
$("#close-dialog").addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => lastJoinTrigger?.focus());
dialog.addEventListener("click", (event) => {
  const bounds = dialog.getBoundingClientRect();
  if (
    event.target === dialog &&
    (event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom)
  )
    dialog.close();
});
$("#fill-example").addEventListener("click", () => {
  $("#invite-input").value = "ABCD-EFGH";
  $("#invite-input").removeAttribute("aria-invalid");
  $("#invite-error").textContent = "";
  $("#join-success").hidden = true;
  $("#invite-input").focus();
});
$("#invite-input").addEventListener("input", () => {
  $("#invite-error").textContent = "";
  $("#invite-input").removeAttribute("aria-invalid");
  $("#join-success").hidden = true;
});
$("#join-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = $("#invite-input");
  const code = input.value.toUpperCase().replace(/[\s-]/g, "");
  if (!/^[A-Z]{8}$/.test(code)) {
    input.setAttribute("aria-invalid", "true");
    $("#invite-error").textContent =
      "请输入 8 位英文字母，或点击「填入示例」。";
    input.focus();
    return;
  }
  input.value = code.slice(0, 4) + "-" + code.slice(4);
  input.removeAttribute("aria-invalid");
  $("#invite-error").textContent = "";
  $("#join-success").hidden = false;
  $("#join-submit").innerHTML =
    '重新查看<svg class="icon"><use href="#i-arrow" /></svg>';
});

const initialChapter = chapter;
setScheme(scheme, false);
setChapter(initialChapter, false);
setTheme(theme, false);
showResources("mods");
