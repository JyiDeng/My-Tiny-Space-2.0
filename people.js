import { prop } from "./scenery.js";
import * as T from "three";
import {
  scene,
  group,
  S,
  B,
  P,
  K,
  PI,
  sin,
  cos,
  clamp,
  height,
  free,
  abs,
  hypot,
  min,
  max,
  floor,
  tau,
} from "./world.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
export const profiles = [
  ["桃桃", 0xf16132, 0x673823, 0xffce99, 0xffbb31, "烘焙师"],
  ["阿澈", 0x268da2, 0x302538, 0xffc391, 0xf49838, "摄影师"],
  ["小葵", 0xffbb27, 0x98452a, 0xffcca4, 0xf26f46, "花匠"],
  ["洛洛", 0x8662cb, 0x433040, 0xc47e57, 0xffd683, "画家"],
  ["松子", 0x539752, 0x392220, 0xffb679, 0xff8046, "护林员"],
  ["米娅", 0xe75a83, 0xd58941, 0xffd4ad, 0x61c8ba, "作家"],
  ["小渔", 0x3395a7, 0x253550, 0xffc28a, 0xffc244, "钓鱼爱好者"],
  ["栗栗", 0xbd5035, 0x663129, 0xffcd99, 0xffda68, "果园主人"],
  ["星野", 0x7180df, 0xdfecff, 0xedab79, 0x73e6de, "观星人"],
];
const ink = 0x301f26,
  milk = 0xfff4db,
  leather = 0x894022;
