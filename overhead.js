import { blocks, paths, snow, tau, islets, crossings, region } from "./world.js";
import { profiles, residents } from "./people.js";
const color = (n) => "#" + n.toString(16).padStart(6, "0");
function dot(c, x, y, r, fill, h = r) {
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, r, h, 0, 0, tau);
  c.fill();
}
function box(c, x, y, w, h, fill, r = 0.1) {
  c.fillStyle = fill;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}
function doll(c, p) {
  const [, shirt, hair, skin, hat] = profiles[p.id].map((v, i) => (i ? color(v) : v));
  const step = Math.sin(p.phase) * 0.13;
  const acting = !!p.sceneAction;
  const showHand = acting || (p.held?.visible && !p.away);
  if (acting) {
    c.translate(0, -0.95 * p.body.position.y);
    c.rotate(0.2 * p.head.rotation.y + 0.5 * p.body.rotation.z);
    if (["转圈", "反转"].includes(p.act)) c.scale(0.43 + 0.57 * Math.cos(p.body.rotation.y), 1);
    if (["蹲下", "指地", "探头"].includes(p.act)) c.scale(1, 0.83);
  }
  dot(c, 0, 0.82, 0.78, "#28452d50", 0.24);
  for (const s of [-1, 1]) {
    dot(c, s * 0.25, 0.7 + s * step, 0.2, "#603c30");
    const arm = p.arms[s < 0 ? 0 : 1].rotation;
    const raised = showHand
      ? Math.min(1, Math.hypot(arm.x, arm.z) * 0.54)
      : p.wave > 0 && s === 1
        ? 1
        : 0;
    dot(c, s * (0.53 + 0.28 * raised), 0.25 - 0.74 * raised, 0.17, skin);
  }
  box(c, -0.49, -0.3, 0.98, 0.98, shirt, 0.32);
  dot(c, 0, -0.45, 0.8, hair, 0.77);
  dot(c, 0, -0.37, 0.69, skin, 0.59);
  for (const s of [-1, 1]) {
    dot(c, 0.25 * s, -0.36, 0.062, "#412c28", 0.09 * Math.max(0.18, p.eyes.scale.y));
    if ([1, 3].includes(p.id)) {
      c.strokeStyle = "#54342a";
      c.lineWidth = 0.049;
      c.beginPath();
      c.arc(s * 0.255, -0.37, 0.202, 0, tau);
      c.stroke();
    }
    dot(c, 0.43 * s, -0.2, 0.095, "#f08d75", 0.055);
  }
  dot(c, 0, -0.15, 0.085, "#a34b43", 0.04);
  dot(c, 0, -0.99, 0.79, shirt, 0.5);
  box(c, -0.88, -0.93, 1.76, 0.24, hat, 0.12);
  if (![2, 3, 5].includes(p.id)) dot(c, 0, -1.5, 0.17, "#fff5cd");
  if ([0, 2, 3, 5].includes(p.id))
    for (const side of [-1, 1]) {
      const y = p.id === 3 ? -1.09 : p.id === 2 ? 0.17 : -0.14;
      dot(c, 0.697 * side, y, 0.23, hair, 0.31);
      dot(c, 0.699 * side, y + 0.18, 0.202, hat, 0.057);
    }
  if (p.held?.visible) {
    const kind = Object.entries(p.props).find(([, obj]) => obj === p.held)?.[0];
    if (fruit[kind]) item(c, kind, 0.43, 0.35);
    else {
      const fill =
        { 面包: "#d88327", 相机: "#245455", 灯笼: "#e48033", 雨伞: "#cf4b45", 湖鱼: "#65b7c7" }[
          kind
        ] || "#fff3ce";
      box(c, -0.34, 0.1, 0.68, 0.44, fill);
      dot(c, 0.05, 0.3, 0.12, kind === "相机" ? "#91d4de" : "#c16736");
    }
  }
}
export function avatar(p) {
  const el = document.createElement("canvas");
  el.width = el.height = 96;
  const c = el.getContext("2d");
  c.translate(48, 72);
  c.scale(43, 43);
  doll(c, p);
  return el.toDataURL();
}
function landscape() {
  const el = document.createElement("canvas");
  el.width = el.height = 3200;
  const c = el.getContext("2d");
  c.setTransform(10, 0, 0, 10, 1600, 1600);
  box(c, -160, -160, 320, 320, "#a9d673");
  c.beginPath();
  c.moveTo(-20, -160);
  for (let z = -160; z <= 160; z++) c.lineTo(59 + 0.42 * z - 3 * Math.sin(z * 0.24), z);
  c.lineTo(160, 160);
  c.lineTo(160, -160);
  c.fillStyle = "#e3f4fc";
  c.fill();
  for (let i = 0; i < 36000; i++) {
    const x = 155 * Math.sin(i * 24.71),
      z = 155 * Math.cos(i * 16.17);
    dot(c, x, z, 0.06 + (i % 5) * 0.025, i % 3 ? "#ffffff55" : "#417c362a", 0.08);
  }
  c.lineCap = "round";
  for (const [w, fill] of [
    [5, "#c89e63"],
    [4.6, "#f3d59d"],
  ]) {
    c.strokeStyle = fill;
    c.lineWidth = w;
    for (const [x, z, a, b] of paths) {
      c.beginPath();
      c.moveTo(x, z);
      c.lineTo(a, b);
      c.stroke();
    }
  }
  dot(c, 0, -39, 45, "#f8e5b1", 32);
  dot(c, 0, -39, 43.7, "#68daca", 30.6);
  dot(c, 0, -39, 42, "#45b7ce", 29);
  for (let i = 0; i < 150; i++) {
    const x = Math.sin(i * 4) * 38,
      z = Math.cos(i * 2.54) * 26;
    if ((x / 40) ** 2 + (z / 28) ** 2 < 1) dot(c, x, z - 39, 0.7, "#a9f1f1", 0.07);
  }
  for (let i = 0; i < 28; i++)
    box(c, -1.65, -7 - i * 0.43, 3.3, 0.41, i % 2 ? "#bd7d4b" : "#db9e63");
  for (const { x, z, w, d } of blocks) {
    if (w > 3 && d > 3) {
      const roof = ["#ce5d43", "#308482", "#df8941"][Math.floor(Math.abs(x + z)) % 3];
      box(c, x - w + 0.35, z - d + 0.45, w * 2, d * 2, "#41543550", 0.5);
      box(c, x - w, z - d, w * 2, d * 2, "#fff0c5", 0.4);
      box(c, x - w - 0.12, z - d - 0.2, w * 2 + 0.24, d * 2 - 1.35, roof, 0.44);
      box(c, x - w, z - d + 0.08, w * 2, 0.22, "#ffffff66");
      box(c, x - w, z - 0.75, w * 2, 0.2, "#672c3444");
      box(c, x - 0.57, z + d - 1.5, 1.14, 1.5, "#764631");
      for (const s of [-1, 1]) box(c, x + s * 2 - 0.48, z + d - 1.35, 0.96, 0.91, "#478487");
      box(c, x + w - 1.6, z - d + 0.5, 0.81, 1.12, "#813b2d");
    } else if (w < 0.4 && w === d) {
      const r = w * 3.6;
      dot(c, x + 0.18, z + 0.18, r, "#365a4055");
      dot(c, x, z, r, "#347451");
      dot(
        c,
        x - 0.09,
        z - 0.18,
        r * 0.84,
        snow(x, z) > 0.5 ? "#faffff" : x < -100 ? "#72a83b" : "#559936",
      );
      dot(c, x - 0.18, z - 0.29, r * 0.43, "#ffffff40");
      if (x < -100) dot(c, x + 0.24, z, 0.16, "#f44435");
    } else box(c, x - w, z - d, w * 2, d * 2, "#916344");
  }
  return el;
}
const fruit = {
  苹果: "#de392b",
  松果: "#984b22",
  榛果: "#c07f3b",
  贝壳: "#ffac8c",
  枫叶: "#d46021",
  野花: "#ffc12f",
  星砂: "#ffed9d",
};
function item(c, kind, x, y) {
  if (kind === "野花") {
    for (let i = 0; i < 5; i++)
      dot(
        c,
        x + 0.23 * Math.sin((tau * i) / 5),
        y + 0.23 * Math.cos((tau * i) / 5),
        0.14,
        "#fffade",
      );
  }
  if (kind === "贝壳") {
    for (let i = -2; i <= 2; i++)
      dot(c, x + 0.11 * i, y - 0.13 + 0.04 * i * i, 0.12, "#fff2df", 0.22);
  }
  if (kind === "苹果" || kind === "枫叶") dot(c, x + 0.14, y - 0.24, 0.17, "#486630", 0.078);
  if (kind === "星砂") {
    box(c, x - 0.31, y - 0.05, 0.62, 0.1, "#fff1b8");
    box(c, x - 0.05, y - 0.33, 0.1, 0.66, "#fff1b8");
  }
  dot(
    c,
    x,
    y,
    kind === "野花" ? 0.14 : kind === "贝壳" ? 0.17 : 0.24,
    fruit[kind] || "#dca563",
    kind === "松果" ? 0.34 : 0.2,
  );
  dot(c, x - 0.08, y - 0.09, 0.048, "#ffffffaf");
}
function archipelago(c, level) {
  box(c, 154, -200, 375, 400, "#4cb2cb");
  for (let i = 0; i < 280; i++) {
    const x = 154 + i * 1.23,
      y = 42 * Math.sin(i * 2.3);
    box(c, x, y, 1.4, 0.06, "#b8f5f8");
    box(c, x - 0.7, y + 0.3, 1, 0.05, "#a0e4ed");
  }
  for (let x = 154; x < 435; x += 0.72) {
    box(c, x, -2.12, 0.7, 4.24, "#dba667");
    if (Math.floor(x) % 4 === 0) for (const s of [-1, 1]) dot(c, x, s * 2, 0.15, "#723f20");
  }
  for (const [x, r] of islets) {
    const ground = { 260: "#eead55", 360: "#7bb6a8" }[x] || "#f8dd98";
    dot(c, x, 0, r + 1.2, "#a1ece8");
    dot(c, x, 0, r + 0.5, "#fff1ba");
    dot(c, x, 0, r, ground);
    box(c, x - r, -1.65, r * 2, 3.3, "#ffe3b9");
    if (x === 260 || x === 360) {
      for (let i = 0; i < 30; i++) {
        const u = 14 * Math.sin((tau * i) / 30),
          v = 14 * Math.cos((tau * i) / 30);
        if (Math.abs(v) < 2.85) continue;
        dot(c, x + u + 0.14, v + 0.2, 1.46, "#18475840");
        dot(c, x + u, v, 1.35, x === 260 ? "#af4c2d" : "#134b5a");
        dot(
          c,
          x + u - 0.16,
          v - 0.18,
          1.08,
          x === 260 ? (i % 2 ? "#ff9044" : "#ee6631") : "#32737b",
        );
      }
      box(c, x - 3.8, -12, 7.6, 6, "#fff0cc");
      box(c, x - 4, -12, 8, 4.55, x === 260 ? "#bf4824" : "#3662ad");
      box(c, x - 1, -7.62, 2, 1.62, "#8b4c29");
      if (x === 360) dot(c, x, -10.4, 1.82, "#6394ea");
    } else if (x === 435) {
      for (const [r, color] of [
        [2.7, "#b14b37"],
        [2.1, "#ffffed"],
        [1.6, "#cd362a"],
        [1, "#164b4d"],
        [0.73, "#ffd765"],
      ])
        dot(c, x, -5.4, r, color);
    } else if (x === 310) {
      for (let i = -3; i <= 3; i++)
        dot(c, x + i * 0.33, -3.5 + i * i * 0.063, 0.45, "#f6a37b", 0.74);
      dot(c, x, -3, 0.55, "#ffffec");
    } else for (const s of [-1, 1]) dot(c, 196.65, s * 2.23, 0.33, "#c16832");
  }
  if (level < 4) {
    const x = crossings[level - 1];
    box(c, x, -200, 500 - x, 400, "#bfdae4ce");
    for (let i = -34; i <= 34; i++) dot(c, x + 2.3 + Math.sin(i * 6), i, 2, "#e6f0f2c7");
    box(c, x - 0.16, -2.35, 0.32, 4.7, "#b54531");
    for (let i = -1; i <= 1; i++) dot(c, x, i, 0.155, "#fee485");
  }
}
function quay(c, day, hour, story) {
  box(c, 0.73, -17.43, 0.72, 0.62, "#bc3129");
  box(c, 0.84, -17.21, 0.5, 0.18, "#fff4d2");
  const sailing = day % 7 === 0 && hour >= 17.5 && hour < 22;
  if (sailing || story?.ending === "home") {
    for (let i = 0; i < 3; i++)
      for (const s of [-1, 1]) {
        dot(c, s * 1.48, -10 - 3 * i, 0.42, "#ee8037");
        dot(c, s * 1.48, -10 - 3 * i, 0.28, "#fff0a3");
      }
  }
  if (!sailing) return;
  const progress = Math.min(1, Math.max(0, (hour - 19) / 2.5));
  const x = hour < 19 ? (hour - 19) * 14 : progress * 28,
    z = -22.1 - 12 * progress ** 2;
  dot(c, x, z, 4.55, "#12504d", 1.68);
  dot(c, x, z, 4.26, "#fff1cb", 1.47);
  box(c, x - 2.63, z - 1.29, 5.26, 2.58, "#a9382a");
  box(c, x - 1.93, z - 0.93, 1.92, 1.86, "#347771");
  dot(c, x + 1.1, z, 0.42, "#503220");
}
function memory(c, m, day) {
  const { x, z, kind, color, day: made } = m;
  const dye = ["#e04332", "#2285b3", "#ffb524", "#9250a3"][color];
  dot(c, x, z + 0.2, 0.62, "#2243333b", 0.35);
  if (kind === "追雪球") {
    dot(c, x, z, 0.5, "#f5fbff");
    dot(c, x, z - 0.27, 0.42, dye);
    dot(c, x, z - 0.45, 0.34, "white");
    for (const s of [-1, 1]) dot(c, x + s * 0.14, z - 0.48, 0.05, "#442a31");
    box(c, x - 0.035, z - 0.41, day === made ? 0.29 : 0.14, 0.09, "#ed7026");
  } else if (kind === "合种花") {
    dot(c, x, z, 0.67, "#855025", 0.39);
    for (const s of [-1, 0, 1]) {
      dot(c, x + s * 0.37, z, 0.23, "#83cd4a", 0.11);
      if (day > made) item(c, "野花", x + s * 0.43, z - 0.13);
    }
    dot(c, x, z + 0.3, 0.14, dye);
  } else {
    box(c, x - 0.058, z - 1, 0.116, 1.32, "#854124");
    box(c, x - 0.08, z - 1, 0.75, 0.108, "#854124");
    box(c, x + 0.41, z - 0.96, 0.047, 0.69, "#ffedc0");
    box(c, x + 0.32, z - 0.45, 0.22, 0.58, dye);
    dot(c, x + 0.43, z - 0.61, 0.237, "#ffb525");
  }
}
// In plan view the whole room fits on screen until the player zooms in.
function cabin(c, yaw, host, picture) {
  const [, dye, , , trim] = profiles[host];
  const cloth = color(dye),
    thread = color(trim);
  c.save();
  c.translate(600, 0);
  box(c, -5.31, -4.61, 10.62, 9.64, "#0d2029a1", 0.27);
  box(c, -5.28, -4.8, 10.56, 9.6, "#683725", 0.24);
  box(c, -5.15, -4.67, 10.3, 9.34, "#ffda8c", 0.18);
  box(c, -5.07, -4.57, 10.14, 9.14, "#ab623d");
  for (let i = 0; i < 14; i++) {
    const z = -4.48 + i * 0.642;
    box(c, -4.98, z, 9.96, 0.605, i % 2 ? "#e2a46c" : "#f0b678", 0);
    for (let j = 0; j < 2; j++) {
      const x = -4.4 + ((i * 7) % 9) * 0.466 + j * 4.8;
      box(c, x, z, 0.034, 0.602, "#c4804e");
      dot(c, x - 0.099, z + 0.11, 0.033, "#a56a40");
    }
  }
  // Window, curtains and a coloured runner at the door.
  box(c, -1.42, -4.52, 2.84, 1.28, "#854530");
  for (const s of [-1, 1]) {
    box(c, -0.57 + s * 0.62, -4.43, 1.14, 0.95, "#9ce0e3");
    box(c, -1.61 * s - 0.188, -4.59, 0.376, 1.24, cloth);
    box(c, -1.61 * s - 0.205, -3.97, 0.41, 0.136, thread);
  }
  box(c, -1.56, -3.38, 3.12, 0.17, "#ffdeb1");
  box(c, -1.16, 3.47, 2.32, 1.06, cloth);
  box(c, -1.06, 3.58, 2.12, 0.105, thread);
  box(c, -1.16, 4.18, 2.32, 0.56, "#6f3b26");
  box(c, -1.05, 4.21, 2.1, 0.36, "#ba7340");
  dot(c, 0.71, 4.37, 0.094, "#ffdb71");
  // Bed with pillow and folded quilt, and the chest under the bookshelf.
  box(c, -4.42, -4.23, 2.71, 2.85, "#783923", 0.15);
  box(c, -4.3, -4.11, 2.47, 2.52, "#e3c896", 0.14);
  box(c, -3.99, -4.03, 1.85, 0.74, "#fff7da", 0.22);
  box(c, -4.3, -3.18, 2.47, 1.54, cloth, 0.14);
  box(c, -4.33, -3.17, 2.53, 0.307, thread);
  box(c, -4.23, -2.01, 2.33, 0.069, "#fff5d7");
  box(c, 1.71, -4.22, 2.72, 2.28, "#743c2a");
  for (const s of [-1, 1]) {
    box(c, 2.445 + s * 0.64, -2.56, 1.2, 0.502, "#b0653c");
    dot(c, 3.04 + s * 0.64, -2.301, 0.092, "#ffd279");
  }
  box(c, 1.61, -4.08, 2.93, 1.493, "#d79454");
  for (let i = 0; i < 6; i++)
    box(
      c,
      1.86 + 0.407 * i,
      -4.31,
      0.36,
      0.57,
      i % 3 === 1 ? "#fff2b8" : i % 2 ? thread : cloth,
      0.04,
    );
  dot(c, 3.08, -3.048, 0.597, "#fff0c9", 0.321);
  item(
    c,
    ["面包", "星砂", "野花", "枫叶", "松果", "野花", "贝壳", "苹果", "星砂"][host],
    3.08,
    -3.089,
  );
  for (const [r, fill] of [
    [2.03, cloth],
    [1.87, thread],
    [1.67, "#ffeac6"],
    [1.51, cloth],
  ])
    dot(c, 0, 0, r, fill, r * 0.783);
  for (let n = 0; n < 12; n++) {
    const a = (n * tau) / 12;
    dot(c, 1.27 * Math.cos(a), 0.96 * Math.sin(a), 0.104, thread);
  }
  if (picture) {
    c.translate(3.13, 0.26);
    c.rotate(-yaw);
    box(c, -1.77, -1.27, 3.54, 2.54, "#713525");
    box(c, -1.685, -1.193, 3.37, 2.386, "#feb453");
    box(c, -1.612, -1.124, 3.224, 2.248, "#fff6df");
    const ratio = Math.min(3.04 / picture.width, 2.02 / picture.height);
    const w = picture.width * ratio,
      h = picture.height * ratio;
    c.drawImage(picture, -w / 2, -h / 2, w, h);
  }
  c.restore();
}

