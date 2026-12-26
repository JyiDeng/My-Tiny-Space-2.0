let firstArt;
export const setCover = (url) => {
  firstArt = url;
};
import initial from "./docs/post/editions.json" with { type: "json" };
import { read, write } from "./account.js";
const $ = (s) => document.querySelector(s);
export const dateKey = (d) => d.toLocaleDateString("sv-SE");
export const dayToday = (time = Date.now()) => {
  const t = new Date(time);
  if (t.getHours() < 8) t.setDate(t.getDate() - 1);
  return dateKey(t);
};
export function readEditions(news, now = Date.now()) {
  const latest = dayToday(now),
    items = {};
  for (const [day, e] of Object.entries(news || {})) {
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
      day > latest ||
      !e ||
      !e.text ||
      !["苹果村", "雪松村", "湖畔街"].includes(e.place) ||
      ![4, -3].includes(e.delta)
    )
      continue;
    const item = { a: e.a, b: e.b, text: e.text, place: e.place, delta: e.delta, ai: true };
    if (e.image === "post/" + day + ".webp") item.image = e.image;
    items[day] = item;
  }
  return items;
}
export function issueFeed(deliver) {
  let last = "",
    busy = false,
    nextPoll = 0;
  const update = (items) => {
    const available = readEditions(items);
    const newest = Object.keys(available).sort().at(-1);
    if (newest) last = newest;
    deliver(available);
  };
  update(initial);
  async function refresh() {
    if (busy) return;
    busy = true;
    try {
      if (location.protocol === "file:") {
        await new Promise((resolve) => {
          const script = document.createElement("script");
          script.src = "./daily.js?t=" + Date.now();
          script.onload = script.onerror = () => {
            script.remove();
            resolve();
          };
          document.head.append(script);
        });
        update({ ...initial, ...window.townNews });
      } else {
        const base = import.meta.env.DEV ? "./docs/" : "./";
        const url = base + "post/editions.json?t=" + Math.floor(Date.now() / 60000);
        const result = await fetch(url, { cache: "no-cache" });
        if (result.ok) update(await result.json());
      }
    } catch {
      /* Previously opened issues remain available offline. */
    } finally {
      busy = false;
      nextPoll = Date.now() + 60000;
    }
  }
  refresh();
  // Check the publication date on the device, independent of the game's clock.
  setInterval(() => {
    if (!document.hidden && last !== dayToday() && Date.now() >= nextPoll) refresh();
  }, 15000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refresh();
  });
  return () => {
    if (last !== dayToday()) refresh();
  };
}
export function artURL(day, e) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || day > dayToday()) return null;
  const file = "post/" + day + ".webp";
  if (e && e.image !== file) return null;
  if (day === "2026-12-26") return firstArt;
  return (import.meta.env.DEV ? "./docs/" : "./") + file;
}
function add(parent, tag, txt, cls = "") {
  const el = document.createElement(tag);
  el.textContent = txt;
  el.className = cls;
  parent.append(el);
  return el;
}
function pageArt(container, day, e, open) {
  const url = artURL(day, e);
  if (!url) return;
  const f = add(container, "button", "", "artwork");
  f.title = "放大今日插画";
  const pic = new Image();
  pic.alt = e.text;
  pic.onerror = () => {
    f.replaceWith(add(container, "p", "插画暂时无法加载，稍后可以重新打开。", "muted"));
  };
  pic.src = url;
  f.append(pic);
  f.onclick = open;
  return pic;
}
export function calendar(data, panel, selected, full = false, frame) {
  const days = Object.keys(data.history)
    .filter((d) => d <= dayToday())
    .sort();
  selected ??= days.at(-1) || dateKey(new Date());
  const date = new Date(selected + "T12:00:00"),
    y = date.getFullYear(),
    m = date.getMonth(),
    today = dateKey(new Date());
  const e = selected <= dayToday() ? data.history[selected] : null;
  const open = (d = selected, large = false) => calendar(data, panel, d, large, frame);
  if (full && e) {
    panel("画报原图", '<div class="folio"></div>');
    const box = $(".folio");
    const pic = pageArt(box, selected, e, () => open());
    add(box, "p", e.text);
    if (frame && pic) {
      const wall = frame(),
        hung = wall.date === selected;
      const bind = add(
        box,
        "button",
        hung ? "取下这幅画" : "挂在" + wall.name + "家",
        hung ? "" : "primary",
      );
      bind.id = "hang";
      bind.disabled = !hung && !pic.naturalWidth;
      pic.onload = () => {
        bind.disabled = false;
      };
      bind.onclick = () => {
        wall.set(hung ? null : selected);
        open(selected, true);
      };
      if (hung) {
        const see = add(
          box,
          "button",
          wall.here ? "看看墙上的画" : "去" + wall.name + "家门口",
          "primary",
        );
        see.id = "seeFrame";
        see.onclick = wall.visit;
      }
    }
    add(box, "button", "返回画报").onclick = () => open();
    return;
  }
  panel(
    "晴湖画报",
    '<div class="journal"><section><div class="months"></div><div class="days"></div><div class="daylinks"></div></section><section class="story"></section></div>',
  );
  const button = (parent, txt, day) => {
    const b = add($(parent), "button", txt);
    b.onclick = () => open(day);
    return b;
  };
  button(".months", "‹", dateKey(new Date(y, m - 1, 1))).title = "上个月";
  add($(".months"), "b", y + " 年 " + (m + 1) + " 月");
  button(".months", "›", dateKey(new Date(y, m + 1, 1))).title = "下个月";
  const grid = $(".days");
  for (const s of "一二三四五六日") add(grid, "span", s);
  for (let i = 1; i <= new Date(y, m + 1, 0).getDate(); i++) {
    const d = new Date(y, m, i),
      day = dateKey(d),
      b = button(".days", i, day);
    if (i === 1) b.style.gridColumnStart = ((d.getDay() + 6) % 7) + 1;
    if (days.includes(day)) b.classList.add("flower");
    if (day === selected) b.classList.add("primary");
    b.setAttribute("aria-label", day);
    if (day === today) b.setAttribute("aria-current", "date");
  }
  button(".daylinks", "今天", today);
  if (days.length) button(".daylinks", "最新一期", days.at(-1));
  const box = $(".story");
  box.dataset.date = selected;
  if (!e) {
    add(box, "b", selected);
    add(
      box,
      "p",
      selected >= today ? "早上八点开始制作今天的画报。来看看上期的故事吧。" : "当天没有画报。",
    );
    return;
  }
  const seen = read("read");
  if (selected === days.at(-1)) {
    seen.issue = selected;
    write("read", seen);
    $("#calendar").classList.remove("unread");
  }
  pageArt(box, selected, e, () => open(selected, true));
  add(box, "small", selected + "　·　" + e.place, "stamp-date");
  add(box, "b", e.a + "和" + e.b + "　" + (e.delta > 0 ? "好感 +" : "好感 ") + e.delta);
  add(box, "p", e.text);
  if (frame && e.image) {
    const wall = frame();
    add(
      box,
      "button",
      wall.date === selected ? "已挂在" + wall.name + "家" : "放大或装框",
    ).onclick = () => open(selected, true);
  }
  const prev = days.filter((d) => d < selected).at(-1),
    next = days.find((d) => d > selected);
  if (prev) button(".story", "上一期", prev);
  if (next) button(".story", "下一期", next);
}
