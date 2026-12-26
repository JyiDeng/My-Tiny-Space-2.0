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
    } else for (const s of [-1, 1]) dot(c, x, s * 2.15, 0.33, "#c16832");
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
export function overhead(canvas) {
  const c = canvas.getContext("2d"),
    map = landscape();
  return function draw(current, yaw, distance, hour, nodes = [], level = 1, day = 1, story) {
    const { width: w, height: h } = canvas;
    const scale = Math.min(w, h) / 3.8 / distance;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = "#518264";
    c.fillRect(0, 0, w, h);
    c.translate(w / 2, h / 2);
    c.scale(scale, scale);
    c.rotate(yaw);
    c.translate(-current.pos.x, -current.pos.z);
    if (current.pos.x > 500) {
      box(c, 595, -4.5, 10, 9, "#f0c197");
      dot(c, 600, 0, 2, "#ff996e", 1.5);
      box(c, 596, -4, 2, 2.5, "#68a7b5");
      box(c, 602, -4, 2, 2.5, "#905230");
      box(c, 599, 4, 2, 0.5, "#994f37");
    } else {
      if (current.pos.x < 225) {
        c.drawImage(map, -160, -160, 320, 320);
        box(c, 1.6, 8.5, 2.4, 1, "#e85947");
        quay(c, day, hour, story);
      }
      if (current.pos.x > 70) archipelago(c, level);
    }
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
    c.fillStyle = "rgba(16,26,82," + Math.max(0, 0.56 * Math.cos((hour * tau) / 24)) + ")";
    c.fillRect(0, 0, w, h);
  };
}
