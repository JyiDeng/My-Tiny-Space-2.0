import { adventure } from "./adventure.js";
import { keyFor } from "./account.js";

import { townTime, loadClock } from "./town-clock.js";
import { avatar, overhead } from "./overhead.js";
import { install } from "./social.js";
import { animateLake } from "./details.js";
import * as T from "three";
import {
  Eye,
  createElement,
  Camera,
  Map as MapIcon,
  Sun,
  Moon,
  HelpCircle,
  X,
  Music,
  VolumeX,
  Footprints,
  Sprout,
  PersonStanding,
} from "lucide";
import {
  scene,
  V,
  houses,
  height,
  abs,
  hypot,
  PI,
  sin,
  cos,
  min,
  max,
  clamp,
  floor,
  snow,
} from "./world.js";
import { lighting } from "./sky.js";
import { nightlights, town } from "./town.js";
import { pose, populate, residents } from "./people.js";
import { tick, prepare, reset, schedule } from "./life.js";
const $ = (s) => document.querySelector(s),
  camera = new T.PerspectiveCamera(51, 1, 0.045, 520);
let canvas = $("#world");
function makeRenderer(target, alpha = false) {
  try {
    const context =
      target.getContext("webgl2", { antialias: true, alpha }) ||
      target.getContext("webgl2", { alpha });
    if (context) return new T.WebGLRenderer({ canvas: target, context, alpha });
  } catch (e) {
    console.warn(e);
  }
  return null;
}
const renderer = makeRenderer(canvas);
if (renderer) {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
} else if (!canvas.getContext("2d")) {
  const replacement = canvas.cloneNode();
  canvas.replaceWith(replacement);
  canvas = replacement;
}
function icon(s, i, label = "") {
  let b = $(s);
  b.replaceChildren(createElement(i), label);
  if (b.title) b.setAttribute("aria-label", b.title);
}
icon("#photo", Camera);
icon("#map", MapIcon);
icon("#sound", VolumeX);
icon("#help", HelpCircle);
icon("#action", PersonStanding);
icon("#close", X);
town();
populate();

const clockKey = keyFor("clock");
let savedClock;
try {
  savedClock = localStorage.getItem(clockKey);
} catch {}
let timing = loadClock(savedClock, Date.now());
function saveClock() {
  try {
    localStorage.setItem(clockKey, JSON.stringify(timing));
  } catch {
    toast("浏览器无法保存时钟设置");
  }
}
window.addEventListener("storage", (e) => {
  if (e.key === clockKey && e.newValue) {
    timing = loadClock(e.newValue, Date.now());
    if ($("#now")) showClock();
  }
});
let current = residents[0],
  manual = false,
  hour = townTime(timing, Date.now()),
  yaw = 0,
  pitch = 0.115,
  distance = 6.85,
  focus = new V(0, 1.62, 4),
  time = 0,
  previous = 0,
  daytime = null,
  near,
  toastTimer;
function toast(s) {
  $("#toast").textContent = s;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("#toast").textContent = ""), 2400);
}
const draw = renderer ? null : overhead(canvas);
const portraits =
  renderer && makeRenderer(document.createElement("canvas"), true);