const cloth = new T.MeshStandardMaterial({ vertexColors: true });
function combine(g) {
  let parts = [];
  for (let m of [...g.children]) {
    if (!m.isMesh) continue;
    m.updateMatrix();
    let geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    geo.applyMatrix4(m.matrix);
    let a = new Float32Array(geo.attributes.position.count * 3);
    for (let i = 0; i < a.length; i += 3) m.material.color.toArray(a, i);
    geo.setAttribute("color", new T.BufferAttribute(a, 3));
    parts.push(geo);
    g.remove(m);
  }
  let o = new T.Mesh(mergeGeometries(parts), cloth);
  o.castShadow = true;
  o.receiveShadow = true;
  g.add(o);
}
export function doll(id, x, z) {
  let [name, color, hair, skin, accent, job] = profiles[id],
    root = group(scene, x, height(x, z) + 0.055, z),
    tilt = group(root),
    body = group(tilt),
    head = group(body, 0, 1.35, 0),
    eyes = group(head, 0, -0.045, 0),
    arms = [],
    legs = [];
  S(head, skin, 0, 0, 0, 0.435, 0.41, 0.402);
  S(head, hair, 0, 0.091, -0.103, 0.47, 0.454, 0.436);
  let smile = new T.Mesh(
    new T.TorusGeometry(0.049, 0.01, 6, 16, 2.16),
    new T.MeshStandardMaterial({ color: ink }),
  );
  smile.rotation.z = PI + 0.49;
  smile.position.set(0, -0.135, 0.369);
  head.add(smile);
  S(head, skin, 0, -0.105, 0.399, 0.037, 0.026, 0.024);
  for (let s of [-1, 1]) {
    S(head, skin, s * 0.422, -0.06, 0.03, 0.074, 0.089, 0.065);
    S(head, 0xff8879, s * 0.245, -0.119, 0.32, 0.07, 0.036, 0.028, 0, s * 0.54);
    S(eyes, ink, s * 0.153, 0, 0.375, 0.043, 0.066, 0.024);
    S(eyes, 0xffffff, s * 0.153 - 0.009, 0.027, 0.397, 0.013, 0.016, 0.008);
    S(head, hair, s * 0.164, 0.072, 0.381, 0.068, 0.015, 0.013, 0, s * 0.4, -s * 0.13);
    S(head, hair, s * 0.375, 0.068, 0.2, 0.089, id % 2 ? 0.147 : 0.226, 0.092, 0, 0, s * 0.22);
    if ([0, 5].includes(id)) {
      S(head, hair, s * 0.383, -0.169, -0.09, 0.155, 0.212, 0.179, 0, 0, s * 0.29);
      S(head, accent, s * 0.428, -0.225, -0.069, 0.123, 0.054, 0.155);
      S(head, hair, s * 0.475, -0.304, -0.096, 0.117, 0.131, 0.131);
    }
    let arm = group(body, 0.281 * s, 0.865, 0);
    arms.push(arm);
    S(arm, color, 0, -0.148, 0, 0.114, 0.218, 0.12);
    P(arm, milk, 0, -0.298, 0, 0.103, 0.075, 0.105);
    S(arm, skin, 0, -0.382, 0, 0.091, 0.108, 0.096);
    combine(arm);
    let leg = group(body, s * 0.142, 0.47, 0);
    legs.push(leg);
    S(leg, 0x36405a, 0, -0.13, 0, 0.12, 0.203, 0.123);
    P(leg, milk, 0, -0.254, 0, 0.106, 0.086, 0.115);
    S(leg, leather, 0, -0.349, 0.038, 0.127, 0.115, 0.174);
    S(leg, 0x422c31, 0, -0.421, 0.039, 0.131, 0.045, 0.177);
    S(leg, accent, 0, -0.314, 0.143, 0.082, 0.022, 0.039);
    combine(leg);
    S(body, leather, s * 0.212, 0.787, 0.133, 0.046, 0.233, 0.053, 0, 0, -s * 0.22);
  }
  for (let i = -2; i <= 2; i++)
    S(
      head,
      hair,
      0.13 * i,
      0.206 + 0.023 * abs(i),
      0.334 - i * i * 0.021,
      0.115,
      0.116,
      0.086,
      0.17,
      0,
      -0.34 + i * 0.13,
    );
  if ([0, 1, 2, 4].includes(id)) {
    S(head, color, 0, 0.339, -0.048, 0.521, 0.336, 0.497);
    S(
      head,
      id === 2 ? accent : color,
      0,
      0.259,
      0,
      id === 2 ? 0.615 : 0.535,
      0.105,
      id === 2 ? 0.61 : 0.519,
    );
    for (let i = 0; i < 44; i++) {
      let a = (tau * i) / 44;
      S(head, color, 0.513 * sin(a), 0.26, 0.499 * cos(a), 0.039, 0.081, 0.031, 0, a, 0.12);
    }
    S(head, milk, 0, 0.677, -0.077, 0.121, 0.117, 0.121);
    B(head, milk, 0.177, 0.291, 0.475, 0.135, 0.131, 0.028, 0, 0.34, -0.06);
    S(head, accent, 0.177, 0.296, 0.496, 0.044, 0.04, 0.02);
  }
  if (id === 2 || id === 7)
    for (let s of [-1, 1]) {
      S(head, hair, s * 0.39, 0.31, -0.13, 0.205, 0.21, 0.2);
      for (let i = 0; i < 5; i++)
        S(
          head,
          i === 4 ? accent : hair,
          s * (0.43 + 0.017 * i),
          -0.09 - i * 0.112,
          -0.08,
          0.108,
          0.106,
          0.12,
        );
    }
  if (id === 3 || id === 8)
    for (let i = 0; i < 15; i++)
      S(
        head,
        hair,
        0.398 * sin(i * 0.85),
        0.29 + 0.09 * cos(i * 2),
        0.32 * cos(i * 0.85),
        0.166,
        0.17,
        0.155,
      );
  if (id === 5) {
    S(head, hair, 0, 0.42, -0.26, 0.245, 0.24, 0.23);
    S(head, accent, 0.21, 0.44, 0.25, 0.17, 0.07, 0.069, 0, 0, -0.6);
  }
  if (id === 6) {
    for (let i = -3; i <= 3; i++)
      S(head, hair, i * 0.11, 0.32 + 0.06 * cos(i), 0.23, 0.13, 0.24, 0.16, 0, 0, -0.46);
    B(head, accent, 0, 0.19, 0.38, 0.84, 0.075, 0.09);
    S(head, milk, 0.36, 0.23, 0.426, 0.09, 0.05, 0.03);
  }
  if (id === 1 || id === 3) {
    for (let s of [-1, 1]) {
      let ring = new T.Mesh(
        new T.TorusGeometry(0.105, 0.012, 8, 24),
        new T.MeshStandardMaterial({ color: ink }),
      );
      ring.position.set(0.152 * s, 0, 0.41);
      eyes.add(ring);
    }
    B(eyes, ink, 0, 0, 0.41, 0.106, 0.019, 0.019);
  }
  S(body, color, 0, 0.69, 0, 0.317, 0.376, 0.248);
  S(body, accent, 0, 0.954, 0.014, 0.333, 0.106, 0.285);
  S(body, accent, 0.135, 0.815, 0.236, 0.081, 0.162, 0.042, 0, 0, 0.29);
  for (let i = 0; i < 3; i++) S(body, milk, 0, 0.56 + i * 0.105, 0.244, 0.023, 0.024, 0.023);
  S(body, leather, 0, 0.704, -0.238, 0.258, 0.28, 0.151);
  S(body, 0xc4662c, 0, 0.706, -0.268, 0.24, 0.25, 0.142);
  S(body, 0xf1a449, 0, 0.793, -0.337, 0.223, 0.129, 0.091);
  B(body, leather, 0, 0.723, -0.426, 0.076, 0.122, 0.021);
  B(body, 0xffd881, 0, 0.717, -0.442, 0.055, 0.05, 0.012);
  let tool = group(body, 0, 0.76, 0.39);
  if (id === 1) {
    B(tool, 0x243744, 0, 0, 0, 0.49, 0.29, 0.24);
    P(tool, 0x161927, 0, 0, 0.14, 0.121, 0.16, 0.121, PI / 2);
    P(tool, 0x599cb4, 0, 0, 0.227, 0.086, 0.018, 0.086, PI / 2);
    B(tool, 0xd5dddc, 0.117, 0.157, 0, 0.127, 0.048, 0.18);
  } else if (id === 2) {
    P(tool, 0x429c98, 0, 0, 0, 0.185, 0.31, 0.185);
    P(tool, 0x429c98, 0.251, 0, 0, 0.047, 0.33, 0.047, 0, 0, -0.88);
    P(tool, 0xffbc37, 0.387, 0.091, 0, 0.081, 0.057, 0.081, 0, 0, -0.88);
  } else {
    B(tool, 0x96522b, 0, -0.056, 0, 0.59, 0.067, 0.36);
    for (let i = -1; i <= 1; i++) S(tool, 0xe6a343, i * 0.167, 0.026, 0, 0.092, 0.094, 0.13);
  }
  combine(tool);
  tool.visible = false;
  let book = group(body, 0, 0.728, 0.382);
  for (let s of [-1, 1]) {
    B(book, 0x347374, s * 0.125, 0, 0, 0.26, 0.042, 0.32, -0.45, 0, s * 0.22);
    B(book, milk, s * 0.125, 0.029, 0, 0.245, 0.025, 0.295, -0.45, 0, s * 0.22);
  }
  book.visible = false;
  for (let g of [head, eyes, body, book]) combine(g);
  const shade = new T.Mesh(
    new T.CircleGeometry(0.375, 24),
    new T.MeshBasicMaterial({
      color: 0x361f27,
      transparent: true,
      opacity: 0.21,
      depthWrite: false,
    }),
  );
  shade.rotation.x = -PI / 2;
  shade.position.y = 0.016;
  root.add(shade);
  return {
    name,
    job,
    id,
    root,
    tilt,
    body,
    head,
    eyes,
    arms,
    legs,
    book,
    tool,
    pos: root.position,
    phase: id,
    act: "散步",
    path: [],
    wave: 0,
    step: 0,
  };
}
export const residents = [];
export function populate() {
  [
    [0, 4],
    [-1.8, 0.5],
    [8, 9],
    [-10, 9],
    [30, 17],
    [1.13, -14.55],
    [-1.1, -17.7],
    [262, 0],
    [362, 0],
  ].forEach(([x, z], i) => residents.push(doll(i, x, z)));
}
const gestures = {
  递面包: ["面包", 0.82, 0.31, 1.58, 3, 0.08],
  吃面包: ["面包", 1.12, 0.18, 2.11, 5, 0.12],
  放低相机: ["相机", 0.83, 0.21, 1.36, 2, 0.12],
  读信: ["信纸", 0.95, 0.14, 1.66, 2, 0.08],
  递信: ["信纸", 0.87, 0.19, 1.49, 3, 0.11],
  递画: ["画画", 1.04, 0.16, 1.73, 2, 0.14],
  递贝壳: ["贝壳", 0.91, 0.21, 1.52, 3, 0.17],
  听潮: ["贝壳", 1.35, 0, 2.25, 1, 0.12],
  拾贝: ["贝壳", 0.57, 0.77, 1.35, 3, 0.09],
  举榛果: ["榛果", 1.45, -0.11, 2.56, 3, 0.12],
  举缎带: ["缎带", 1.26, -0.07, 2.2, 3, 0.1],
  撑伞: ["雨伞", 1.12, 0, 1.62, 1, 0.12],
  斜伞: ["雨伞", 1.14, 0.11, 1.89, 1, 0.13],
  浇水: ["水壶", 0.75, 0.42, 1.53, 3, 0.4],
  递雪球: ["雪球", 0.79, 0.19, 1.46, 3, 0.21],
  灯笼: ["灯笼", 0.83, 0.2, 1.62, 2, 0.1],
  举灯: ["灯笼", 1.38, -0.13, 2.2, 1, 0.06],
  擦灯罩: ["灯笼", 0.94, 0.1, 1.8, 5, 0.14],
  抬竿: ["钓鱼", 1.34, -0.31, 2.23, 2, 0.14],
  捧鱼: ["湖鱼", 0.81, 0.19, 1.53, 13, 0.23],
  递苹果: ["苹果", 0.84, 0.24, 1.56, 2, 0.08],
  吃苹果: ["苹果", 1.11, 0.06, 2.07, 5, 0.13],
  系风铃: ["铜铃", 1.52, -0.25, 2.5, 2, 0.21],
  举铃: ["铜铃", 1.31, -0.15, 2.3, 8, 0.17],
  钓鱼: ["钓鱼", 0.88, 0.04, 1.5, 2, 0.31],
  采松果: ["松果", 0.69, 0.54, 1.2, 4, 0.3],
  滚雪球: ["雪球", 0.59, 0.72, 1.43, 5, 1.4],
  摘苹果: ["苹果", 1.55, -0.17, 2.67, 3, 0.16],
  堆雪人: ["雪人", 0.56, 0.38, 1.14, 2, 0.08],
  种花: ["种花", 0.5, 0.68, 1.24, 3, 0.18],
  画画: ["画画", 0.95, 0.17, 1.73, 6, 0.2],
  烤面包: ["面包", 0.83, 0.1, 1.5, 4, 0.12],
  写信: ["写信", 0.8, 0.24, 1.45, 7, -0.37],
  拍风景: ["相机", 1.27, 0.02, 2.32, 1, 0.06],
  观星: ["观星", 1.42, -0.28, 2.3, 1, 0.1],
  捧花: ["野花", 0.92, 0.08, 1.67, 2, 0.18],
  熬糖: ["枫糖", 0.78, 0.3, 1.37, 7, 0.6],
  采星砂: ["星砂", 1.33, -0.12, 2.13, 4, 0.35],
  拾取: ["榛果", 0.49, 0.78, 1.3, 5, 0.12],
  逛市场: ["面包", 0.91, 0, 1.6, 3, 0.12],
};
export function pose(p, dt, time, speed) {
  let { id, root, body, head, eyes, arms, legs, book, act } = p;
  body.rotation.y = body.rotation.z = head.rotation.z = 0;
  p.phase += min(speed, 5.5) * dt * 3.6;
  p.wave = max(0, p.wave - dt);
  let walk = min(1, speed * 0.75),
    s = sin(p.phase) * walk,
    rest = act === "躺着" || act === "摔倒",
    sport = act === "运动" || act === "跳操",
    read = ["工作", "拍照", "浇花", "送面包"].includes(act),
    ease = 1 - Math.exp(-9 * dt);
  body.position.y +=
    ((rest
      ? 0.47
      : sport
        ? abs(sin(time * 4)) * 0.29
        : abs(s) * 0.079 + sin(time * 2.4 + id) * 0.013) -
      body.position.y) *
    ease;
  body.rotation.x +=
    ((rest ? -PI / 2 : walk * (speed > 7 ? 0.32 : 0.13)) - body.rotation.x) * ease;
  head.rotation.x = read ? 0.28 : sin(time * 2 + id) * 0.038;
  head.rotation.y = walk ? 0 : sin(time * 1.48 + id) * 0.18;
  eyes.scale.y = (time + id * 0.314) % 3.85 < 0.135 ? 0.075 : 1;
  arms.forEach((a, i) => {
    let side = i ? 1 : -1;
    a.rotation.x += ((read ? -1.28 : side * s * 0.71) - a.rotation.x) * ease;
    a.rotation.z +=
      ((p.wave && i
        ? 2.45 + sin(time * 15) * 0.39
        : side * (sport ? 1.3 + sin(time * 8) * 1.14 : 0.13)) -
        a.rotation.z) *
      ease;
    legs[i].rotation.x = -side * s * 0.75;
    legs[i].rotation.z = sport ? side * 0.32 * abs(sin(time * 4)) : 0;
  });
  book.visible = act === "工作";
  p.tool.visible = read && !book.visible;
  p.tool.position.y = act === "拍照" ? 1.2 : 0.76;
  if (act === "拍照") for (let arm of arms) arm.rotation.x = -2.31;
  if (act === "浇花") p.tool.rotation.z = -0.48 + 0.27 * sin(time * 2);
  if (rest) {
    const { x, z } = p.pos,
      a = root.rotation.y;
    const normal = new T.Vector3(
      height(x - 0.55, z) - height(x + 0.55, z),
      1.1,
      height(x, z - 0.55) - height(x, z + 0.55),
    )
      .normalize()
      .applyAxisAngle(new T.Vector3(0, 1, 0), -a);
    p.tilt.quaternion.slerp(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), normal),
      ease,
    );
    if (act === "摔倒") arms.forEach((arm, i) => (arm.rotation.z = (i ? 1 : -1) * 1.55));
  } else p.tilt.quaternion.slerp(new T.Quaternion(), ease);
  const gesture = gestures[act];
  if (p.held && p.lastAction !== act) p.held.visible = false;
  if (gesture) {
    const [defaultKind, y, bend, lift, freq, spin] = gesture;
    const kind = act === "拾取" ? p.picked || defaultKind : defaultKind;
    const wave = sin(time * freq);
    p.props ??= {};
    if (p.held) p.held.visible = false;
    p.held = p.props[kind] ??= prop(body, kind, 0, y, 0.5);
    p.held.visible = act !== "拾取" || p.busy < 0.55;
    p.held.position.x = act === "听潮" ? 0.44 : act === "斜伞" ? 0.19 : 0;
    p.held.position.z = act.startsWith("递") ? 0.69 : act === "听潮" ? 0.12 : 0.5;
    p.held.position.y = y + 0.055 * wave;
    p.held.rotation.set(spin * wave, 0, 0.09 * wave);
    arms.forEach((arm, i) => (arm.rotation.x = -lift + (i ? 1 : -1) * wave * 0.23));
    body.rotation.x = bend * (1 + 0.24 * wave);
    head.rotation.x = act === "观星" ? -0.38 : bend * 0.45;
    if (act === "听潮") head.rotation.z = -0.21;
    if (act === "浇水") p.held.rotation.z = -0.63 + 0.18 * wave;
    if (act === "斜伞") p.held.rotation.x = 0.41;
    if (p.sceneAction && act.startsWith("递")) {
      const pass = clamp((time - p.beatAt - 0.18) / 1.67);
      const prog = pass * pass * (3 - 2 * pass);
      const { a, b } = p.sceneAction;
      const gap = hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z);
      const reach = clamp(gap - 1.06, 0.1, 1.1);
      // Pass the prop between their hands, lifting it slightly in the middle.
      body.rotation.x = 0.11 + 0.09 * sin(PI * prog);
      p.held.position.z = 0.43 + reach * prog;
      p.held.position.y = 0.9 + 0.13 * sin(PI * prog);
      p.held.rotation.y = 0.21;
      p.held.rotation.x = -body.rotation.x;
      arms.forEach((arm, i) => {
        arm.rotation.x = -1.45 - 0.25 * sin(PI * prog);
        arm.rotation.z = i ? -0.28 : 0.28;
      });
    }
  }
  if (p.sceneAction) {
    const t = clamp((time - p.beatAt) / 2.25),
      swing = sin(PI * t),
      bounce = abs(sin(PI * 3 * t)),
      both = (x, z) =>
        arms.forEach((arm, i) => {
          arm.rotation.x = x;
          arm.rotation.z = i ? z : -z;
        });
    switch (act) {
      case "大笑":
        both(-1.08, 0.15);
        body.rotation.x = -0.23 + 0.1 * bounce;
        eyes.scale.y = 0.11;
        body.position.y = 0.09 * bounce;
        break;
      case "转圈":
      case "反转":
        body.rotation.y = (act === "转圈" ? 1 : -1) * tau * (3 - 2 * t) * t * t;
        both(-0.26, 1.17);
        body.position.y = 0.075 * bounce;
        legs[0].rotation.x = 0.5;
        break;
      case "蹲下":
      case "指地":
        body.rotation.x = 0.61;
        body.position.y = -0.22;
        both(-1.26, 0.22);
        legs[0].rotation.x = -1;
        legs[1].rotation.x = -1;
        break;
      case "抱臂":
        both(-1.16, -0.5);
        head.rotation.y = 0.52;
        break;
      case "摇头":
        head.rotation.y = 0.66 * sin(t * PI * 6);
        break;
      case "摆姿势":
        both(-0.6, 1.35);
        body.rotation.z = 0.27;
        head.rotation.z = -0.16;
        break;
      case "探头":
        body.rotation.x = 0.43 * swing;
        head.rotation.z = 0.23;
        break;
      case "鞠躬":
        body.rotation.x = 0.71 * swing;
        both(0.27, 0.12);
        break;
      case "点头":
        head.rotation.x = 0.4 * bounce;
        break;
      case "远眺":
        arms[1].rotation.x = -2.66;
        head.rotation.x = -0.32;
        head.rotation.y = 0.5;
        break;
      case "拍翅":
        both(0, 1.32 + sin(t * PI * 8) * 0.75);
        body.rotation.x = 0.29;
        break;
      case "伸展":
        both(-0.1, 1.6 + swing * 1.37);
        break;
      case "压腿":
        body.rotation.x = 0.69 * swing;
        legs[0].rotation.z = -0.91;
        break;
      case "起跳":
        body.position.y = 0.46 * swing;
        both(0.1, 0.4 + 2.3 * swing);
        break;
      case "接住":
        both(-1.52, -0.26);
        body.rotation.x = 0.13 * swing;
        break;
      case "伸左手":
        arms[0].rotation.x = -1.6;
        body.rotation.y = 0.23;
        break;
      case "藏起来":
        both(0.98, -0.23);
        body.rotation.z = sin(PI * 4 * t) * 0.16;
        break;
      case "摊手":
        both(-1.39, 0.61);
        break;
      case "拍风景":
        head.rotation.z = 0.18;
        break;
    }
  }
  p.lastAction = act;
  root.position.y += (height(p.pos.x, p.pos.z) + 0.061 - root.position.y) * min(1, dt * 18);
}
