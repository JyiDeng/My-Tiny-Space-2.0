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
assert(!free(95, 0));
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
console.log("All 48 routine transitions passed");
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
