import { account, read, write, switchTo } from "./account.js";
import { region, houses, free, height, scene, group, S, lamps, allowed } from "./world.js";
import { residents } from "./people.js";
import { reset, route } from "./life.js";
import { build, prop } from "./scenery.js";
import { sites, lookup, patches, nowTask, levelFor, dayWishes } from "./journey-data.js";
import { atlas } from "./atlas.js";
import { postroad } from "./postroad.js";
import { mementos } from "./mementos.js";
import { withinReach } from "./encounters.js";
import { artURL } from "./journal.js";
const $ = (s) => document.querySelector(s);
const dist = (p, x, z) => Math.hypot(p.pos.x - x, p.pos.z - z);
function spot(x, z, avoid = []) {
  for (let i = 0; i < 800; i++) {
    const a = x + Math.cos(i * 2.4) * Math.sqrt(i) * 0.27,
      b = z + Math.sin(i * 2.4) * Math.sqrt(i) * 0.27;
    if (free(a, b) && region(a) === region(x) && avoid.every((p) => dist(p, a, b) > 1.38))
      return [a, b];
  }
  return [x, z];
}
function button(label, fn, parent = $("article")) {
  const b = document.createElement("button");
  b.textContent = label;
  b.onclick = fn;
  parent.append(b);
  return b;
}
function line(text, cls = "", where = $("article")) {
  const el = document.createElement("div");
  el.textContent = text;
  el.className = cls;
  where.append(el);
  return el;
}
export function adventure({
  get,
  takeControl,
  watch,
  panel,
  toast,
  center,
  manual,
  clock,
  skip,
  note,
}) {
  const decorate = build(),
    save = { xp: 0, bags: {}, known: {}, ...read("life") };
  const homes = [0, 1, 2, 3, 4, 5, 6, houses.length - 2, houses.length - 1].map((i) => {
    const h = houses[i];
    return spot(h.x + 4.46 * Math.sin(h.turn), h.z + 4.46 * Math.cos(h.turn));
  });
  const dialog = $("dialog"),
    level = () => levelFor(save.xp);
  let room = null,
    nearby,
    home,
    site,
    loot,
    lastSave = 0,
    dirty = false,
    riding = false,
    noticeAt = 0,
    simTime = 0;
  const bag = (p) => (save.bags[p.id] ??= {});
  const add = (p, k, n = 1) => (bag(p)[k] = (bag(p)[k] || 0) + n);
  const inside = () => !!room;
  const canWatch = (p) => !room && allowed(p, region(get().pos.x));
  const frames = (save.frames ??= {});
  function furnish() {
    const url = artURL(frames[room.id]);
    decorate(room.id, url, () => toast("墙上的插画暂时没有载入，稍后可以再来。"));
    return url;
  }
  function frameArt() {
    const owner = room || get(),
      id = owner.id;
    return {
      name: owner.name,
      date: frames[id],
      here: !!room,
      set(date) {
        if (date) frames[id] = date;
        else delete frames[id];
        if (room) furnish();
        persist();
      },
      visit() {
        if (room) {
          dialog.close();
          center(get(), null, null, true);
        } else travel(...homes[id], owner.name + "家");
      },
    };
  }
  function persist() {
    save.player = get().id;
    save.positions = residents.map((p) => p.outside || [p.pos.x, p.pos.z]);
    dirty = !write("life", save);
    if (dirty) toast("浏览器未能保存，请导出备份。");
  }
  function daily() {
    const { day } = clock();
    let t = save.today;
    if (!t || day !== t.day) {
      const fresh = nowTask(day, get().id);
      const migrate = t && t.day == null && save.date === new Date().toLocaleDateString("sv-SE");
      save.today = migrate
        ? { ...fresh, ...t, day, spent: {}, auto: {}, earned: {}, wish: 0 }
        : fresh;
      delete save.date;
      persist();
    }
    return save.today;
  }
  function earn(k) {
    const t = daily();
    if (t[k]) return;
    const before = level();
    t[k] = true;
    save.xp += 20;
    persist();
    toast(
      level() === before ? "委托完成　+20 经验" : "达到 " + level() + " 级，海上的雾散开了！",
    );
  }
  function place(p, x, z) {
    const [a, b] = spot(
      x,
      z,
      residents.filter((q) => q !== p && !q.away),
    );
    p.pos.set(a, height(a, b) + 0.061, b);
    reset(p);
    p.fall = 0;
    p.busy = 0;
  }
  if (save.positions)
    residents.forEach((p, i) => {
      const [x, z] = save.positions[i] || [];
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
  for (const p of residents) p.level = level();
  const last = residents[save.player],
    start = last && region(last.pos.x) < level() ? last : get();

  const nodes = patches.map(([name, item, ...coords]) => {
    const g = group(scene);
    const model = prop(g, item, 0, 0, 0);
    const scale = item === "野花" ? 1.45 : item === "枫叶" ? 1.65 : 1.33;
    model.scale.setScalar(scale);
    const glint = group(g, 0, item === "野花" ? 0.67 : 0.47, 0);
    S(glint, lamps, 0, 0, 0, 0.039, 0.142, 0.031);
    S(glint, lamps, 0, 0, 0, 0.117, 0.035, 0.028);
    return { name, item, g, coords, glint, scale };
  });
  function refreshNode(n, t) {
    if (n.day !== t.day) {
      const offset = (t.day % 2) * 2;
      const [x, z] = spot(n.coords[offset], n.coords[offset + 1]);
      const y = ({ 野花: 0.21, 贝壳: 0.07, 枫叶: 0.025, 星砂: 0.05 }[n.item] ?? 0.17) * n.scale;
      n.g.position.set(x, height(x, z) + y, z);
      n.day = t.day;
    }
    n.g.visible = region(n.g.position.x) < level() && !t.spent[n.name];
  }
  function collect(p, n) {
    const t = daily();
    if (
      riding ||
      p.fall > 0 ||
      p.sceneAction ||
      !n?.g.visible ||
      t.spent[n.name] ||
      dist(p, n.g.position.x, n.g.position.z) > 3.6
    )
      return;
    if (p.trip) reset(p);
    n.g.visible = false;
    t.spent[n.name] = true;
    add(p, n.item);
    p.picked = n.item;
    p.act = "拾取";
    p.pause = 0.85;
    p.busy = 0.85;
    toast(p.name + "捡到" + n.item);
    if (++t.count >= 3) earn("pick");
    persist();
  }
  // Villagers gather from their job sites. Leave the handful of visible ground
  // items available for the player even after a long time away.
  function forage(t) {
    for (const q of residents) {
      if (
        q.away ||
        q.follow ||
        q.sceneAction ||
        q.fall > 0 ||
        q.path.length ||
        q.busy > 0 ||
        q.trip ||
        (q === get() && manual()) ||
        region(q.pos.x) >= level()
      )
        continue;
      const found = (t.auto[q.id] ??= []);
      if (found.length >= 2) continue;
      const s = sites.find(
        (s) =>
          ["松林", "苹果村", "花园街", "雪松村", "湖心栈桥", "枫糖岛", "星光岛"].includes(
            s.name,
          ) && dist(q, s.x, s.z) < 3,
      );
      if (!s || found.includes(s.name)) continue;
      add(q, s.item);
      found.push(s.name);
      q.act = "拾取";
      q.picked = s.item;
      q.pause = q.busy = 0.85;
    }
  }
  function changeTraveler(s, friend = null) {
    if (room) return toast("先出门才能切换居民。");
    panel(friend ? "换一位朋友送礼" : "选择同行的旅人", "");
    const gift = wish()[0];
    line(
      friend
        ? friend.name + "是收礼人。请选一位朋友带着" + gift + "去找" + friend.name + "。"
        : get().name + "只在自己的家乡活动。选一位能远行的朋友去" + s.name + "。",
      "muted",
    );
    for (const q of residents
      .slice(0, 6)
      .filter((q) => q !== friend)
      .sort((a, b) => (bag(b)[gift] || 0) - (bag(a)[gift] || 0))) {
      const b = button(
        q.name + (friend ? " · " + gift + " × " + (bag(q)[gift] || 0) : ""),
        () => {
          watch(q);
          if (friend) findFriend(friend);
          else travel(s.x, s.z, s.name, null, s.kept);
        },
      );
      b.className = "friend-choice";
      b.prepend(q.btn.querySelector("img").cloneNode());
    }
  }
  function travel(x, z, name, friendTarget = null, kept = null) {
    const p = get(),
      r = region(x);
    if (room || r >= level() || riding) return;
    if (!allowed(p, r)) return changeTraveler({ x, z, name, kept }, friendTarget);
    const friend = residents.find((q) => q.follow);
    dialog.close();
    takeControl();
    reset(p);
    riding = true;
    const box = $("#transit");
    $("#transit b").textContent = "邮车开往" + name;
    box.hidden = false;
    setTimeout(() => {
      if (friendTarget) {
        x = friendTarget.pos.x;
        z = friendTarget.pos.z;
        friendTarget.sceneAction?.cancel();
      }
      place(p, x, z);
      if (friend === friendTarget && friend) {
        friend.follow = true;
      } else if (friend && allowed(friend, r)) {
        const offset = region(x + 1.55) === r ? 1.55 : -1.55;
        place(friend, x + offset, z);
        friend.follow = true;
      } else if (friend) {
        reset(friend);
        toast(friend.name + "留在了家乡");
      }
      if (friendTarget && friendTarget !== p) {
        friendTarget.pause = 8;
        friendTarget.greeted = simTime + 8;
        friendTarget.waitingUntil = simTime + 8;
        friendTarget.root.rotation.y = Math.atan2(p.pos.x - x, p.pos.z - z);
        p.root.rotation.y = friendTarget.root.rotation.y + Math.PI;
      }
      center(p, friendTarget, kept);
      persist();
      $("#transit b").textContent = "已抵达" + name;
      setTimeout(() => {
        riding = false;
        box.hidden = true;
      }, 300);
    }, 420);
  }
  function walk(s) {
    const p = get();
    if (room || !allowed(p, region(s.x)) || region(s.x) >= level()) return;
    dialog.close();
    takeControl();
    reset(p);
    p.goal = { x: s.x, z: s.z };
    p.path = route(p.pos, s.x, s.z);
    p.trip = {
      ...s,
      stalled: 0,
      arrive() {
        toast("到了，前面就是" + s.name + "。");
        persist();
      },
    };
    toast("前往" + s.name + "。按方向键或推摇杆可随时改道。");
  }
  const map = (initial) =>
    atlas(
      {
        panel,
        get,
        level,
        xp: () => save.xp,
        button,
        travel,
        walk,
        addresses,
        inside,
        toast,
        target: quest.target,
        spent: (k) => daily().spent[k],
        changeTraveler,
      },
      initial,
    );
  function addresses() {
    panel("小镇门牌", "到了朋友家门前，先敲门问问主人。<p></p>");
    residents.forEach((p, i) => {
      const s = homes[i],
        need = region(s[0]) + 1;
      const b = button(p.name + "家" + (need > level() ? " · " + need + " 级" : ""), () =>
        travel(...s, p.name + "家"),
      );
      b.disabled = need > level() || !allowed(get(), need - 1);
      b.className = "friend-choice";
      b.prepend(p.btn.querySelector("img").cloneNode());
    });
    button("返回地图", () => map());
  }
  function visit(owner) {
    const p = get();
    function enter() {
      if (dist(p, ...homes[owner.id]) > 2.35) return;
      room = owner;
      $("#map").before($("#door"));
      $("#map").hidden = true;
      const framed = furnish();
      takeControl();
      for (const q of residents) {
        q.sceneAction?.cancel();
        if (q.follow) reset(q);
        if (q !== p && q !== owner) {
          q.away = true;
          continue;
        }
        q.outside = [q.pos.x, q.pos.z];
        place(q, q === p ? 600 : 601.65, q === p ? -0.35 : -1.15);
        q.root.rotation.y = q === p ? Math.PI : 0;
      }
      dialog.close();
      center(framed ? p : null, null, null, !!framed);
      persist();
      if (p !== owner) note(p.name + "来" + owner.name + "家做客。");
    }
    if (owner === p) return enter();
    panel(owner.name + "家", "门口有一盏小灯。先问问主人方便吗？<p></p>");
    button("敲门询问", () => {
      if (owner.fall > 0 || owner.busy > 0)
        return panel(owner.name + "正在忙", "等一会儿再来吧。");
      panel(owner.name + "来开门了", owner.name + "说「欢迎来我家坐坐！」<p></p>");
      button("接受邀请", enter).className = "primary";
    });
  }
  function exit() {
    if (!room) return;
    room = null;
    $("#pickup").before($("#door"));
    $("#map").hidden = false;
    decorate(null);
    for (const p of residents) {
      p.away = false;
      if (p.outside) {
        const [x, z] = p.outside;
        delete p.outside;
        place(p, x, z);
      }
    }
    center();
    persist();
  }
  const wish = () => dayWishes[daily().wish] || dayWishes[0];
  function findFriend(friend) {
    if (get() === friend) return changeTraveler(null, friend);
    travel(friend.pos.x, friend.pos.z, friend.name + "身边", friend);
  }
  function trade(q) {
    const p = get(),
      active = daily().friend === q.id;
    if (q === p) return changeTraveler(null, q);
    const [want, desc, source] = active ? wish() : dayWishes[1];
    panel(q.name + "的心愿", "");
    line(desc + "可以用一份面包和你换吗？", "revelation");
    line(p.name + "有 " + (bag(p)[want] || 0) + " 份" + want + "。", "inventory");
    const b = button("交换", () => {
      if (!bag(p)[want] || !withinReach(p, q)) return;
      add(p, want, -1);
      add(q, want);
      add(p, "面包");
      dialog.close();
      note(p.name + "给" + q.name + "送去" + want + "，换回了一份面包。");
      toast("换到了面包");
      if (active) earn("gift");
      persist();
    });
    b.className = "primary";
    b.disabled = !bag(p)[want];
    if (!bag(p)[want]) line("可以去" + source + "找，也能在湖畔集市换。", "muted");
  }
  function market(reward = "") {
    const p = get();
    panel("湖畔集市", "摊主愿意用一份物品和你交换。");
    if (reward) line(reward, "reward");
    const goods = line("", "inventory");
    const choices = line("先选一件物品。背包空的时候，可以去面包店烤面包。", "choices");
    for (const [item, n] of Object.entries(bag(p)))
      if (n)
        button(
          item + " × " + n,
          () => {
            choices.replaceChildren("用" + item + "换　");
            for (const other of new Set([
              "榛果",
              "苹果",
              "野花",
              "湖鱼",
              "松果",
              "贝壳",
              "面包",
              wish()[0],
            ]))
              if (other !== item)
                button(
                  other,
                  () => {
                    if (bag(p)[item] > 0) {
                      add(p, item, -1);
                      add(p, other);
                      persist();
                      market();
                    }
                  },
                  choices,
                );
          },
          goods,
        );
  }
  function pack() {
    const p = get(),
      t = daily(),
      friend = residents[t.friend],
      [item, , where] = wish();
    panel(
      p.name + "的背包",
      `<div class="level"><b>Lv. ${level()}</b><progress max="60" value="${save.xp % 60}"></progress><span>${save.xp} XP</span></div>`,
    );
    const goods = line("", "goods");
    for (const [k, n] of Object.entries(bag(p)))
      if (n) {
        const chip = line(k, "", goods);
        chip.append(Object.assign(document.createElement("b"), { textContent: " × " + n }));
      }
    if (!goods.childElementCount)
      goods.textContent = "还没有物品。去南草甸采花，或到栈桥钓鱼吧。";
    line("第 " + t.day + " 天的委托　·　每项 20 经验", "subhead");
    for (const [key, title, action] of [
      [
        "photo",
        "拍一张照片",
        () => {
          dialog.close();
          $("#photo").click();
        },
      ],
      ["walk", "和同行朋友到" + sites[t.goal].name, () => map(sites[t.goal])],
      ["pick", "采集三件物品　" + Math.min(3, t.count) + "/3", forageList],
      ["gift", "给" + friend.name + "一份" + item, () => findFriend(friend)],
    ]) {
      const el = button(title, action);
      el.className = "task" + (t[key] ? " complete" : "");
      el.disabled = t[key] || (!!room && key !== "photo");
    }
    const self = p === friend;
    if (!t.gift)
      line(
        self
          ? friend.name + "是收礼人，请换一位居民来送礼。"
          : where + "有" + item + "。靠近" + friend.name + "后点「交换」。",
        "muted",
      );
    if (!t.gift || !self)
      button(self ? "换人去送礼" : "寻找" + friend.name, () => findFriend(friend)).disabled =
        !!room;
    button("去集市", () => travel(0, 9, "湖畔街")).disabled = !!room;
    button("本地用户 " + account, accounts);
    line("委托和采集点在小镇午夜更新。第一次体验每个地点的活动另得 10 经验。", "muted");
  }
  function forageList() {
    panel("今日采集点", "金色小星光标出了可以采集的物品。每处每天一件。<p></p>");
    for (const n of nodes) {
      const s = lookup[n.name],
        need = region(s.x) + 1;
      const taken = daily().spent[s.name];
      const b = button(
        s.name + " · " + n.item + (taken ? "　已采" : need > level() ? "　" + need + " 级" : ""),
        () => {
          const dest = { ...s, x: n.g.position.x, z: n.g.position.z };
          travel(dest.x, dest.z, dest.name);
        },
      );
      b.disabled = taken || need > level();
    }
    button("返回背包", pack).className = "primary";
  }
  function accounts() {
    persist();
    panel(
      "本地用户 " + account,
      dirty ? "本次保存失败" : "这台设备的当前浏览器会自动保存。每个编号有独立的进度。<p></p>",
    );
    for (let i = 1; i <= 3; i++) button(i + " 号用户", () => switchTo(i)).disabled = i == account;
    button("导出我的存档", () => {
      const a = document.createElement("a");
      a.download = "晴湖镇" + account + ".json";
      a.href = URL.createObjectURL(
        new Blob(
          [JSON.stringify({ account, life: save, social: read("social"), clock: read("clock") })],
          { type: "application/json" },
        ),
      );
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    });
  }
  const memories = mementos({
    save,
    clock,
    residents,
    get,
    inside,
    travel,
    button,
    panel,
    line,
    note,
    toast,
    persist,
  });
  const quest = postroad({
    save,
    get,
    panel,
    button,
    toast,
    persist,
    level,
    openMap: map,
    pack,
    travel,
    clock,
    skip,
    note,
    inside,
  });
  $("#map").onclick = () => map();
  $("#pack").onclick = pack;
  $("#door").onclick = () => (room ? exit() : home && visit(home));
  $("#pickup").onclick = () => collect(get(), loot);
  $("#trade").onclick = () => nearby && trade(nearby);
  $("#backHome").onclick = () =>
    allowed(get(), 0) ? travel(0, 9, "湖畔街") : changeTraveler(sites[0]);
  $("#stopTrip").onclick = () => reset(get());
  $("#skipTrip").onclick = () => {
    const t = get().trip;
    if (t) travel(t.x, t.z, t.name);
  };
  $("#do").onclick = () => {
    if (!site || get().fall > 0 || riding) return;
    const p = get();
    takeControl();
    reset(p);
    p.act = site.act;
    p.root.rotation.y = site.id === 1 ? Math.PI : 0;
    const fresh = !save.known[site.name];
    const before = level();
    if (fresh) {
      save.known[site.name] = true;
      save.xp += 10;
      persist();
    }
    const reward = fresh
      ? "　初次体验 +10 经验" + (level() > before ? " · 升到 " + level() + " 级" : "")
      : "";
    if (site.id === 0) return market(reward);
    const t = daily();
    if (!t.earned[site.name]) {
      t.earned[site.name] = true;
      add(p, site.item);
      toast(p.name + "获得" + site.item + (reward || "　·　明天可以再领一份"));
      persist();
    } else toast("今天的" + site.item + "已经收下了，明天再来吧。");
  };
  function frame(time, near) {
    simTime = time;
    const p = get(),
      t = daily(),
      r = region(p.pos.x);
    nearby = near;
    for (const q of residents) {
      q.level = level();
      q.btn.hidden = room ? q !== p : !canWatch(q);
      if (q.saidGoodbye) {
        q.saidGoodbye = false;
        toast(q.name + "在路口挥了挥手，留在了家乡。");
      }
    }
    $("#release").hidden = !!room;
    $("#map").disabled = !!room;
    $("#trade").hidden = !near || !withinReach(near, p);
    $("#backHome").hidden = !!room || (r === 0 && Math.hypot(p.pos.x, p.pos.z) < 45) || !!p.trip;
    $("#trip").hidden = !p.trip;
    if (p.trip)
      $("#trip b").textContent =
        p.trip.name + "　" + Math.ceil(dist(p, p.trip.x, p.trip.z)) + " 米";
    if (p.blockedAt != null) {
      if (time > noticeAt) {
        const n = region(p.blockedAt);
        toast(
          n >= level()
            ? "前方有雾，升到 " + (n + 1) + " 级就能继续走。"
            : "这位居民只在家乡活动。换位旅人出发吧。",
        );
        noticeAt = time + 2.7;
      }
      p.blockedAt = null;
    }
    home = residents.find((q) => dist(p, ...homes[q.id]) < 2.35);
    site = sites
      .filter((s) => dist(p, s.x, s.z) < 4.5)
      .sort((a, b) => dist(p, a.x, a.z) - dist(p, b.x, b.z))[0];
    loot = null;
    for (const n of nodes) {
      refreshNode(n, t);
      if (!n.g.visible) continue;
      const { x, z } = n.g.position;
      if (dist(p, x, z) < 3.6) loot = n;
    }
    if (time > lastSave) {
      lastSave = time + 2;
      forage(t);
      persist();
    }
    if (site === sites[t.goal] && residents.some((q) => q.follow && dist(q, site.x, site.z) < 5))
      earn("walk");
    for (const [id, text] of [
      ["door", room ? "出门" : home && (home === p ? "回家" : "敲门 · " + home.name)],
      ["pickup", loot?.g.visible && "拾取" + loot.item],
      ["do", site?.act],
    ]) {
      const el = $("#" + id);
      const leaving = room && id === "door";
      el.hidden = !text || !!p.trip || (!!p.sceneAction && !leaving);
      if (id === "door") el.disabled = !!(leaving && p.sceneAction);
      if (text && el.textContent !== text)
        (id === "door" ? el.querySelector("span") : el).textContent = text;
    }
    if (room || site || r)
      $("#place").textContent = room ? room.name + "家" : site?.name || "海上栈道";
    quest.update();
    memories.update(time, t.day);
    $("#inspect").hidden ||= !!p.trip || !!p.sceneAction;
  }
  window.addEventListener("pagehide", persist);
  const deliver = (item, name) => {
    const p = residents.find((r) => r.name === name) || get();
    add(p, item);
    persist();
    toast(p.name + "收到了" + item);
  };
  return {
    frame,
    start,
    inside,
    canWatch,
    host: () => room?.id,
    findFriend,
    deliver,
    photo: () => earn("photo"),
    nodes,
    level,
    story: quest.story,
    memories,
    frameArt,
    picture: () => decorate.image,
    riding: () => riding,
  };
}
