import {
  group,
  scene,
  S,
  B,
  P,
  K,
  free,
  region,
  height,
  road,
  cos,
  sin,
  hypot,
} from "./world.js";
import { lookup, patches, sites } from "./journey-data.js";
import { addLandmark } from "./life.js";
import { prop } from "./scenery.js";

// Each completed activity can leave one object at each of its actual locations.
const crafts = {
  合种花: {
    label: "花圃",
    action: "看看小花",
    decoration: "花圃的蝴蝶结",
    first: "两片嫩叶刚从土里冒出来。明天再来看看，花会是什么颜色？",
    later: "花开了！最上面那朵黄花里，睡着一只小瓢虫。",
  },
  追雪球: {
    label: "雪人",
    action: "看看雪人",
    decoration: "雪人的围巾",
    first: "胡萝卜鼻子有点长。雪地上有两排小脚印，一直通到树林里。",
    later: "鼻子短了一截，脚边还剩一点胡萝卜屑。昨晚是谁来过了？",
  },
  听风铃: {
    label: "风铃",
    action: "听听风铃",
    decoration: "风铃的纸签",
    first: "两个人打的结一高一低，风从海上吹来的时候，两条丝带就碰在一起。",
    later: "有只海鸥衔来一根白羽毛，刚好卡在绳结里。铃一响，羽毛就摇头。",
  },
};
const colors = [
  ["红莓", 0xe04332],
  ["晴蓝", 0x2285b3],
  ["蜂蜜", 0xffb524],
  ["葡萄", 0x9250a3],
];
const wood = 0x8c4828,
  brass = 0xf3b34c,
  cream = 0xfff5d3,
  dark = 0x332635;
function garden(g, fresh, color) {
  S(g, 0x935130, 0, 0.005, 0, 0.7, 0.11, 0.46);
  for (let i = -2; i <= 2; i++) {
    const z = 0.355 - 0.038 * i * i;
    P(g, 0xc17841, i * 0.238, 0.15, z, 0.091, 0.36, 0.091);
    S(g, cream, i * 0.238, 0.24, z + 0.084, 0.024, 0.024, 0.019);
  }
  const plants = group(g, 0, 0.063, -0.035);
  if (fresh) {
    for (let i = -1; i <= 1; i++) {
      const shoot = group(plants, i * 0.27, 0.032, 0.045 * Math.cos(3 * i));
      P(shoot, 0x277542, 0, 0.13, 0, 0.02, 0.28, 0.02);
      for (const side of [-1, 1])
        S(
          shoot,
          side > 0 ? 0x71bb3d : 0x47a958,
          side * 0.075,
          0.22,
          0,
          0.13,
          0.069,
          0.056,
          0,
          0,
          side * 0.55,
        );
      S(shoot, 0xf1ad2e, 0, 0.33, 0, 0.059, 0.079, 0.059);
    }
  } else {
    const bloom = prop(plants, "野花", 0, 0.435, 0);
    bloom.scale.setScalar(1.94);
    // A tiny spotted ladybird on the orange flower.
    const bug = group(plants, 0.04, 0.995, 0.086);
    S(bug, 0xd62d1b, 0, 0, 0, 0.086, 0.069, 0.061);
    S(bug, dark, -0.065, 0.008, 0.013, 0.042, 0.047, 0.056);
    for (const [x, y] of [
      [0.006, 0.033],
      [0.041, -0.013],
      [-0.011, -0.022],
    ])
      S(bug, dark, x, y, 0.055, 0.013, 0.012, 0.01);
  }
  for (const side of [-1, 1]) {
    S(g, color, side * 0.086, 0.21, 0.5, 0.108, 0.069, 0.033, 0, 0, side * 0.34);
    B(g, color, side * 0.068, 0.116, 0.5, 0.065, 0.18, 0.035, 0, 0, side * 0.5);
  }
  S(g, brass, 0, 0.2, 0.52, 0.056, 0.06, 0.044);
  return (t) => {
    plants.rotation.z = 0.029 * sin(t * 1.75);
  };
}
function snowfriend(g, fresh, color) {
  S(g, 0xe6f4fe, 0, 0.37, 0, 0.44, 0.444, 0.432);
  S(g, 0xffffff, 0, 0.902, 0, 0.341, 0.345, 0.33);
  for (const s of [-1, 1]) {
    S(g, dark, s * 0.12, 0.945, 0.305, 0.031, 0.036, 0.029);
    S(g, 0xf1afa7, s * 0.212, 0.878, 0.252, 0.062, 0.034, 0.024);
    P(g, wood, s * 0.512, 0.566, 0, 0.032, 0.56, 0.032, 0, 0, -s * 0.96);
    P(g, wood, s * 0.63, 0.698, 0, 0.021, 0.21, 0.021, 0, 0, -s * 0.24);
  }
  for (const y of [0.34, 0.52]) S(g, dark, 0, y, 0.423, 0.037, 0.04, 0.039);
  const n = fresh ? 0.37 : 0.12;
  K(g, 0xff791d, 0, 0.873, 0.308 + n / 2, 0.067, n, 0.067, 1.57);
  for (let i = 0; i < 4; i++) {
    for (const side of [-1, 1])
      S(
        g,
        0xb3cada,
        -0.54 - i * 0.27 + side * 0.08,
        0.009,
        0.14 - i * 0.25,
        0.043,
        0.012,
        0.094,
        0,
        0.6,
      );
  }
  if (!fresh)
    for (let i = 0; i < 3; i++)
      S(g, 0xee7528, -0.22 + i * 0.12, 0.052, 0.55 + i * 0.054, 0.04, 0.028, 0.038);
  S(g, color, 0, 0.672, 0, 0.35, 0.099, 0.362);
  B(g, color, 0.124, 0.53, 0.408, 0.17, 0.4, 0.053, 0.28, 0, -0.16);
  for (const y of [0.381, 0.434]) B(g, cream, 0.1, y, 0.468, 0.172, 0.022, 0.02, 0.28, 0, -0.16);
  S(g, color, 0, 1.165, 0, 0.283, 0.106, 0.279);
  S(g, cream, 0.01, 1.283, 0.01, 0.082, 0.082, 0.082);
}
function chime(g, fresh, color) {
  P(g, wood, 0, 1.12, 0, 0.075, 2.24, 0.075);
  P(g, brass, 0, 1.99, 0, 0.086, 0.09, 0.086);
  B(g, wood, 0.3, 2.11, 0, 0.86, 0.085, 0.084);
  B(g, wood, 0.18, 1.923, 0, 0.055, 0.51, 0.066, 0, 0, -0.75);
  const bell = group(g, 0.552, 2.083, 0);
  P(bell, cream, 0, -0.13, 0, 0.017, 0.262, 0.017);
  S(bell, brass, 0, -0.411, 0, 0.241, 0.198, 0.222);
  P(bell, 0x206e6e, 0, -0.491, 0, 0.244, 0.061, 0.242);
  P(bell, brass, 0, -0.533, 0, 0.25, 0.042, 0.249);
  S(bell, wood, 0, -0.606, 0, 0.063, 0.066, 0.062);
  for (const side of [-1, 1])
    B(bell, 0xdd3834, side * 0.069, -0.73, 0, 0.055, 0.36, 0.032, 0, 0, side * 0.41);
  B(bell, color, 0, -0.965, 0, 0.161, 0.408, 0.034);
  B(bell, cream, 0, -0.972, 0.02, 0.085, 0.085, 0.02, 0, 0, 0.78);
  if (!fresh) {
    S(bell, cream, -0.161, -0.78, 0.041, 0.064, 0.244, 0.024, 0, 0, -0.62);
    B(bell, 0xb48c53, -0.136, -0.762, 0.067, 0.013, 0.383, 0.015, 0, 0, -0.62);
  }
  return (t) => {
    bell.rotation.z = 0.17 * sin(t * 2.03) + 0.053 * sin(t * 3.92);
    bell.rotation.x = 0.063 * cos(1.86 * t);
  };
}
const models = { 合种花: garden, 追雪球: snowfriend, 听风铃: chime };