function portrait(p) {
  if (!portraits) return avatar(p);
  const r = portraits,
    cam = new T.PerspectiveCamera(32, 1, 0.05, 6),
    set = new T.Scene();
  r.setSize(128, 128);
  cam.position.set(0.26, 1.56, 2.12);
  cam.lookAt(0, 1.5, 0);
  let copy = p.root.clone();
  copy.position.set(0, 0, 0);
  let light = new T.DirectionalLight(0xfff2df, 2.2);
  light.position.set(2, 4, 4);
  set.add(copy, light, new T.HemisphereLight(0xffffff, 0xffd7c4, 2));
  r.render(set, cam);
  let src = r.domElement.toDataURL();
  return src;
}
for (let p of residents) {
  let b = document.createElement("button");
  b.style.background = [
    "#ffcf9a",
    "#a9e4ee",
    "#ffe994",
    "#dec3fd",
    "#c1e9ae",
    "#ffc7d3",
    "#b8f4ef",
    "#ffc6af",
    "#bdc6ff",
  ][p.id];
  b.title = p.name + " · " + p.job + " (" + (p.id + 1) + ")";
  b.innerHTML = '<img alt="' + p.name + '" src="' + portrait(p) + '">';
  b.onclick = () => watch(p);
  $("#roster").appendChild(b);
  p.btn = b;
}
let first = false;
icon("#view", Eye);
$("#view").hidden = !renderer;
$("#view").onclick = () => {
  first = !first;
  $("#view").classList.toggle("primary", first);
  pitch = first ? 0 : 0.16;
  toast(first ? "第一人称 · 拖动转头" : "第三人称");
};
function setManual(control) {
  manual = control;
  icon("#release", manual ? Sprout : Footprints, manual ? "自由生活" : "走路");
  $("#action").hidden = !manual;
}
function watch(p) {
  if (game.inside()) return;
  clearMovement();
  if (manual) {
    reset(current);
    for (const q of residents) if (q.follow) reset(q);
  }
  // Switching the camera must leave the resident's route and activity intact.
  current = p;
  near = null;
  residents.forEach((q) => q.btn.classList.toggle("selected", q === p));
  setManual(false);
  toast(p.name + "会按自己的日程活动");
}
function takeControl() {
  if (manual) return;
  reset(current);
  setManual(true);
  toast("现在由你控制" + current.name);
}
if (!savedClock) saveClock();
$("#toast").textContent = "";
$("#release").onclick = () => (manual ? watch(current) : takeControl());
function interact(follow) {
  if (
    (follow && game.inside()) ||
    !near ||
    (!follow && near.pos.distanceTo(current.pos) > 3.8)
  )
    return;
  if (follow) {
    let on = !near.follow;
    reset(near);
    near.follow = on;
    toast(near.name + (on ? "加入了散步" : "回去忙了"));
  } else {
    chat(current, near, true);
    near.pause = 2.8;
    near.act = "散步";
    near.wave = current.wave = 2.4;
    near.root.rotation.y = Math.atan2(
      current.pos.x - near.pos.x,
      current.pos.z - near.pos.z,
    );
    current.root.rotation.y = near.root.rotation.y + PI;
    current.act = "散步";
    toast(
      near.name +
        "说「" +
        [
          "一起去湖边吧！",
          "今天的光线真好。",
          "花园街的花开了！",
          "我想画下这座山。",
          "去雪岭走走吗？",
          "我在写晴湖镇的故事。",
          "今天钓到了银色的小鱼！",
          "来尝尝新熬的枫糖吧。",
          "晚上一起看星星吧！",
        ][near.id] +
        "」",
    );
  }
}
$("#hello").onclick = () => interact(false);
$("#follow").onclick = () => interact(true);
const dialog = $("dialog"),
  article = $("article"),
  keys = new Set(),
  stick = $("#stick");
let joy = { x: 0, y: 0 },
  stickPointer = null;
function resetStick() {
  stickPointer = null;
  joy = { x: 0, y: 0 };
  $("#stick i").style.transform = "";
}
function clearMovement() {
  keys.clear();
  if (stickPointer !== null && stick.hasPointerCapture(stickPointer))
    stick.releasePointerCapture(stickPointer);
  resetStick();
}
function panel(title, html) {
  clearMovement();
  dialog.scrollTop = 0;
  article.innerHTML = "<h2>" + title + "</h2>" + html;
  dialog.showModal();
}
const game = adventure({
  get: () => current,
  takeControl,
  panel,
  toast,
  center: () => {
    yaw = 0;
    pitch = 0.15;
  },
  manual: () => manual,
});
prepare();
watch(game.start);
const chat = install(residents, panel, toast, portraits);
$("#close").onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close();
};
$("#help").onclick = () =>
  panel(
    renderer ? "晴湖镇 · 玩法" : "晴湖镇 · 俯视模式",
    (renderer
      ? ""
      : "浏览器未能启动 WebGL 2，游戏已切换到俯视模式。要恢复 3D，请在 Chrome 设置的系统页面开启图形加速，重新启动浏览器。<p></p>") +
      "点头像或按数字键 1 到 9，镜头会跟着你选的居民。居民会继续按自己的日程活动。" +
      "<p>想自己带他走时，点右下角的「走路」，也可以直接按 WASD、方向键或推摇杆。点「自由生活」让他自己走。空格键可以在两种模式之间切换。</p>" +
      "<p>按住 Shift 移动或把摇杆推到边缘可以疾跑。拖动画面转向，用滚轮或双指缩放。点小人图标选择活动，靠近邻居就能打招呼或结伴。</p>" +
      "<p>点左上角调整时间。点相机或按 P 下载照片。按 M 打开地图，按 V 切换视角。点背包查看任务和账号，点日历看往日大事。地图里点地名可前往，找家门可以拜访朋友。按 H 隐藏或恢复界面。</p>",
  );
