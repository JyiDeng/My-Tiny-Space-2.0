import atlas from "./atlas.jpg?inline";
import { account, read, write, switchTo } from "./account.js";
import {
  region,
  houses,
  free,
  height,
  scene,
  group,
  S,
  lamps,
} from "./world.js";
import { residents } from "./people.js";
import { reset } from "./life.js";
import { build, prop } from "./scenery.js";
const $ = (s) => document.querySelector(s);
const sites = [
  ["湖畔街", 0, 9, "逛市场", "面包", 49, 53],
  ["湖心栈桥", 0, -16, "钓鱼", "湖鱼", 50, 30],
  ["松林", -58, -26, "采松果", "松果", 23, 32],
  ["雪岭", 63, -31, "滚雪球", "榛果", 73, 38],
  ["苹果村", -115, 42, "摘苹果", "苹果", 15, 72],
  ["雪松村", 115, -42, "堆雪人", "榛果", 86, 20],
  ["花园街", 13, 37, "种花", "野花", 64, 66],
  ["南草甸", 0, 54, "画画", "野花", 48, 84],
  ["面包店", -15, 9, "烤面包", "面包", 33, 57],
  ["东街", 30, 9, "写信", "苹果", 78, 55],
  ["西街", -30, 30, "拍风景", "野花", 21, 48],
  ["南街", 0, 36, "跳操", "苹果", 46, 69],
  ["山脚", 46, 9, "观星", "松果", 89, 66],
  ["晴湖岸", 0, -7, "捧花", "野花", 60, 43],
  ["枫糖岛", 260, 0, "熬糖", "枫糖"],
  ["星光岛", 360, 0, "采星砂", "星砂"],
];
const dist = (p, x, z) => Math.hypot(p.pos.x - x, p.pos.z - z);
const day = () => new Date().toLocaleDateString("sv-SE");
const allowed = (p, r) => p.id < 6 || p.id - 6 === r;
function spot(x, z, avoid = []) {
  for (let i = 0; i < 800; i++) {
    const a = x + Math.cos(i * 2.4) * Math.sqrt(i) * 0.27,
      b = z + Math.sin(i * 2.4) * Math.sqrt(i) * 0.27;
    if (free(a, b) && avoid.every((p) => dist(p, a, b) > 1.38)) return [a, b];
  }
  return [x, z];
}
export function adventure({ get, takeControl, panel, toast, center, manual }) {
  const decorate = build(),
    save = { xp: 0, bags: {}, ...read("life") };
  const homes = [0, 1, 2, 3, 4, 5, 6, houses.length - 2, houses.length - 1].map(
    (i) => {
      const h = houses[i];
      return spot(h.x + 4.46 * Math.sin(h.turn), h.z + 4.46 * Math.cos(h.turn));
    },
  );
  let room = null,
    nearby,
    home,
    site,
    loot,
    clock = 0,
    dirty = false;
  const level = () => 1 + Math.floor(save.xp / 60);
  const bag = (p) => (save.bags[p.id] ??= {});
  const add = (p, item, n = 1) => (bag(p)[item] = (bag(p)[item] || 0) + n);
  const dialog = $("dialog");
  const button = (label, fn, parent = $("article")) => {
    let b = document.createElement("button");
    b.textContent = label;
    b.onclick = fn;
    parent.append(b);
    return b;
  };
  function persist() {
    save.player = get().id;
    save.positions = residents.map((p) => p.outside || [p.pos.x, p.pos.z]);
    dirty = !write("life", save);
    if (dirty) toast("浏览器未能保存，请导出备份");
  }
  function daily() {
    if (save.date !== day()) {
      save.date = day();
      save.today = {
        count: 0,
        auto: {},
        spent: {},
        friend: Math.floor(Math.random() * 6),
        goal: 1 + Math.floor(Math.random() * 7),
      };
      persist();
    }
    return save.today;
  }
  const d = daily;
  function earn(k) {
    if (d()[k]) return;
    d()[k] = true;
    save.xp += 20;
    persist();
    toast("任务完成 · +20 XP　等级 " + level());
  }
  function place(p, x, z) {
    const [a, b] = spot(
      x,
      z,
      residents.filter((q) => q !== p),
    );
    p.pos.set(a, height(a, b) + 0.061, b);
    reset(p);
    p.fall = 0;
  }
  const original = save.positions;
  if (original)
    residents.forEach((p, i) => {
      const [x, z] = original[i] || [];
      if (
        Number.isFinite(x) &&
        Number.isFinite(z) &&
        free(x, z) &&
        allowed(p, region(x)) &&
        region(x) < level() &&
        x < 500
      )
        p.pos.set(x, height(x, z) + 0.06, z);
    });
  const start = residents[save.player] || get();
  const nodes = sites.flatMap(([name, x, z, act, item]) =>
    Array.from({ length: 3 }, (_, j) => {
      const id = name + j;
      const g = group(scene);
      prop(g, item, 0, 0, 0);
      S(g, lamps, 0, 0.41, 0, 0.057, 0.084, 0.057);
      return { id, item, g, x, z, j };
    }),
  );
  function refreshNode(n, t) {
    let until = t.spent[n.id] || 0;
    n.g.visible = Date.now() >= until;
    let version = save.date + until;
    if (n.version === version) return;
    n.version = version;
    let a =
      Array.from(version + n.id).reduce(
        (s, c) => (s * 31 + c.charCodeAt(0)) % 997,
        0,
      ) *
        0.003 +
      n.j * 2.09;
    let [x, z] = spot(
      n.x + Math.sin(a) * (1.2 + n.j * 0.57),
      n.z + Math.cos(a) * (1.2 + n.j * 0.57),
    );
    n.g.position.set(x, height(x, z) + 0.32, z);
  }
  function collect(p, n, auto) {
    if (
      p.fall > 0 ||
      !n?.g.visible ||
      dist(p, n.g.position.x, n.g.position.z) > 3.3
    )
      return;
    n.g.visible = false;
    d().spent[n.id] = Date.now() + 90000;
    add(p, n.item);
    if (auto) d().auto[p.id] = (d().auto[p.id] || 0) + 1;
    else {
      toast(p.name + "捡到" + n.item);
      if (++d().count >= 3) earn("pick");
    }
    p.picked = n.item;
    p.act = "拾取";
    p.pause = 0.8;
    p.busy = 0.8;
    persist();
  }
  function travel(x, z) {
    const p = get(),
      r = region(x);
    if (room || r >= level()) return;
    if (!allowed(p, r)) {
      dialog.close();
      return toast("这位朋友只在家乡活动，请切换到前六位居民");
    }
    const friend = residents.find((q) => q.follow);
    takeControl();
    place(p, x, z);
    if (friend && allowed(friend, r)) {
      place(friend, x + 1.55, z);
      friend.follow = true;
    } else if (friend) {
      reset(friend);
      toast(friend.name + "留在了家乡");
    }
    dialog.close();
    center();
    persist();
  }
  function map() {
    if (room) return toast("出门后可以去其他地方");
    panel(
      "晴湖旅行图",
      '<div class="atlas"><canvas width="900" height="600"></canvas></div><div class="route">点地名查看活动和物产</div>',
    );
    const box = $(".atlas"),
      c = box.firstChild.getContext("2d");
    box.style.backgroundImage = 'url("' + atlas + '")';
    for (const p of residents) {
      if (p.pos.x > 200) continue;
      const x = 450 + p.pos.x * 2.8,
        y = 290 + p.pos.z * 3.85;
      c.fillStyle = p === get() ? "#ed433b" : "#167d76";
      c.strokeStyle = "white";
      c.lineWidth = 3;
      c.beginPath();
      c.arc(x, y, p === get() ? 11 : 7, 0, 7);
      c.fill();
      c.stroke();
    }
    sites.forEach(([name, x, z, act, item, u, v], i) => {
      const need = region(x) + 1;
      let b = button(
        (need > level() ? "🔒 Lv." + need + " " : "") + name,
        () => {
          const line = $(".route");
          line.textContent = act + " · " + item + "　";
          if (!allowed(get(), region(x))) line.append("请切换到前六位居民");
          else
            button("去" + name, () => travel(x, z), line).className = "primary";
        },
        u ? box : $("article"),
      );
      b.disabled = level() < need;
      if (u) {
        b.style.left = u + "%";
        b.style.top = v + "%";
      }
    });
    button("🏠 找家门", addresses);
  }
  function addresses() {
    panel("小镇门牌", "选择一户，走到门外再敲门。<p></p>");
    residents.forEach((p, i) => {
      const need = region(homes[i][0]) + 1;
      button(p.name + "家" + (need > level() ? " · Lv." + need : ""), () =>
        travel(...homes[i]),
      ).disabled = need > level() || !allowed(get(), need - 1);
    });
  }
  function visit(owner) {
    const p = get();
    function enter() {
      if (dist(p, ...homes[owner.id]) > 2.35) return;
      room = owner;
      decorate(owner.id);
      takeControl();
      for (const q of residents) if (q.follow) reset(q);
      for (const q of residents) {
        if (q !== p && q !== owner) {
          q.away = true;
          continue;
        }
        q.outside = [q.pos.x, q.pos.z];
        place(q, q === p ? 600 : 601.65, q === p ? -0.35 : -1.15);
        q.root.rotation.y = q === p ? Math.PI : 0;
      }
      dialog.close();
      center();
    }
    if (owner === p) return enter();
    panel(owner.name + "家", "来之前先问问主人吧。<p></p>");
    button("敲门询问", () => {
      if (owner.fall > 0 || owner.busy > 0)
        return panel(owner.name + "正在忙", "等一会儿再来吧。");
      panel(
        owner.name + "来开门了",
        owner.name + "说「欢迎来我家坐坐！」<p></p>",
      );
      button("接受邀请", enter).className = "primary";
    });
  }
  function exit() {
    if (!room) return;
    room = null;
    for (const p of residents) {
      p.away = false;
      if (p.outside) {
        const [x, z] = p.outside;
        delete p.outside;
        place(p, x, z);
      }
    }
    center();
  }
  function trade(q) {
    const p = get(),
      want = d().friend === q.id ? "榛果" : "野花";
    panel(
      q.name + "的心愿",
      "我想要一份" +
        want +
        "，可以用面包和你换吗？<p>你有 " +
        (bag(p)[want] || 0) +
        " 份。</p>",
    );
    button("交换", () => {
      if (!bag(p)[want] || dist(q, p.pos.x, p.pos.z) > 3.8) return;
      add(p, want, -1);
      add(q, want);
      add(p, "面包");
      dialog.close();
      toast("换到了面包");
      if (q.id === d().friend) earn("gift");
      persist();
    }).disabled = !bag(p)[want];
  }
  function market() {
    const p = get();
    panel("湖畔集市", "用一份物品交换另一份。<p></p>");
    let from;
    for (const [item, n] of Object.entries(bag(p)))
      if (n)
        button(item + " × " + n, () => {
          from = item;
          $(".choices").replaceChildren("用" + item + "换　");
          for (const other of ["榛果", "苹果", "野花", "湖鱼", "松果", "面包"])
            if (other !== from)
              button(
                other,
                () => {
                  if (bag(p)[from] > 0) {
                    add(p, from, -1);
                    add(p, other);
                    persist();
                    market();
                  }
                },
                $(".choices"),
              );
        });
    $("article").insertAdjacentHTML(
      "beforeend",
      '<p class="choices">先选背包里的物品。空手时可以去摊位旁捡东西。</p>',
    );
  }
  function pack() {
    const p = get(),
      t = d(),
      friend = residents[t.friend];
    panel(
      "🎒 " + p.name + "的背包",
      "<b>Lv." +
        level() +
        "　" +
        save.xp +
        " XP</b>　再得 " +
        (60 - (save.xp % 60)) +
        " XP 升级<p>" +
        (Object.entries(bag(p))
          .filter(([, n]) => n)
          .map(([k, n]) => k + " × " + n)
          .join("　") || "背包空空，找找发光的小物件吧。") +
        "</p><h3>今日委托 · 每项 20 XP</h3>",
    );
    for (const [key, title] of [
      ["photo", "拍一张照片"],
      ["walk", "和同行朋友到" + sites[t.goal][0]],
      ["pick", "捡起三件物品 " + Math.min(3, t.count) + "/3"],
      ["gift", "给" + friend.name + "一份榛果"],
    ]) {
      const el = document.createElement("div");
      el.textContent = (t[key] ? "✅ " : "○ ") + title;
      $("article").append(el);
    }
    button("寻找" + friend.name, () =>
      travel(friend.pos.x, friend.pos.z + 1.65),
    ).disabled = !!room || p === friend;
    button("去集市", () => travel(0, 9)).disabled = !!room;
    button("本地用户 " + account, accounts);
    $("article").insertAdjacentHTML(
      "beforeend",
      "<p>每天零点更新。雪岭和雪松村有榛果，集市也能换。切换人物后可以帮这位朋友。</p>",
    );
  }
  function accounts() {
    persist();
    panel(
      "本地用户 " + account,
      dirty
        ? "本次保存失败"
        : "此设备的当前浏览器会自动保存。每个编号有独立进度。<p></p>",
    );
    for (let i = 1; i <= 3; i++)
      button(i + " 号用户", () => switchTo(i)).disabled = i == account;
    button("导出我的存档", () => {
      const a = document.createElement("a");
      a.download = "晴湖镇" + account + ".json";
      a.href = URL.createObjectURL(
        new Blob([
          JSON.stringify({
            account,
            life: save,
            social: read("social"),
            clock: read("clock"),
          }),
        ]),
      );
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    });
  }
  $("#map").onclick = map;
  $("#pack").onclick = pack;
  $("#door").onclick = () => (room ? exit() : home && visit(home));
  $("#pickup").onclick = () => collect(get(), loot, false);
  $("#trade").onclick = () => nearby && trade(nearby);
  $("#do").onclick = () => {
    if (!site || get().fall > 0) return;
    const p = get();
    takeControl();
    p.act = site[3];
    p.root.rotation.y = site === sites[1] ? Math.PI : 0;
    if (site === sites[0]) return market();
    if (p.reward !== site || Date.now() > p.next) {
      p.reward = site;
      p.next = Date.now() + 30000;
      add(p, site[4]);
      toast("获得" + site[4]);
      persist();
    }
  };
  function frame(time, near) {
    const p = get(),
      t = d(),
      r = region(p.pos.x);
    nearby = near;
    for (const q of residents) q.btn.hidden = room ? q !== p : !allowed(q, r);
    $("#release").hidden = !!room;
    $("#map").disabled = !!room;
    $("#trade").hidden = !near || dist(near, p.pos.x, p.pos.z) > 3.8;
    home = residents.find((q) => dist(p, ...homes[q.id]) < 2.35);
    site = sites.find(([, x, z]) => dist(p, x, z) < 4.5);
    loot = null;
    for (const n of nodes) {
      refreshNode(n, t);
      if (!n.g.visible) continue;
      n.g.rotation.y = time;
      const { x, z } = n.g.position;
      if (dist(p, x, z) < 3.3) loot = n;
      if (time > clock)
        for (const q of residents)
          if (
            (q !== p || !manual()) &&
            !q.follow &&
            !q.away &&
            !(q.fall > 0) &&
            !(q.busy > 0) &&
            region(q.pos.x) < level() &&
            (t.auto[q.id] || 0) < 2 &&
            dist(q, x, z) < 3.3
          ) {
            collect(q, n, true);
            break;
          }
    }
    if (time > clock) {
      clock = time + 2;
      persist();
    }
    if (
      site === sites[t.goal] &&
      residents.some((q) => q.follow && dist(q, site[1], site[2]) < 5)
    )
      earn("walk");
    for (const [id, text] of [
      [
        "door",
        room ? "出门" : home && (home === p ? "回家" : "敲门 · " + home.name),
      ],
      ["pickup", loot?.g.visible && "拾取" + loot.item],
      ["do", site?.[3]],
    ]) {
      const el = $("#" + id);
      el.hidden = !text;
      if (text) el.textContent = text;
    }
    $("#place").textContent = room
      ? room.name + "家"
      : site?.[0] || (r ? sites[13 + r][0] : $("#place").textContent);
  }
  window.addEventListener("pagehide", persist);
  return {
    frame,
    start,
    exit,
    inside: () => !!room,
    photo: () => earn("photo"),
    nodes,
  };
}
