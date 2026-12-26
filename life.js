import {
  free,
  block,
  hitsBlock,
  accessible,
  abs,
  hypot,
  sin,
  cos,
  PI,
  tau,
  floor,
  min,
  max,
  clamp,
} from "./world.js";
import { residents, pose } from "./people.js";
const N = 1205,
  size = N * 617,
  grid = new Uint8Array(size),
  prev = new Int32Array(size),
  queue = new Int32Array(size);
const X = (i) => (i % N) * 0.5 - 154,
  Z = (i) => floor(i / N) * 0.5 - 154;
function index(x, z) {
  return Math.round((z + 154) * 2) * N + Math.round((x + 154) * 2);
}
function clear(x, z, a, b, pass = free) {
  if (hitsBlock(x, z, a, b)) return false;
  let n = Math.ceil(hypot(a - x, b - z) * 6);
  for (let i = 1; i <= n; i++)
    if (!pass(x + ((a - x) * i) / n, z + ((b - z) * i) / n)) return false;
  return true;
}
export function prepare() {
  for (let i = 0; i < size; i++) grid[i] = +free(X(i), Z(i));
}
// Update just the walking cells touched by a new snowman or wind chime.
export function addLandmark(x, z, radius) {
  block(x, z, radius);
  const start = index(x, z);
  const reach = Math.ceil((radius + 0.36) * 2) + 1;
  for (let a = -reach; a <= reach; a++)
    for (let b = -reach; b <= reach; b++) {
      const i = start + a + b * N;
      if (i >= 0 && i < size) grid[i] = +free(X(i), Z(i));
    }
}
export function route(pos, x, z, avoid = []) {
  const pass = (a, b) => free(a, b) && avoid.every((q) => hypot(a - q.pos.x, b - q.pos.z) > 1.24);
  const visible = (a, b, c, d) => clear(a, b, c, d, pass);
  let a = pos.x,
    b = pos.z;
  if (a > 500) return [[x, z]];
  if (visible(a, b, x, z)) return [[x, z]];
  let start = index(a, b),
    best = start,
    d = Infinity;
  for (let i = -2; i <= 2; i++)
    for (let j = -2; j <= 2; j++) {
      let k = index(a, b) + i + j * N,
        dist = hypot(X(k) - a, Z(k) - b);
      if (grid[k] && dist < d && visible(a, b, X(k), Z(k))) {
        start = k;
        d = dist;
      }
    }
  prev.fill(-1);
  queue[0] = start;
  prev[start] = start;
  let tail = 1;
  best = start;
  d = Infinity;
  for (let h = 0; h < tail; h++) {
    let k = queue[h],
      r = (X(k) - x) ** 2 + (Z(k) - z) ** 2;
    if (r < d) {
      d = r;
      best = k;
      if (d < 0.1) break;
    }
    for (let j of [k + 1, k - 1, k + N, k - N]) {
      if (!grid[j] || prev[j] !== -1 || abs(X(j) - X(k)) > 0.51) continue;
      if (avoid.length && !pass(X(j), Z(j))) continue;
      prev[j] = k;
      queue[tail++] = j;
    }
  }
  let path = [];
  for (let k = best; k !== start; k = prev[k]) path.push([X(k), Z(k)]);
  path.push([X(start), Z(start)]);
  path.reverse();
  let result = [];
  for (let i = 0; i < path.length;) {
    let j = i;
    while (j + 1 < path.length && visible(a, b, ...path[j + 1])) j++;
    result.push(path[j]);
    [a, b] = path[j];
    i = j + 1;
  }
  if (free(x, z) && visible(a, b, x, z)) result.push([x, z]);
  return result;
}
const spots = [
  [1.13, -16, "工作", "湖心栈桥"],
  [-15, 9, "散步", "面包店"],
  [0, 36, "运动", "南街"],
  [63, -31, "散步", "雪岭"],
  [-58, -26, "工作", "松林"],
  [13, 37, "躺着", "花园街"],
  [30, 9, "工作", "东街"],
  [-30, 30, "运动", "西街"],
  [0, 5, "散步", "湖畔街"],
  [0, 54, "躺着", "南草甸"],
  [-1, -8, "散步", "湖边"],
  [46, 9, "运动", "山脚"],
];
const plans = [
  [5, 1, 8, 0, 2, 1, 9, 5],
  [7, 4, 10, 3, 11, 6, 8, 7],
  [9, 2, 1, 5, 6, 8, 10, 9],
  [1, 0, 7, 4, 8, 5, 6, 1],
  [3, 11, 6, 8, 3, 4, 7, 3],
  [6, 8, 0, 1, 10, 9, 5, 6],
];
export function schedule(p, h) {
  if (p.pos.x >= 155 && p.pos.x < 500 && p.id < 6) {
    const [island, name] =
      p.pos.x < 227
        ? [202, "风铃屿"]
        : p.pos.x < 279
          ? [260, "枫糖岛"]
          : p.pos.x < 335
            ? [310, "月贝滩"]
            : p.pos.x < 379
              ? [360, "星光岛"]
              : [435, "雾灯台"];
    return [island + 3 * cos(p.id + floor(h)), 3 * sin(p.id), "散步", name, name + floor(h)];
  }
  if (p.rendezvous && p.pos.x < 155) return p.rendezvous;
  if (p.meeting && h >= 11 && h < 14) return p.meeting;
  if (p.id === 6)
    return h < 6 || h >= 22 ? [0, 3, "躺着", "湖畔街", 0] : [-1.1, -17.7, "钓鱼", "湖心栈桥", 1];
  if (p.id > 6)
    return [
      (p.id === 7 ? 260 : 360) + (h < 12 ? 3 : -3),
      0,
      h < 12 ? "工作" : "运动",
      p.id === 7 ? "枫糖岛" : "星光岛",
      +(h >= 12),
    ];
  let slot = [5, 8, 11, 14, 17, 19, 22, 24].findIndex((t) => h < t),
    spot = spots[plans[p.id][slot]];
  if (slot === 4 && [1, 4].includes(p.id))
    return p.id === 1 ? [115, -42, "拍照", "雪松村", slot] : [-115, 42, "工作", "苹果村", slot];
  let task = spot[2];
  if (p.id === 0 && spot[3] === "面包店") task = "送面包";
  if (p.id === 1 && task === "散步") task = "拍照";
  if (p.id === 2 && [2, 3, 5].includes(slot)) task = "浇花";
  return [
    spot[0] + (spot === spots[1] ? p.id * 1.35 : spot === spots[4] ? p.id * 1.32 : 0),
    spot[1] + (spot === spots[0] ? p.id * 1.3 : 0),
    slot === 0 || slot === 7 ? "躺着" : task,
    spot[3],
    slot,
  ];
}
export function reset(p) {
  p.sceneAction?.cancel();
  p.trip = null;
  p.path = [];
  p.repath = 0;
  p.goal = null;
  p.pause = 0;
  p.act = "散步";
  p.follow = false;
}
export function move(p, dx, dz, dt, speed) {
  let { pos, root } = p,
    len = hypot(dx, dz);
  if (len < 0.0001) return 0;
  let angle = Math.atan2(dx, dz),
    r = root.rotation.y;
  root.rotation.y += Math.atan2(sin(angle - r), cos(angle - r)) * min(1, dt * 13);
  let dist = min(speed * dt, len),
    x = pos.x,
    z = pos.z;
  let ux = dx / len,
    uz = dz / len;
  if (!accessible(p, x + ux * dist)) {
    p.blockedAt = x + ux * dist;
    return 0;
  }
  for (const q of residents) {
    if (p === q || q.away) continue;
    let a = x - q.pos.x,
      b = z - q.pos.z;
    if (hypot(a + ux * dist, b + uz * dist) >= 1.24 || a * ux + b * uz >= 0) continue;
    if (speed !== 12 && p.goal && (p.repath || 0) <= 0 && p.pos.x < 500) {
      p.repath = 0.7;
      p.path = route(
        p.pos,
        p.goal.x,
        p.goal.z,
        residents.filter((o) => o !== p && !o.away && hypot(o.pos.x - x, o.pos.z - z) < 6),
      );
    }
    if (speed === 12 && !(q.fall > 0) && performance.now() > (p.safeUntil || 0)) {
      p.fall = q.fall = 1.38;
      p.safeUntil = q.safeUntil = performance.now() + 2400;
      p.act = q.act = "摔倒";
      return 0;
    }
    // Slide around the neighbour in the direction of travel. A pier or wall
    // may leave room on only one side.
    const preferred = a * uz - b * ux > 0 ? 1 : -1;
    for (const side of [preferred, -preferred]) {
      const u = (-b * side) / hypot(a, b),
        v = (a * side) / hypot(a, b);
      if (
        free(x + u * dist, z + v * dist) &&
        !hitsBlock(x, z, x + u * dist, z + v * dist) &&
        accessible(p, x + u * dist) &&
        residents.every(
          (o) => p === o || o.away || hypot(x + u * dist - o.pos.x, z + v * dist) >= 1.23,
        )
      ) {
        pos.x += u * dist;
        pos.z += v * dist;
        return speed;
      }
    }
    return 0;
  }
  const open = (a, b) =>
    free(a, b) &&
    !hitsBlock(x, z, a, b) &&
    accessible(p, a) &&
    residents.every((q) => q === p || q.away || hypot(a - q.pos.x, b - q.pos.z) >= 1.23);
  if (open(x + ux * dist, z + uz * dist)) {
    pos.x += ux * dist;
    pos.z += uz * dist;
  } else if (abs(ux) > 0.0001 && open(x + ux * dist, z)) pos.x += ux * dist;
  else if (open(x, z + uz * dist)) pos.z += uz * dist;
  return hypot(pos.x - x, pos.z - z) / dt;
}
export function tick(p, dt, t, h, controlled, input) {
  let speed = 0;
  if (p.follow && controlled && !accessible(p, controlled.pos.x)) {
    reset(p);
    p.saidGoodbye = true;
  }
  p.repath = (p.repath || 0) - dt;
  if (p.fall > 0) {
    p.fall -= dt;
    p.act = "摔倒";
    pose(p, dt, t, 0);
    if (p.fall <= 0) p.act = "散步";
    return;
  }
  if (p.sceneAction && p === controlled && (input.x || input.z)) p.sceneAction.cancel();
  if (p.sceneAction) {
    const { a, b, start } = p.sceneAction;
    const q = p === a ? b : a;
    const x = q.pos.x - p.pos.x,
      z = q.pos.z - p.pos.z;
    // Stand within reaching distance before the exchange, using ordinary collisions.
    const gap = hypot(x, z);
    if (t - start < 1.65 && gap > 0.01 && Math.abs(gap - 1.85) > 0.055 && p.pos.x < 500) {
      const step = gap > 1.85 ? 1 : -1;
      speed = move(p, x * step, z * step, dt, Math.min(0.86, Math.abs(gap - 1.85) / dt));
      p.root.rotation.y = Math.atan2(x, z);
    }
    pose(p, dt, t, speed);
    return;
  }
  if (p === controlled && p.trip && (input.x || input.z)) reset(p);
  if (p === controlled && p.trip) {
    const trip = p.trip;
    const remaining = hypot(p.pos.x - trip.x, p.pos.z - trip.z);
    if (remaining < 1.05 || (!p.path.length && remaining < 2.6)) {
      reset(p);
      trip.arrive();
    } else {
      if (!p.path.length && p.repath <= 0) {
        p.path = route(p.pos, trip.x, trip.z);
        p.repath = 0.7;
      }
      if (p.path.length) {
        const [x, z] = p.path[0];
        speed = move(p, x - p.pos.x, z - p.pos.z, dt, 10.8);
        if (
          hypot(p.pos.x - x, p.pos.z - z) < 0.07 &&
          p.path[0]?.[0] === x &&
          p.path[0]?.[1] === z
        )
          p.path.shift();
      }
      trip.stalled = speed > 0.1 ? 0 : trip.stalled + dt;
      if (trip.stalled > 1.3) {
        p.path = [];
        trip.stalled = 0;
        p.repath = 0;
      }
    }
  } else if (p === controlled) {
    if (input.x || input.z) {
      p.act = "散步";
      speed = move(p, input.x, input.z, dt, input.speed);
    }
  } else if (p.pause > 0) p.pause -= dt;
  else {
    let [x, z, act, place, slot] = schedule(p, h);
    let follow = p.follow && controlled;
    if (follow) {
      x = controlled.pos.x;
      z = controlled.pos.z;
      slot = -1;
      act = "散步";
      if (hypot(x - p.pos.x, z - p.pos.z) < 1.85) {
        p.path = [];
        p.repath = 0;
        p.goal = null;
      } else if (p.goal && hypot(p.goal.x - x, p.goal.z - z) > 1.5 && t - p.goal.time > 0.65)
        p.goal = null;
    }
    if (p.goal?.slot !== slot && (!follow || hypot(x - p.pos.x, z - p.pos.z) >= 1.85)) {
      p.goal = { x, z, slot, time: t };
      p.path = route(p.pos, x, z);
    }
    if (p.path.length) {
      let [a, b] = p.path[0];
      p.act = "散步";
      speed = move(p, a - p.pos.x, b - p.pos.z, dt, follow ? 13 : 1.45 + min(6, p.id) * 0.12);
      if (hypot(a - p.pos.x, b - p.pos.z) < (p.path.length === 1 ? 0.18 : 0.045)) p.path.shift();
      else if (speed < 0.01) p.goal = null;
    } else p.act = act;
  }
  pose(p, dt, t, speed);
}