$("#action").onclick = () => {
  panel(current.name + " · " + current.job, "<div>这会儿想做什么？</div>");
  for (let s of ["躺着", "运动", "工作", "招手", "站立"]) {
    let b = document.createElement("button");
    b.textContent = s;
    b.onclick = () => {
      current.act = s === "招手" || s === "站立" ? "散步" : s;
      current.wave = s === "招手" ? 2 : 0;
      dialog.close();
    };
    article.append(b);
  }
};
function clock(h) {
  let n = floor(h * 60);
  return [floor(n / 60), n % 60]
    .map((x) => String(x).padStart(2, "0"))
    .join(":");
}
function showClock() {
  hour = townTime(timing, Date.now());
  panel(
    "晴湖镇时间",
    `
 <div id="modes"><button id="real">现实时间</button><button id="custom">自定义时间</button></div>
 <b id="now">${clock(hour)}</b>
 ${
   timing.real
     ? "<p>小镇跟随这台设备的本地时间。切回自定义时间后，原来的时钟会按之前的流速继续计时。</p>"
     : `<input aria-label="小时" type="range" min="0" max="1439" value="${floor(hour * 60)}">
 <div id="rates">流速　</div><p>正常流速下，现实中的 24 分钟等于镇上的一天。离开后时间照常流逝，暂停时保持不变。</p>`
 }`,
  );
  for (const real of [true, false]) {
    const btn = $(real ? "#real" : "#custom");
    btn.classList.toggle("primary", timing.real === real);
    btn.setAttribute("aria-pressed", String(timing.real === real));
    btn.onclick = () => {
      timing.real = real;
      saveClock();
      showClock();
    };
  }
  if (timing.real) return;
  function setClock(h, rate) {
    timing = { hour: h, at: Date.now(), real: false, rate };
    hour = h;
    $("#now").textContent = clock(h);
    saveClock();
  }
  $("input").oninput = (e) => setClock(+e.target.value / 60, timing.rate);
  for (const [v, label] of [
    [0, "暂停"],
    [1, "正常"],
    [8, "8 倍"],
  ]) {
    const b = document.createElement("button");
    b.textContent = label;
    b.classList.toggle("primary", timing.rate === v);
    b.onclick = () => {
      setClock(townTime(timing, Date.now()), v);
      dialog.close();
    };
    $("#rates").append(b);
  }
}
$("#clock").onclick = showClock;
let audio, music;
$("#sound").onclick = () => {
  if (music) {
    clearInterval(music);
    music = null;
    audio.suspend();
    icon("#sound", VolumeX);
    return;
  }
  audio ??= new AudioContext();
  audio.resume();
  icon("#sound", Music);
  let i = 0;
  function note() {
    let n = [
        0, 7, 12, 16, 19, 16, 12, 7, -3, 4, 9, 12, 16, 12, 9, 4, -5, 2, 7, 11,
        14, 11, 7, 2, -7, 0, 5, 9, 12, 9, 5, 0,
      ][i++ % 32],
      o = audio.createOscillator(),
      g = audio.createGain(),
      t = audio.currentTime;
    o.frequency.value = 220 * 2 ** (n / 12);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.052, t + 0.042);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2);
    o.connect(g).connect(audio.destination);
    o.start();
    o.stop(t + 2);
  }
  note();
  music = setInterval(note, 392);
};
const touches = new Map();
function span() {
  let [a, b] = touches.values();
  return hypot(a.x - b.x, a.y - b.y);
}
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
};
canvas.onpointermove = (e) => {
  let last = touches.get(e.pointerId);
  if (!last) return;
  let x = e.clientX,
    y = e.clientY,
    old = touches.size === 2 ? span() : 0;
  touches.set(e.pointerId, { x, y });
  if (old) distance = clamp((distance * old) / max(1, span()), 2.8, 13);
  else {
    yaw -= (x - last.x) * 0.005;
    pitch = clamp(pitch + (y - last.y) * 0.005, first ? -1.4 : -0.85, 1.43);
  }
};
canvas.onlostpointercapture = (e) => touches.delete(e.pointerId);
canvas.onwheel = (e) =>
  (distance = clamp(distance + e.deltaY * 0.006, 2.8, 13));
