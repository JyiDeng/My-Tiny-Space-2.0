import assert from "node:assert/strict";
import { town } from "./town.js";
import { free, accessible } from "./world.js";
import { populate, residents } from "./people.js";
import { prepare, reset, tick, schedule } from "./life.js";
import { build } from "./scenery.js";
import { route } from "./life.js";
import { sites, patches, sailed, nowTask } from "./journey-data.js";
import { interactions, scenes } from "./encounters.js";
import { houses, height, crossings, region } from "./world.js";
import { cameraDistance, clipBox, cameraBoxes } from "./camera.js";
import { townDay, setTownClock, setMode } from "./town-clock.js";
town();
populate();
build();
prepare();
assert(!free(0, -30));
assert(!free(9, 1));
assert(free(155, 0));
assert(!accessible({ id: 0, level: 1 }, 155));
assert(accessible({ id: 0, level: 2 }, 155));
assert(!free(155, 3));
let time = 0;
for (let p of residents) {
  for (let hour of [9, 12, 15, 18, 20, 23, 2, 6]) {
    let [x, z, act, place] = schedule(p, hour);
    for (let i = 0; i < 5000; i++) {
      let before = p.pos.clone();
      tick(p, 0.05, (time += 0.05), hour, null);
      assert(free(p.pos.x, p.pos.z));
      assert(Math.hypot(before.x - p.pos.x, before.z - p.pos.z) < 0.12);
      if (!p.path.length && p.goal) break;
    }
    let d = Math.hypot(p.pos.x - x, p.pos.z - z);
    if (d > 1 || (p.act !== act && p.path.length))
      console.log(p.name, place, d, p.pos, p.path[0]);
    tick(p, 0.05, time, hour, null);
    assert(d < 1 && p.act === act, place);
  }
  reset(p);
}
console.log(residents.length * 8 + " routine transitions passed");
const [leader, guest] = residents;
leader.pos.set(0, 0.2, -15);
guest.pos.set(-10, 0.2, 9);
guest.follow = true;
for (let i = 0; i < 600; i++) {
  tick(guest, 0.05, (time += 0.05), 10, leader);
  assert(free(guest.pos.x, guest.pos.z));
}
assert(guest.pos.distanceTo(leader.pos) < 2);
reset(guest);
let waiting = guest.pos.clone();
tick(guest, 0.05, time, 16, guest, { x: 0, z: 0, speed: 3 });
assert.equal(guest.pos.distanceToSquared(waiting), 0);
reset(guest);
tick(guest, 0.05, time, 16, null);
assert(guest.path.length && guest.goal.slot === 4);
assert(guest.pos.distanceTo(waiting) < 0.12);
console.log("Companion walk, takeover and time change passed");
import { community } from "./social.js";
const start = new Date(2026, 11, 13, 7, 59).getTime();
const sim = community(["桃桃", "松子"], {}, start);
sim.advance(start);
assert(!sim.data.day);
sim.advance(start + 60000, {
  "2026-12-13": {
    a: "桃桃",
    b: "松子",
    place: "雪松村",
    text: "测试",
    delta: 4,
  },
});
assert(sim.data.event.ai);
const saved = JSON.parse(JSON.stringify(sim.data));
const restored = community(["桃桃", "松子"], saved, start + 86400000);
assert.equal(restored.advance(start + 60000), 0);
restored.advance(start + 86460000);
// A missing edition must never fabricate a story or illustration.
assert.equal(restored.data.day, "2026-12-13");
const nextEdition = {
  "2026-12-14": {
    a: "松子",
    b: "桃桃",
    text: "两人见面了。",
    delta: -3,
    place: "苹果村",
    image: "post/2026-12-14.webp",
  },
};
const before = restored.score("松子", "桃桃");
assert.equal(restored.advance(start + 86460000, nextEdition), 1);
assert.equal(restored.data.day, "2026-12-14");
assert.equal(restored.data.event.image, "post/2026-12-14.webp");
assert.equal(restored.score("松子", "桃桃"), before - 3);
assert.equal(restored.advance(start + 86460000, nextEdition), 0);
assert.equal(restored.score("松子", "桃桃"), before - 3);
assert.equal(restored.advance(start + 86460000), 0);
const returnDay = start + 4 * 86400000 + 60000;
const missed = Object.fromEntries(
  [15, 16, 17].map((n) => [
    "2026-12-" + n,
    { ...nextEdition["2026-12-14"], delta: 4, text: "测试画报 " + n },
  ]),
);
const away = community(["桃桃", "松子"], structuredClone(restored.data), returnDay);
// Load the built-in issue and the web feed separately, just as the browser does.
away.advance(returnDay, nextEdition);
assert.equal(away.advance(returnDay, missed), 3);
assert.equal(away.advance(returnDay, missed), 0);
assert.equal(away.score("松子", "桃桃"), before - 3 + 12);
const fresh = community(["桃桃", "松子"], {}, returnDay);
assert.equal(fresh.advance(returnDay, { ...nextEdition, ...missed }), 1);
assert.equal(fresh.score("松子", "桃桃"), 4);
assert.equal(Object.keys(fresh.data.history).length, 4);
console.log("Daily event, reload and offline catch-up passed");
assert.equal(
  community(["桃桃", "松子"], { last: Math.floor(start / 1800000) }, start).advance(start),
  0,
);
for (const x of [-115, 115])
  for (const offset of [-1, 0, 1]) assert(free(x + offset, x < 0 ? 42 : -42));