// A single clapper impact, with the short inharmonic overtones of a small bell.
let bellAudio;
async function ring() {
  bellAudio ??= new AudioContext();
  if (bellAudio.state === "suspended") await bellAudio.resume();
  const t = bellAudio.currentTime;
  for (const [hz, gain, decay] of [
    [1367, 0.033, 1.62],
    [1375, 0.015, 1.34],
    [2763, 0.012, 0.67],
    [3671, 0.003, 0.31],
  ]) {
    const sound = bellAudio.createOscillator(),
      envelope = bellAudio.createGain();
    sound.frequency.value = hz;
    envelope.gain.setValueAtTime(0, t);
    envelope.gain.linearRampToValueAtTime(gain, t + 0.005);
    envelope.gain.exponentialRampToValueAtTime(0.00001, t + decay);
    sound.connect(envelope).connect(bellAudio.destination);
    sound.start(t);
    sound.stop(t + decay + 0.01);
  }
}

// Reserve room beside the two residents, away from access paths and harvests.
export function craftSpot(a, b, location, residents) {
  if (!Object.hasOwn(lookup, location)) return null;
  const s = lookup[location],
    r = region(s.x);
  const midX = (a.pos.x + b.pos.x) * 0.5,
    midZ = (a.pos.z + b.pos.z) * 0.5;
  let best = null,
    cost = Infinity;
  for (let i = 0; i < 210; i++) {
    const radius = 0.21 * Math.sqrt(i);
    const x = midX + cos(i * 2.4) * radius,
      z = midZ + sin(i * 2.4) * radius;
    if (!free(x, z) || region(x) !== r || x > 500 || (x > 150.5 && Math.abs(z) < 2.45)) continue;
    if (residents.some((q) => !q.away && hypot(q.pos.x - x, q.pos.z - z) < 1.19)) continue;
    if (sites.some((site) => hypot(site.x - x, site.z - z) < 1.52)) continue;
    if (
      patches.some(([, , u, v, m, n]) => hypot(u - x, v - z) < 1.18 || hypot(m - x, n - z) < 1.18)
    )
      continue;
    const y = height(x, z);
    if (
      [
        [0.58, 0],
        [-0.58, 0],
        [0, 0.58],
        [0, -0.58],
      ].some(([dx, dz]) => !free(x + dx, z + dz) || Math.abs(height(x + dx, z + dz) - y) > 0.23)
    )
      continue;
    const value = radius + Math.max(0, 2.45 - road(x, z)) * 0.98 + Math.max(0, z - midZ) * 0.27;
    if (value < cost) {
      best = { x, z };
      cost = value;
    }
  }
  return best;
}
export function mementos({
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
}) {
  const records = (save.crafts ??= {});
  const all = [];
  const $ = (s) => document.querySelector(s);
  const marker = $("#revisit");
  const currentDay = () => clock().day;
  let nearby;
  function install(record) {
    const { kind, x, z } = record;
    if (!Object.hasOwn(crafts, kind) || !Number.isFinite(x) || !Number.isFinite(z)) return;
    const g = group(scene, x, height(x, z), z);
    if (kind !== "合种花") addLandmark(x, z, kind === "追雪球" ? 0.385 : 0.086);
    all.push({ g, record });
  }
  Object.values(records).forEach(install);
  function remember(a, b, script, location) {
    const kind = script.name;
    if (!Object.hasOwn(crafts, kind) || records[location] || inside()) return;
    const pos = craftSpot(a, b, location, residents);
    if (!pos) return;
    const record = (records[location] = {
      kind,
      location,
      day: currentDay(),
      a: a.name,
      b: b.name,
      color: 0,
      ...pos,
    });
    install(record);
    persist();
  }
  function update(time, today) {
    nearby = null;
    const p = get();
    for (const m of all) {
      const { g, record } = m,
        { kind, day, color, x, z } = record;
      const fresh = today <= day;
      const distance = hypot(p.pos.x - x, p.pos.z - z);
      g.visible = distance < 82;
      if (!g.visible) continue;
      if (m.fresh !== fresh || m.color !== color) {
        g.clear();
        m.fresh = fresh;
        m.color = color;
        m.animate = models[kind](g, fresh, (colors[color] || colors[0])[1]);
      }
      m.animate?.(time);
      if (distance < 3.95) nearby = record;
    }
    marker.hidden = !nearby || !!p.sceneAction || !!p.trip || inside();
    if (!marker.hidden && marker.textContent !== crafts[nearby.kind].action)
      marker.textContent = crafts[nearby.kind].action;
  }
  function inspect(record) {
    if (!record) return;
    const { kind, a, b, day, location } = record,
      details = crafts[kind];
    panel(a + "和" + b + "的" + details.label, "");
    line("第 " + day + " 天　·　" + location, "stamp-date");
    const young = day >= currentDay();
    line(young ? details.first : details.later, "revelation");
    if (young) line("明天可以从日记里找到这里，回来给它挑个颜色。", "muted");
    else {
      line("给" + details.decoration + "挑个颜色。", "subhead");
      const swatches = line("", "swatches");
      colors.forEach(([label, hex], i) => {
        const btn = button(
          label,
          () => {
            if (record.color !== i)
              note(
                get().name +
                  "给" +
                  location +
                  "的" +
                  details.label +
                  "换上了" +
                  label +
                  "色的装饰。",
              );
            record.color = i;
            persist();
            $("dialog").close();
            toast("换好了，拍张照片吧。");
          },
          swatches,
        );
        btn.style.setProperty("--dye", "#" + hex.toString(16).padStart(6, "0"));
        btn.setAttribute("aria-pressed", String(i === record.color));
      });
    }
    button("继续逛逛", () => $("dialog").close());
  }
  marker.onclick = () => {
    if (nearby?.kind === "听风铃" && window.AudioContext)
      ring().catch(() => toast("浏览器没有播放铃声。"));
    inspect(nearby);
  };
  function returnTo(record) {
    const { x, z, location } = record;
    const offsets = [
      [1.5, 1.25],
      [-1.5, 1.25],
      [1.8, 0],
      [-1.8, 0],
      [0, 1.78],
      [0, -1.78],
    ];
    const [dx, dz] = offsets.find(
      ([u, v]) => free(x + u, z + v) && region(x + u) === region(x),
    ) || [1.5, 1.25];
    travel(x + dx, z + dz, location, null, record);
  }
  function list() {
    panel("一起留下的纪念", "到了原地，靠近它看看。过了一晚，那里会有些变化。");
    const group = line("", "mementos");
    for (const { record } of [...all].reverse()) {
      const { kind, location, a, b, day } = record;
      const item = line("", "kept", group);
      const info = line("", "", item);
      line(a + "和" + b + "的" + crafts[kind].label, "subhead", info);
      line("第 " + day + " 天　·　" + location, "muted", info);
      button("回去看看", () => returnTo(record), item).className = "primary";
    }
    button("返回日记", () => $("#diary").click());
  }
  return { all, remember, update, list };
}