stick.onpointerdown = (e) => {
  if (stickPointer !== null) return;
  stickPointer = e.pointerId;
  stick.setPointerCapture(e.pointerId);
  stick.onpointermove(e);
};
stick.onpointermove = (e) => {
  if (stickPointer !== e.pointerId) return;
  let r = stick.getBoundingClientRect(),
    x = e.clientX - r.left - r.width / 2,
    y = e.clientY - r.top - r.height / 2,
    offset = hypot(x, y),
    d = max(30, offset);
  joy = offset < 5 ? { x: 0, y: 0 } : { x: x / d, y: y / d };
  if (joy.x || joy.y) takeControl();
  $("#stick i").style.transform =
    "translate(" + joy.x * 30 + "px," + joy.y * 30 + "px)";
};
stick.onlostpointercapture = (e) => {
  if (stickPointer === e.pointerId) resetStick();
};
$("#photo").onclick = () => {
  try {
    // Redraw immediately because WebGL discards the buffer after presentation.
    if (renderer) renderer.render(scene, camera);
    else draw(current, yaw, distance, hour, game.nodes);
    const image = canvas.toDataURL("image/png");
    if (image === "data:,") throw new Error("Empty canvas");
    const link = document.createElement("a");
    const now = new Date();
    const stamp = [
      now.getFullYear(),
      now.getMonth() + 1,
      now.getDate(),
      now.getHours(),
      now.getMinutes(),
      now.getSeconds(),
    ]
      .map((n) => String(n).padStart(2, "0"))
      .join("-");
    link.download = "晴湖镇_" + $("#place").textContent + "_" + stamp + ".png";
    link.href = image;
    document.body.append(link);
    link.click();
    link.remove();
    game.photo();
    toast("已拍照，请在浏览器下载记录中查看");
  } catch {
    toast("照片生成失败，请刷新后重试");
  }
};
window.onkeydown = (e) => {
  if (dialog.open || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === "Space") e.preventDefault();
  if (e.repeat) return;
  keys.add(e.code);
  if (/^Key[WASD]$/.test(e.code) || e.code.startsWith("Arrow")) takeControl();
  if (e.code === "KeyV" && renderer) $("#view").click();
  if (/^[1-9]$/.test(e.key) && !residents[+e.key - 1].btn.hidden)
    watch(residents[+e.key - 1]);
  if (e.code === "Space") $("#release").click();
  if (e.code === "KeyP") $("#photo").click();
  if (e.code === "KeyM") $("#map").click();
  if (e.code === "KeyH") document.body.classList.toggle("clean");
  if (e.code === "KeyE") interact(false);
};
window.onkeyup = (e) => keys.delete(e.code);
window.onblur = clearMovement;
window.onresize = () => {
  camera.aspect = innerWidth / innerHeight;
  camera.fov = camera.aspect < 0.85 ? 66 : 56;
  camera.updateProjectionMatrix();
  const ratio = min(
    devicePixelRatio,
    1.65,
    Math.sqrt(3300000 / (innerWidth * innerHeight)),
  );
  if (!renderer) {
    canvas.width = innerWidth * ratio;
    canvas.height = innerHeight * ratio;
    return;
  }
  renderer.setPixelRatio(ratio);
  renderer.setSize(innerWidth, innerHeight);
};
window.onresize();
function updateUI() {
  let { x, z } = current.pos,
    day = hour > 6 && hour < 18;
  if (day !== daytime) {
    daytime = day;
    icon("#sun", day ? Sun : Moon);
    $("#sun").classList.toggle("night", !day);
  }
  $("#hour").textContent = clock(hour);
  $("#place").textContent =
    hypot(x + 115, z - 42) < 25
      ? "苹果村"
      : hypot(x - 115, z + 42) < 25
        ? "雪松村"
        : snow(x, z) > 0.5
          ? "雪岭"
          : z < -8 && abs(x) < 2 && z > -20
            ? "湖心栈桥"
            : x < -44
              ? "松林"
              : z > 48
                ? "南草甸"
                : z > 32
                  ? "花园街"
                  : z < -5
                    ? "晴湖岸"
                    : x > 20
                      ? "东街"
                      : x < -20
                        ? "西街"
                        : "湖畔街";
  $("#status").textContent =
    current.name +
    "　·　" +
    (manual
      ? current.act === "散步"
        ? current.job
        : current.act
      : current.path.length
        ? "前往" + schedule(current, hour)[3]
        : current.act);
  near =
    manual &&
    residents
      .filter(
        (p) =>
          p !== current && (p.follow || p.pos.distanceTo(current.pos) < 3.8),
      )
      .sort(
        (a, b) =>
          Number(b.follow) - Number(a.follow) ||
          a.pos.distanceTo(current.pos) - b.pos.distanceTo(current.pos),
      )[0];
  if (!dialog.open) game.frame(time, near);
  $("#follow").hidden = game.inside();
  $("#social").hidden = !near;
  if (near) {
    $("#social span").textContent = near.name;
    $("#follow").textContent = near.follow ? "告别" : "同行";
    $("#hello").hidden = near.pos.distanceTo(current.pos) > 3.8;
  }
}
const down = (a, b) => Number(keys.has(a) || keys.has(b));
function frame(ms) {
  let dt = clamp((ms - previous) / 1000, 0.001, 0.075);
  previous = ms;
  time += dt;
  hour = townTime(timing, Date.now());
  if (dialog.open && $("#now")) {
    const label = clock(hour);
    if ($("#now").textContent !== label) {
      $("#now").textContent = label;
      if ($("input") && !$("input").matches(":active"))
        $("input").value = floor(hour * 60);
    }
  }
  if (!dialog.open) {
    let a = down("KeyD", "ArrowRight") - down("KeyA", "ArrowLeft") + joy.x,
      b = down("KeyS", "ArrowDown") - down("KeyW", "ArrowUp") + joy.y;
    let input = {
      x: a * cos(yaw) + b * sin(yaw),
      z: b * cos(yaw) - a * sin(yaw),
      speed:
        down("ShiftLeft", "ShiftRight") || hypot(joy.x, joy.y) > 0.88
          ? 12
          : 5.2,
    };
    for (let p of residents) {
      if (p.away) continue;
      if (p.busy > 0) {
        p.busy -= dt;
        if (p.busy <= 0 && p.act === "拾取") p.act = "散步";
      }
      if (game.inside() && p !== current) {
        pose(p, dt, time, 0);
        continue;
      }
      tick(p, dt, time, hour, manual ? current : null, input);
    }
    for (let a of residents)
      for (let b of residents) {
        if (
          game.inside() ||
          a.away ||
          b.away ||
          a.id >= b.id ||
          a.follow ||
          b.follow ||
          a.pause > 0 ||
          b.pause > 0 ||
          (manual && (current === a || current === b))
        )
          continue;
        let gap = a.pos.distanceTo(b.pos);
        if (
          gap > 2.7 ||
          gap < 1.1 ||
          time < (a.greeted || 0) ||
          time < (b.greeted || 0)
        )
          continue;
        chat(a, b);
        a.wave = b.wave = a.pause = b.pause = 1.65;
        a.greeted = b.greeted = time + 28;
        a.root.rotation.y = Math.atan2(b.pos.x - a.pos.x, b.pos.z - a.pos.z);
        b.root.rotation.y = a.root.rotation.y + PI;
      }
  }
  if (!renderer) {
    updateUI();
    draw(current, yaw, distance, hour, game.nodes);
    $("#loading").hidden = true;
    requestAnimationFrame(frame);
    return;
  }
  let target = current.pos.clone();
  target.y += current.act === "躺着" || current.act === "摔倒" ? 0.65 : 1.4;
  focus.copy(target);
  const dir = new V(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch));
  let d = first ? 0 : distance;
  for (let i = 0.06; i < d; i += 0.09) {
    const { x, y, z } = focus.clone().addScaledVector(dir, i);
    if (
      height(x, z) > y - 0.14 ||
      (game.inside() && (abs(x - 600) > 4.72 || abs(z) > 4.22 || y > 4.45)) ||
      houses.some((h) => {
        const dx = x - h.x,
          dz = z - h.z;
        const front = dx * sin(h.turn) + dz * cos(h.turn);
        return (
          y < h.h + 0.2 &&
          ((abs(dx) < h.w + 0.24 && abs(dz) < h.d + 0.24) ||
            (abs(dx) < h.w + 0.93 && abs(dz) < h.d + 0.93 && y > h.h - 3.2) ||
            (front > 3 &&
              front < (h.cafe && y > 2.26 ? 4.82 : 3.7) &&
              abs(dx * cos(h.turn) - dz * sin(h.turn)) < 4))
        );
      })
    ) {
      d = max(0, i - 0.11);
      break;
    }
  }
  camera.position.copy(focus).addScaledVector(dir, d);
  camera.lookAt(focus.clone().sub(dir));
  for (const p of residents)
    p.root.visible = !p.away && (p !== current || d > 0.68);
  animateLake(time);
  updateUI();
  lighting(renderer, camera, focus, hour, time);
  nightlights(clamp((sin(((hour - 6) * PI) / 12) + 0.18) * 2.4), focus);
  renderer.render(scene, camera);
  $("#loading").hidden = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
