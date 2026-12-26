import { blocks, paths, snow, tau } from "./world.js";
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
  const [, shirt, hair, skin, hat] = profiles[p.id].map((v, i) =>
    i ? color(v) : v,
  );
  const step = Math.sin(p.phase) * 0.13;
  dot(c, 0, 0.82, 0.78, "#28452d50", 0.24);
  for (const s of [-1, 1]) {
    dot(c, s * 0.25, 0.7 + s * step, 0.2, "#603c30");
    dot(c, s * 0.53, p.wave > 0 && s === 1 ? -0.35 : 0.25, 0.17, skin);
  }
  box(c, -0.49, -0.3, 0.98, 0.98, shirt, 0.32);
  dot(c, 0, -0.45, 0.8, hair, 0.77);
  dot(c, 0, -0.37, 0.69, skin, 0.59);
  for (const s of [-1, 1]) {
    dot(c, 0.25 * s, -0.36, 0.062, "#412c28", 0.09);
    dot(c, 0.43 * s, -0.2, 0.095, "#f08d75", 0.055);
  }
  dot(c, 0, -0.15, 0.085, "#a34b43", 0.04);
  dot(c, 0, -0.99, 0.79, shirt, 0.5);
  box(c, -0.88, -0.93, 1.76, 0.24, hat, 0.12);
  dot(c, 0, -1.5, 0.17, hat);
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
  for (let z = -160; z <= 160; z++)
    c.lineTo(59 + 0.42 * z - 3 * Math.sin(z * 0.24), z);
  c.lineTo(160, 160);
  c.lineTo(160, -160);
  c.fillStyle = "#e3f4fc";
  c.fill();
  for (let i = 0; i < 36000; i++) {
    const x = 155 * Math.sin(i * 24.71),
      z = 155 * Math.cos(i * 16.17);
    dot(
      c,
      x,
      z,
      0.06 + (i % 5) * 0.025,
      i % 3 ? "#ffffff55" : "#417c362a",
      0.08,
    );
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
    if ((x / 40) ** 2 + (z / 28) ** 2 < 1)
      dot(c, x, z - 39, 0.7, "#a9f1f1", 0.07);
  }
  for (let i = 0; i < 28; i++)
    box(c, -1.65, -7 - i * 0.43, 3.3, 0.41, i % 2 ? "#bd7d4b" : "#db9e63");
  for (const { x, z, w, d } of blocks) {
    if (w > 3 && d > 3) {
      const roof = ["#ce5d43", "#308482", "#df8941"][
        Math.floor(Math.abs(x + z)) % 3
      ];
      box(c, x - w + 0.35, z - d + 0.45, w * 2, d * 2, "#41543550", 0.5);
      box(c, x - w, z - d, w * 2, d * 2, "#fff0c5", 0.4);
      box(c, x - w - 0.12, z - d - 0.2, w * 2 + 0.24, d * 2 - 1.35, roof, 0.44);
      box(c, x - w, z - d + 0.08, w * 2, 0.22, "#ffffff66");
      box(c, x - w, z - 0.75, w * 2, 0.2, "#672c3444");
      box(c, x - 0.57, z + d - 1.5, 1.14, 1.5, "#764631");
      for (const s of [-1, 1])
        box(c, x + s * 2 - 0.48, z + d - 1.35, 0.96, 0.91, "#478487");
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
export function overhead(canvas) {
  const c = canvas.getContext("2d"),
    map = landscape();
  return function draw(current, yaw, distance, hour, nodes = []) {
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
    } else if (current.pos.x > 200) {
      const x = current.pos.x < 310 ? 260 : 360;
      box(c, x - 80, -80, 160, 160, "#63cfdf");
      dot(c, x, 0, 17, x === 260 ? "#f3bd6b" : "#9baded");
      box(c, x - 4, -12, 8, 6, "#be684b");
      box(c, x - 1, -6, 2, 0.4, "#7b4631");
    } else {
      c.drawImage(map, -160, -160, 320, 320);
      box(c, 1.6, 8.5, 2.4, 1, "#e85947");
    }
    for (const { g } of nodes)
      if (g.visible) {
        dot(c, g.position.x, g.position.z, 0.35, "#fffccd");
        dot(c, g.position.x, g.position.z, 0.22, "#bd6829");
      }
    for (const p of [...residents.filter((q) => q !== current), current]) {
      if (p.away) continue;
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
      "rgba(16,26,82," + Math.max(0, 0.56 * Math.cos((hour * tau) / 24)) + ")";
    c.fillRect(0, 0, w, h);
  };
}
