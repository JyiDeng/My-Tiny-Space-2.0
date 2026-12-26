import { keyFor } from "./account.js";
import { calendar } from "./journal.js";
const places = { 雪松村: [115, -42], 苹果村: [-115, 42], 湖畔街: [0, 9] };
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const pair = (a, b) => [a, b].sort().join("/");
export function community(names, state = {}, now = Date.now()) {
  const data = {
    bonds: {},
    log: [],
    last: Math.floor(now / 1800000),
    ...state,
  };
  data.history ??= {};
  if (data.day && data.event) data.history[data.day] ??= data.event;
  const score = (a, b) => data.bonds[pair(a, b)] || 0;
  function record(a, b, delta, text, time) {
    const total = Math.max(-10, Math.min(50, score(a, b) + delta));
    data.bonds[pair(a, b)] = total;
    data.log.unshift(
      new Date(time).toLocaleString("zh-CN", {
        month: "numeric",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }) +
        "　" +
        text +
        "　" +
        (delta > 0 ? "+" : "") +
        delta,
    );
    data.log.length = Math.min(60, data.log.length);
  }
  function encounter(a, b, time = Date.now()) {
    const r = score(a, b);
    const [action, change] = pick(
      r < 0
        ? [
            ["互相道了歉", 3],
            ["碰面时都没说话", -1],
          ]
        : r >= 5
          ? [
              ["约好一起看日出", 2],
              ["为了旅行路线吵了一架", -2],
              ["交换了手写明信片", 2],
            ]
          : [
              ["一起给流浪猫搭了窝", 2],
              ["在路边聊了一会儿", 1],
              ["为一把没还的伞拌了嘴", -1],
            ],
    );
    const text = a + "和" + b + action + "。";
    record(a, b, change, text, time);
    return text;
  }
  function advance(time, news = {}) {
    const cutoff = new Date(time);
    if (cutoff.getHours() < 8) cutoff.setDate(cutoff.getDate() - 1);
    for (const [day, e] of Object.entries(news))
      if (day <= cutoff.toLocaleDateString("sv-SE"))
        data.history[day] ??= { ...e, ai: true };

    const end = Math.floor(time / 1800000);
    let count = 0;
    for (let i = Math.max(data.last + 1, end - 48 * 31); i <= end; i++) {
      const t = i * 1800000;
      const date = new Date(t),
        day = date.toLocaleDateString("sv-SE");
      if (date.getHours() >= 8 && (!data.day || day > data.day)) {
        const a = pick(names),
          b = pick(names.filter((n) => n !== a)),
          place = pick(Object.keys(places));
        const good = Math.random() < 0.65;
        const action = pick([
          "一起种花，给小路两边都添了一排雏菊。",
          "在桥边钓鱼，傍晚把小鱼放回水里。",
          "一起画了张风景画。",
          "一起烤了两盘面包。",
        ]);
        const event = news[day] || {
          a,
          b,
          place,
          delta: good ? 4 : -3,
          text:
            place +
            "里，" +
            a +
            "和" +
            b +
            (good ? action : "为面包摊的位置吵了一架。"),
        };
        record(event.a, event.b, event.delta, event.text, t);
        data.event = { ...event, ai: !!news[day] };
        data.history[day] = data.event;
        data.day = day;
        count++;
      }
      if (
        i > data.last &&
        date.getHours() >= 6 &&
        date.getHours() < 23 &&
        Math.random() < 0.32
      ) {
        const a = pick(names),
          others = names.filter((n) => n !== a);
        const b = pick(
          others.flatMap((n) => Array(score(a, n) >= 5 ? 3 : 1).fill(n)),
        );
        encounter(a, b, t);
        count++;
      }
    }
    data.last = Math.max(data.last, end);
    return count;
  }
  if (state.last == null) data.last--;
  return { data, score, encounter, record, advance };
}
export function install(residents, panel, toast, r) {
  const key = keyFor("social"),
    names = residents.slice(0, 6).map((p) => p.name);
  let state,
    failed = false;
  try {
    state = JSON.parse(localStorage.getItem(key)) || {};
  } catch {
    state = {};
  }
  const town = community(names, state),
    { data } = town;
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {
      failed = true;
    }
  }
  function update() {
    const now = new Date();
    const waiting =
      location.protocol === "file:" &&
      now.getHours() === 8 &&
      now.getMinutes() < 5 &&
      !window.townNews?.[now.toLocaleDateString("sv-SE")];
    const count = town.advance(
      waiting ? new Date(now).setHours(7, 59) : Date.now(),
      window.townNews,
    );
    if (count) toast("镇上有 " + count + " 条新消息，点日记查看");
    const e = data.event;
    for (const p of residents) {
      p.meeting = null;
      if (e && [e.a, e.b].includes(p.name)) {
        const [x, z] = places[e.place];
        p.meeting = [
          x + (p.name === e.a ? -1 : 1),
          z,
          e.delta > 0 ? "工作" : "散步",
          e.place,
          data.day,
        ];
      }
    }
    save();
  }
  function refresh() {
    if (location.protocol !== "file:") return update();
    const script = document.createElement("script");
    script.src = "./daily.js?t=" + Date.now();
    script.onload = script.onerror = () => {
      script.remove();
      update();
    };
    document.head.append(script);
  }
  document.querySelector("#calendar").onclick = () => calendar(data, panel, r);
  refresh();
  setInterval(() => {
    const now = new Date();
    if (now.getHours() >= 8 && data.day !== now.toLocaleDateString("sv-SE"))
      refresh();
    else if (data.last < Math.floor(Date.now() / 1800000)) update();
  }, 30000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refresh();
  });
  document.querySelector("#diary").onclick = () => {
    panel("晴湖镇日记", '<button id="past">🌷 往日大事</button>');
    document.querySelector("#past").onclick = () => calendar(data, panel, r);
    const add = (tag, text) => {
      const el = document.createElement(tag);
      el.textContent = text;
      document.querySelector("article").append(el);
    };
    if (failed) add("p", "浏览器无法保存日记，关闭页面后记录可能丢失。");
    const e = data.event;
    if (e) {
      add("b", data.day + " · " + (e.ai ? "AI 来稿" : "小镇快讯"));
      add("p", e.text);
      add(
        "p",
        "镇上时间 11 点到 14 点，两人会去" +
          e.place +
          "。自由生活时可以跟过去看看。",
      );
    } else add("p", "每天现实时间早上 8 点发布小镇快讯。");
    add("b", "居民关系");
    const list = Object.entries(data.bonds).sort((a, b) => b[1] - a[1]);
    if (!list.length) add("p", "向邻居招手，认识新朋友吧。");
    for (const [k, r] of list)
      add(
        "div",
        k.replace("/", "和") +
          "　" +
          (r < 0 ? "有隔阂" : r >= 12 ? "挚友" : r >= 5 ? "朋友" : "认识") +
          " " +
          r,
      );
    add("h3", "最近发生的事");
    for (const line of data.log) add("p", line);
  };
  return (a, b, manual = false) => {
    if (Date.now() < (a.chatUntil || 0) || Date.now() < (b.chatUntil || 0))
      return;
    a.chatUntil = b.chatUntil = Date.now() + 60000;
    if (manual)
      town.record(
        a.name,
        b.name,
        1,
        a.name + "向" + b.name + "招手。",
        Date.now(),
      );
    else toast(town.encounter(a.name, b.name));
    save();
  };
}