import { townTime, loadClock } from "./town-clock.js";
const base = loadClock(null, start);
base.hour = 23.5;
assert.equal(townTime(loadClock(JSON.stringify(base), start + 120000), start + 120000), 1.5);
assert.equal(townTime({ ...base, rate: 8 }, start + 60000), 7.5);
assert.equal(townTime({ ...base, rate: 0 }, start + 86400000), 23.5);
assert.equal(Math.floor(townTime({ ...base, real: true }, start) * 60), 479);
console.log("Clock reload, midnight, fast, paused and local time passed");
leader.pos.set(0, 0, 38);
guest.pos.set(0, 0, 36.55);
tick(leader, 0.05, time, 10, leader, { x: 0, z: -1, speed: 12 });
assert(leader.fall > 0 && guest.fall > 0);
assert(leader.pos.distanceTo(guest.pos) >= 1.23);
assert.equal(restored.data.history["2026-12-13"].text, "测试");
console.log("Sprint collision and journal retention passed");

// One clock governs the day counter, errands and the sailings.
assert.equal(townDay(base, start + 120000), 2);
const paused = setTownClock(base, start + 120000, 23.99, 0);
assert.equal(townDay(paused, start + dayms(8)), 2);
function dayms(n) {
  return n * 86400000;
}
const fast = setTownClock(paused, start, 23, 8);
assert.equal(townDay(fast, start + 24 * 60000), 10);
const local = setMode(paused, start + 120000, true);
const rejoin = setMode(local, start + dayms(1) + 120000, false);
assert.equal(townDay(rejoin, start + dayms(1) + 120000), 3);
assert.equal(townTime(rejoin, start + dayms(1) + 120000), 23.99);
assert.equal(sailed(7, 18.99), 0);
assert.equal(sailed(7, 19), 1);
assert.equal(sailed(21, 0), 2);
const legacy = loadClock(
  JSON.stringify({ real: false, at: start, hour: 23.9, rate: 1 }),
  start + 60000,
);
assert.equal(townDay(legacy, start + 60000), 1);
for (let p = 0; p < 6; p++)
  for (let i = 0; i < 30; i++) assert.notEqual(nowTask(i + 1, p).friend, p);
assert.equal(new Set(patches.map(([name]) => name)).size, patches.length);
for (const [name, k, x, z, x2, z2] of patches) {
  assert(!["鱼竿", "钓鱼", "种花"].includes(k));
  assert(free(x, z) && free(x2, z2), name + " patch");
}
console.log("Game days, old clocks, wishes and single habitat harvests passed");

for (const p of residents) {
  reset(p);
  p.fall = p.busy = 0;
  p.away = p !== leader;
}
const input = { x: 0, z: 0, speed: 12 };
for (const [i, x] of crossings.entries()) {
  leader.pos.set(x - 0.28, 0.06, 0);
  leader.level = i + 1;
  tick(leader, 0.075, (time += 0.075), 10, leader, { ...input, x: 1 });
  assert(leader.pos.x < x && leader.blockedAt >= x);
  leader.level++;
  tick(leader, 0.075, (time += 0.075), 10, leader, { ...input, x: 1 });
  assert(leader.pos.x > x);
  tick(leader, 0.075, (time += 0.075), 10, leader, { ...input, x: -1 });
  assert(leader.pos.x < x);
}
leader.pos.set(0, height(0, 9) + 0.06, 9);
const walkTo = (site) => {
  const { x, z, name } = site;
  reset(leader);
  leader.goal = { x, z };
  leader.path = route(leader.pos, x, z);
  let reached = false;
  leader.trip = {
    x,
    z,
    name,
    stalled: 0,
    arrive() {
      reached = true;
    },
  };
  for (let i = 0; i < 2400 && !reached; i++) {
    const pos = leader.pos.clone();
    tick(leader, 0.05, (time += 0.05), 12, leader, input);
    assert(free(leader.pos.x, leader.pos.z));
    assert(Math.hypot(pos.x - leader.pos.x, pos.z - leader.pos.z) < 0.55);
  }
  assert(
    reached && Math.hypot(x - leader.pos.x, z - leader.pos.z) < 1.1,
    name + " from " + leader.pos.x + "," + leader.pos.z,
  );
};
for (const site of [...sites, sites[0]]) walkTo(site);
assert.equal(region(leader.pos.x), 0);
console.log("Walked all 20 destinations and crossed the 3 gates in both directions");

const localFriend = residents[6];
localFriend.away = false;
localFriend.pos.set(154, 0, 0);
localFriend.follow = true;
leader.pos.set(155.2, 0, 0);
tick(localFriend, 0.05, (time += 0.05), 10, leader);
assert(!localFriend.follow && localFriend.saidGoodbye);
assert.equal(region(localFriend.pos.x), 0);
localFriend.away = true;

