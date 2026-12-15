import {
  free,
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
const N = 617,
  size = N * N,
  grid = new Uint8Array(size),
  prev = new Int32Array(size),
  queue = new Int32Array(size);
const X = (i) => (i % N) * 0.5 - 154,
  Z = (i) => floor(i / N) * 0.5 - 154;
function index(x, z) {
  return Math.round((z + 154) * 2) * N + Math.round((x + 154) * 2);
}
function clear(x, z, a, b) {
  let n = Math.ceil(hypot(a - x, b - z) * 6);
  for (let i = 1; i <= n; i++)
    if (!free(x + ((a - x) * i) / n, z + ((b - z) * i) / n)) return false;
  return true;
}
export function prepare() {
  for (let i = 0; i < size; i++) grid[i] = +free(X(i), Z(i));
}
export function route(pos, x, z) {
  let a = pos.x,
    b = pos.z;
  if (clear(a, b, x, z)) return [[x, z]];
  let start = index(a, b),
    best = start,
    d = Infinity;
  for (let i = -2; i <= 2; i++)
    for (let j = -2; j <= 2; j++) {
      let k = index(a, b) + i + j * N,
        dist = hypot(X(k) - a, Z(k) - b);
      if (grid[k] && dist < d && clear(a, b, X(k), Z(k))) {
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
    while (j + 1 < path.length && clear(a, b, ...path[j + 1])) j++;
    result.push(path[j]);
    [a, b] = path[j];
    i = j + 1;
  }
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
  if (p.meeting && h >= 11 && h < 14) return p.meeting;
  let slot = [5, 8, 11, 14, 17, 19, 22, 24].findIndex((t) => h < t),
    spot = spots[plans[p.id][slot]];
  if (slot === 4 && [1, 4].includes(p.id))
    return p.id === 1
      ? [115, -42, "拍照", "雪松村", slot]
      : [-115, 42, "工作", "苹果村", slot];
  let task = spot[2];
  if (p.id === 0 && spot[3] === "面包店") task = "送面包";
  if (p.id === 1 && task === "散步") task = "拍照";
  if (p.id === 2 && [2, 3, 5].includes(slot)) task = "浇花";
  return [
    spot[0],
    spot[1],
    slot === 0 || slot === 7 ? "躺着" : task,
    spot[3],
    slot,
  ];
}
export function reset(p) {
  p.path = [];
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
  root.rotation.y +=
    Math.atan2(sin(angle - r), cos(angle - r)) * min(1, dt * 13);
  let dist = min(speed * dt, len),
    x = pos.x,
    z = pos.z;
  if (free(x + (dx / len) * dist, z)) pos.x += (dx / len) * dist;
  if (free(pos.x, z + (dz / len) * dist)) pos.z += (dz / len) * dist;
  return hypot(pos.x - x, pos.z - z) / dt;
}
export function tick(p, dt, t, h, controlled, input) {
  let speed = 0;
  if (p === controlled) {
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
        p.goal = null;
      } else if (
        p.goal &&
        hypot(p.goal.x - x, p.goal.z - z) > 1.5 &&
        t - p.goal.time > 0.65
      )
        p.goal = null;
    }
    if (
      p.goal?.slot !== slot &&
      (!follow || hypot(x - p.pos.x, z - p.pos.z) >= 1.85)
    ) {
      p.goal = { x, z, slot, time: t };
      p.path = route(p.pos, x, z);
    }
    if (p.path.length) {
      let [a, b] = p.path[0];
      p.act = "散步";
      speed = move(
        p,
        a - p.pos.x,
        b - p.pos.z,
        dt,
        follow ? 13 : 1.45 + p.id * 0.12,
      );
      if (hypot(a - p.pos.x, b - p.pos.z) < 0.045) p.path.shift();
      else if (speed < 0.01) p.goal = null;
    } else p.act = act;
  }
  pose(p, dt, t, speed);
}
