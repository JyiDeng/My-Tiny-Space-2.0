import { read, write } from "./account.js";
import { describe, interactions } from "./encounters.js";
import { stampBook, recordScene, inbox, arrived } from "./keepsakes.js";
import { calendar, issueFeed, dayToday, readEditions } from "./journal.js";
import { lookup, sites } from "./journey-data.js";

const pair = (a, b) => [a, b].sort().join("/");
const period = 1800000;
export function community(names, state = {}, now = Date.now()) {
  const data = {
    bonds: {},
    log: [],
    last: Math.floor(now / period),
    history: {},
    recent: [],
    ...state,
  };
  if (data.day && data.event) data.history[data.day] ??= data.event;
  // The embedded issue arrives before the web feed. Keep this save's original
  // start date when it does, so a late feed can still deliver missed issues.
  data.firstIssue ??= data.day || dayToday(data.last * period);
  const score = (a, b) => data.bonds[pair(a, b)] || 0;
  function log(msg) {
    data.log.unshift(msg);
    data.log.length = Math.min(data.log.length, 100);
  }
  function record(a, b, delta, text, time, stamp) {
    const before = score(a, b),
      total = Math.max(-10, Math.min(50, before + delta));
    data.bonds[pair(a, b)] = total;
    const label =
      stamp ||
      new Date(time).toLocaleString("zh-CN", {
        month: "numeric",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    const diff = total - before;
    log(label + "　" + text + (diff ? "　" + (diff > 0 ? "+" : "") + diff : ""));
    return diff;
  }
  function encounter(a, b, script, where, stamp, time = Date.now()) {
    const text = describe(script, a, b);
    record(a, b, script.delta, text, time, stamp + " · " + where);
    data.recent.unshift(script.id);
    data.recent.length = Math.min(7, data.recent.length);
    return text;
  }
  function advance(time, news = {}) {
    let count = 0;
    const available = readEditions(news, time);
    for (const day of Object.keys(available).sort()) {
      const e = available[day];
      if (e.a === e.b || !names.includes(e.a) || !names.includes(e.b)) continue;
      const already = data.history[day];
      data.history[day] = e;
      // A fresh installation can read old editions without inheriting years of scores.
      if (!already && (day >= data.firstIssue || day === dayToday(time))) {
        record(e.a, e.b, e.delta, e.text, time, day + " · 画报");
        count++;
      }
      if (!data.day || day >= data.day) {
        data.day = day;
        data.event = e;
      }
    }
    const end = Math.floor(time / period);
    data.last = Math.max(data.last, end);
    return count;
  }
  return { data, score, log, encounter, record, advance };
}

export function install({
  residents,
  panel,
  toast,
  focus,
  day,
  hour,
  watch,
  where,
  deliver,
  level,
  inside,
  meet,
  memories,
  frameArt,
}) {
  const names = residents.slice(0, 6).map((p) => p.name);
  const town = community(names, read("social")),
    { data } = town;
  const $ = (s) => document.querySelector(s);
  let failed = false;
  const save = () => (failed = !write("social", data));
  const timeLabel = () => "第 " + day() + " 天　" + Math.floor(hour()) + " 时";
  const score = (a, b) => town.score(a.name, b.name);
  let postDay = 0;
  const mark = () => {
    postDay = day();
    $("#diary").classList.toggle("unread", arrived(data, postDay).length > 0);
  };
  const bus = interactions({
    people: residents,
    focus,
    place: where,
    score,
    day,
    hour,
    toast,
    level,
    recent: data.recent,
    record(a, b, script, location) {
      const before = score(a, b);
      town.encounter(a.name, b.name, script, location, timeLabel());
      const diff = score(a, b) - before;
      const watched = [a, b].includes(focus());
      memories.remember(a, b, script, location);
      const { first, written } = recordScene(
        data,
        script,
        a.name,
        b.name,
        location,
        day(),
        watched && focus().name,
      );
      if (watched) {
        toast(
          (first ? "新邮戳 · " : "写进了日记 · ") +
            script.name +
            (diff ? "　好感 " + (diff > 0 ? "+" : "") + diff : "") +
            (written ? "　明早有回信" : ""),
        );
      }
      save();
      mark();
    },
  });
  let lastMeeting = "",
    lastPlan = "";
  function syncPlan() {
    const e = data.day === dayToday() ? data.event : null;
    const meeting = e ? data.day + e.a + e.b : "";
    if (lastMeeting !== meeting) {
      lastMeeting = meeting;
      for (const p of residents) {
        p.meeting = null;
        if (e && [e.a, e.b].includes(p.name)) {
          const site = lookup[e.place];
          if (site)
            p.meeting = [site.x + (p.name === e.a ? -1 : 1), site.z, "散步", site.name, meeting];
        }
      }
    }
    // One pair makes actual plans at a time and walks to the same place.
    const periodIndex = Math.floor(hour() / 3);
    const slot = day() * 8 + periodIndex;
    if (slot === lastPlan) return;
    lastPlan = slot;
    residents.forEach((p) => (p.rendezvous = null));
    if (periodIndex < 2 || periodIndex > 6 || (hour() >= 9 && hour() < 15)) return;
    // The photographer, forester and writer already have afternoon routes.
    const pool = periodIndex === 5 ? [0, 2, 3] : [0, 1, 2, 3, 4, 5];
    const first = (day() + periodIndex * 2) % pool.length;
    const index = pool[first],
      other = pool[(first + 1 + (day() % (pool.length - 1))) % pool.length];
    const site = sites[[1, 2, 6, 7, 10, 11, 13][slot % 7]];
    [index, other].forEach((id, i) => {
      residents[id].rendezvous = [
        site.x,
        site.z + (i ? 1 : -1),
        "散步",
        site.name,
        "meet" + slot,
      ];
    });
  }
  function feed(items) {
    const date = Date.now();
    const previous = data.day;
    const reading = $("dialog[open] .journal .story")?.dataset.date;
    const count = town.advance(date, items);
    $("#calendar").classList.toggle("unread", !!data.day && read("read").issue !== data.day);
    syncPlan();
    save();
    if (reading && data.day && data.day !== previous)
      calendar(
        data,
        panel,
        reading === previous || reading === data.day ? data.day : reading,
        false,
        frameArt,
      );
    if (count > 1) toast("日记新增了 " + count + " 条消息");
  }
  mark();
  const checkIssues = issueFeed(feed);
  setInterval(() => {
    town.advance(Date.now());
    syncPlan();
    save();
  }, period);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) save();
    else {
      town.advance(Date.now());
      save();
    }
  });
  $("#calendar").onclick = () => {
    calendar(data, panel, undefined, false, frameArt);
    checkIssues();
  };
  const list = (heading, container) => {
    const title = document.createElement("h3");
    title.textContent = heading;
    container.append(title);
  };
  const note = (text) => {
    town.log(timeLabel() + "　" + text);
    save();
  };
  $("#diary").onclick = () => {
    const waiting = arrived(data, day()).length;
    panel(
      "小镇日记",
      '<div class="diary-tabs"><button id="inbox">朋友来信</button><button id="album">集章册</button><button id="relations">居民关系</button><button id="past">翻阅画报</button></div><section class="diary-list"></section>',
    );
    if (waiting) {
      $("#inbox").textContent += " " + waiting;
      $("#inbox").className = "primary";
    }
    $("#inbox").onclick = () => inbox({ data, day, panel, save, focus, deliver, mark });
    $("#album").onclick = () => stampBook(data, panel);
    const container = $(".diary-list");
    const add = (tag, text) => {
      const el = document.createElement(tag);
      el.textContent = text;
      container.append(el);
      return el;
    };
    $("#past").onclick = $("#calendar").onclick;
    $("#relations").onclick = () => {
      container.replaceChildren();
      list("居民关系", container);
      const entries = Object.entries(data.bonds).sort((a, b) => b[1] - a[1]);
      if (!entries.length) add("p", "靠近邻居后，约他们一起玩吧。");
      for (const [k, r] of entries)
        add(
          "div",
          k.replace("/", "和") +
            "　" +
            (r < 0 ? "有隔阂" : r >= 12 ? "挚友" : r >= 5 ? "朋友" : "认识") +
            "　" +
            r,
        );
    };
    if (failed) add("p", "浏览器无法保存日记，关闭页面后记录可能丢失。");
    const count = Object.keys(data.album || {}).length;
    add(
      "p",
      "已经收集 " +
        count +
        " 枚相遇邮戳。" +
        (waiting
          ? "信箱里有 " + waiting + " 封未读来信。"
          : data.lastLetter === day()
            ? "朋友已经寄出了信，明早再来看看。"
            : "每天亲眼看完第一场互动，第二天就会收到朋友的来信。"),
    );
    if (!inside()) {
      if (memories.all.length) {
        const revisit = add("button", "一起留下的纪念 · " + memories.all.length);
        revisit.onclick = memories.list;
        revisit.className = "revisit-link";
      }
      const active = residents.slice(0, 6).filter((q) => q !== focus() && !q.away);
      const button = add("button", "找朋友一起玩");
      button.onclick = () => {
        panel("去找哪位朋友", "到了以后，点「一起玩」选择想做的事。<p></p>");
        for (const q of active) {
          const b = document.createElement("button");
          b.className = "friend-choice";
          b.textContent = q.name + " · " + where(q);
          b.prepend(q.btn.querySelector("img").cloneNode());
          b.onclick = () => meet(q);
          $("article").append(b);
        }
      };
    }
    for (const { a, b, script } of bus.playing) {
      if (inside() && a !== focus() && b !== focus()) continue;
      add("button", "去看" + a.name + "和" + b.name + " · " + script.name).onclick = () => {
        $("dialog").close();
        watch(a);
      };
    }
    if (data.day === dayToday() && data.event) {
      const { a, b, place } = data.event;
      add(
        "p",
        a + "和" + b + "今天约在" + place + "见面。小镇时间上午十一点到下午两点，可以去找他们。",
      );
    }
    list("最近发生的事", container);
    if (!data.log.length) add("p", "点一位居民的头像，跟着他逛逛。");
    for (const line of data.log) add("div", line);
  };
  function wave(a, b) {
    if (Date.now() < (a.chatUntil || 0) || Date.now() < (b.chatUntil || 0)) return;
    a.chatUntil = b.chatUntil = Date.now() + 60000;
    town.record(a.name, b.name, 1, a.name + "向" + b.name + "招手。", Date.now(), timeLabel());
    save();
  }
  return {
    ...bus,
    note,
    wave,
    score,
    update(t, leader, inRoom) {
      if (postDay !== day()) mark();
      syncPlan();
      bus.update(t, leader, inRoom);
    },
  };
}