guest.away = false;
leader.pos.set(0, 0.06, 3);
guest.pos.set(1.6, 0.06, 3);
let log = [];
const bus = interactions({
  people: [leader, guest],
  record: (a, b, script) => log.push(script.id),
  score: () => 0,
  place: () => "湖畔街",
  focus: () => leader,
  day: () => 1,
  hour: () => 10,
  toast: () => {},
});
assert(!bus.begin(leader, leader, scenes[0], true));
assert(bus.begin(leader, guest, scenes[0], true));
bus.update(2.26, leader, false);
assert.equal(leader.act, scenes[0].beats[1][0]);
assert.equal(log.length, 0);
tick(leader, 0.05, 2.3, 10, leader, { ...input, x: -1 });
assert(!guest.sceneAction);
bus.update(10, leader, false);
assert.equal(log.length, 0);
for (const script of scenes) {
  const t = 10 + script.id * 8;
  bus.update(t, leader, false);
  assert(bus.begin(leader, guest, script, true));
  for (let i = 0; i < script.beats.length; i++) {
    const now = t + i * 2.25 + 0.1;
    bus.update(now, leader, false);
    tick(leader, 0.05, now, 10, leader, input);
    tick(guest, 0.05, now, 10, leader);
    assert.equal(leader.act, script.beats[i][0]);
    assert.equal(guest.act, script.beats[i][1]);
    assert.equal(log.length, script.id);
    for (const p of [leader, guest]) {
      assert(Number.isFinite(p.body.rotation.x));
      assert(Number.isFinite(p.head.rotation.y));
    }
  }
  bus.update(t + 6.8, leader, false);
  assert.equal(log.at(-1), script.id);
  assert.equal(bus.playing.size, 0);
}
assert.equal(log.length, scenes.length);
console.log(
  "All " +
    scenes.length +
    " acted encounters wrote once after completion. Walking cancelled a scene.",
);

const boxes = cameraBoxes();
for (const h of houses)
  for (const axis of ["x", "z"])
    for (const side of [-1, 1]) {
      const focus = { x: h.x, y: (h.base || 0) + 1.5, z: h.z };
      const extent = axis === "x" ? h.w : h.d;
      focus[axis] += side * (extent + 2.3);
      const dir = { x: 0, z: 0, y: 0 };
      dir[axis] = -side;
      const d = cameraDistance(focus, dir, 13, false, boxes);
      assert(d < 1.8 && d >= 0);
      assert(Math.abs(focus[axis] + dir[axis] * d - h[axis]) > extent + 0.5);
    }
assert.equal(clipBox({ x: 0, y: 2, z: 0 }, { x: 0, y: 0, z: 1 }, 13, [1, 4, 0, 3, 2, 3]), 13);
assert.equal(clipBox({ x: 2, y: 2, z: 2.4 }, { x: 0, y: 0, z: 1 }, 13, [1, 4, 0, 3, 2, 3]), 0);
assert(cameraDistance({ x: 600, y: 1.45, z: 0 }, { x: 0, y: 0, z: 1 }, 13, true, boxes) < 4.1);
console.log(
  "Camera stayed outside all four walls of " +
    houses.length +
    " houses and inside the visit room",
);

import { craftSpot } from "./mementos.js";
import { addLandmark } from "./life.js";
import { duetView } from "./camera.js";
import { V } from "./world.js";
for (const name of ["花园街", "松林", "南草甸", "雪松村", "雪岭", "东渡口", "风铃屿", "雾灯台"]) {
  const s = sites.find((site) => site.name === name);
  const a = { pos: new V(s.x, 0.1, s.z) },
    b = { pos: new V(s.x + 1.85, 0.1, s.z) };
  const m = craftSpot(a, b, name, [a, b]);
  assert(m && free(m.x, m.z), name);
  assert(Math.hypot(m.x - s.x, m.z - s.z) > 1.5);
  if (name === "风铃屿" || name === "雪松村") {
    addLandmark(m.x, m.z, name === "风铃屿" ? 0.086 : 0.385);
    assert(!free(m.x, m.z));
    const start = { x: m.x - 1.7, z: m.z };
    const detour = route(start, m.x + 1.7, m.z);
    assert(detour.length > 1);
    let { x, z } = start;
    for (const [u, v] of detour) {
      for (let i = 1; i <= 20; i++)
        assert(free(x + ((u - x) * i) / 20, z + ((v - z) * i) / 20), name + " detour");
      x = u;
      z = v;
    }
    assert(Math.hypot(x - (m.x + 1.7), z - m.z) < 0.1);
  }
}
const pairAtGate = { a: { pos: new V(196.65, 0.061, 0) }, b: { pos: new V(198.5, 0.061, 0) } };
const midpoint = new V(197.575, 1.48, 0);
const viewScore = (angle) =>
  duetView(midpoint, new V(Math.sin(angle), 0, Math.cos(angle)), 6, false, boxes, pairAtGate);
assert(viewScore(0.57) > viewScore(0));
console.log(
  "All eight outdoor keepsake locations, new obstacles and both faces in a camera shot passed",
);