export function overhead(canvas) {
  const c = canvas.getContext("2d"),
    map = landscape();
  return function draw(
    current,
    yaw,
    distance,
    hour,
    nodes = [],
    level = 1,
    day = 1,
    story,
    kept = [],
    picture,
    host,
  ) {
    const { width: w, height: h } = canvas,
      inside = host != null;
    const zoom = Math.min(1.9, Math.max(0.77, 6.85 / distance));
    const scale = inside
      ? Math.min(w / 11.79, h / 15.79) * zoom
      : Math.min(w, h) / 3.8 / distance;
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (inside) {
      const bg = c.createRadialGradient(
        w / 2,
        h * 0.46,
        0,
        w / 2,
        h * 0.46,
        Math.hypot(w, h) * 0.57,
      );
      bg.addColorStop(0, "#98653d");
      bg.addColorStop(0.56, "#24464c");
      bg.addColorStop(1, "#12202e");
      c.fillStyle = bg;
    } else c.fillStyle = "#518264";
    c.fillRect(0, 0, w, h);
    c.translate(w / 2, h * (inside ? 0.46 : 0.5));
    c.scale(scale, scale);
    c.rotate(yaw);
    if (inside) {
      const follow = Math.min(1, Math.max(0, (zoom - 1) * 1.2));
      c.translate(-600 - (current.pos.x - 600) * follow, -current.pos.z * follow);
      cabin(c, yaw, host, picture);
    } else {
      c.translate(-current.pos.x, -current.pos.z);
      if (current.pos.x < 225) {
        c.drawImage(map, -160, -160, 320, 320);
        box(c, 1.6, 8.5, 2.4, 1, "#e85947");
        quay(c, day, hour, story);
      }
      if (current.pos.x > 70) archipelago(c, level);
    }
    for (const { record, g } of kept) if (g.visible) memory(c, record, day);
    for (const { g, item: kind } of nodes)
      if (g.visible) {
        const { x, z } = g.position;
        dot(c, x, z, 0.44, "#fff28680");
        item(c, kind, x, z);
        box(c, x + 0.2, z - 0.65, 0.09, 0.36, "#fffcd2");
        box(c, x + 0.06, z - 0.52, 0.36, 0.09, "#fffcd2");
      }
    for (const p of [...residents.filter((q) => q !== current), current]) {
      if (p.away || region(p.pos.x) >= level) continue;
      c.save();
      c.translate(p.pos.x, p.pos.z);
      c.rotate(-yaw);
      if (p === current) dot(c, 0, 0.75, 1, "#fff8b5", 0.38);
      if (p.act === "躺着" || p.act === "摔倒") c.rotate(Math.PI / 2);
      doll(c, p);
      c.restore();
    }
    c.resetTransform();
    c.fillStyle =
      "rgba(16,26,82," + Math.max(0, (inside ? 0.08 : 0.56) * Math.cos((hour * tau) / 24)) + ")";
    c.fillRect(0, 0, w, h);
  };
}
