import assert from "node:assert/strict";
import { town } from "./town.js";
import { free } from "./world.js";
import { populate, residents } from "./people.js";
import { prepare, reset, tick, schedule } from "./life.js";
town();
populate();
prepare();
assert(!free(0, -30));
assert(!free(9, 1));
assert(!free(155, 0));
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
assert.equal(restored.data.day, "2026-12-14");
assert.equal(restored.advance(start + 86460000), 0);
console.log("Daily event, reload and offline catch-up passed");
assert.equal(
  community(
    ["桃桃", "松子"],
    { last: Math.floor(start / 1800000) },
    start,
  ).advance(start),
  0,
);
for (const x of [-115, 115])
  for (const offset of [-1, 0, 1]) assert(free(x + offset, x < 0 ? 42 : -42));
import { townTime, loadClock } from "./town-clock.js";
const base = loadClock(null, start);
base.hour = 23.5;
assert.equal(
  townTime(loadClock(JSON.stringify(base), start + 120000), start + 120000),
  1.5,
);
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
