import * as T from "three";
import { group, scene, S, B, P, K, lamps, height, block } from "./world.js";
import { profiles } from "./people.js";
const wood = 0x945334,
  cream = 0xffedc8;
export function prop(parent, kind, x, y, z) {
  const g = group(parent, x, y, z);
  switch (kind) {
    case "面包":
      S(g, 0xbd5d24, 0, 0, 0, 0.207, 0.157, 0.296);
      S(g, 0xf0a544, 0, 0.053, 0, 0.205, 0.138, 0.293);
      for (const i of [-1, 0, 1])
        S(
          g,
          0xffda85,
          0,
          0.178 - Math.abs(i) * 0.019,
          i * 0.108,
          0.139,
          0.016,
          0.027,
          0,
          0.3,
          -0.08,
        );
      break;
    case "湖鱼":
      S(g, 0x54b9c9, 0, 0, 0, 0.32, 0.15, 0.095);
      K(g, 0xffbd59, -0.32, 0, 0, 0.145, 0.25, 0.07, 0, 0, -Math.PI / 2);
      for (const s of [-1, 1]) S(g, 0x34283c, 0.18, 0.04, s * 0.078, 0.025, 0.026, 0.018);
      break;
    case "钓鱼":
      P(g, wood, 0.18, 0.32, 0.43, 0.021, 1.56, 0.021, 0.95);
      P(g, cream, 0.18, 0.08, 1.05, 0.006, 1.38, 0.006);
      S(g, 0xf45136, 0.18, -0.61, 1.05, 0.06, 0.09, 0.06);
      break;
    case "雪球":
    case "雪人":
    case "城堡":
      S(g, 0xe0f5ff, 0, 0, 0, 0.29, 0.28, 0.29);
      if (kind === "雪人") {
        S(g, 0xffffff, 0, 0.35, 0, 0.205, 0.21, 0.2);
        for (let s of [-1, 1]) S(g, wood, s * 0.07, 0.4, 0.185, 0.022, 0.022, 0.022);
        K(g, 0xff8020, 0, 0.34, 0.24, 0.045, 0.18, 0.045, 1.57);
      }
      if (kind === "城堡") {
        for (let i = -1; i <= 1; i++) P(g, cream, i * 0.23, 0.21, 0, 0.128, i ? 0.5 : 0.77, 0.13);
        P(g, wood, 0, 0.7, 0, 0.015, 0.4, 0.015);
        B(g, 0xff4433, 0.12, 0.85, 0, 0.24, 0.14, 0.02);
      }
      break;
    case "相机":
    case "观星":
      B(g, 0x243748, 0, 0, 0, 0.51, 0.28, 0.2);
      P(g, 0x467a86, 0, 0, 0.14, 0.117, kind === "观星" ? 0.7 : 0.18, 0.117, 1.57);
      break;
    case "写信":
    case "信纸":
    case "明信片":
      B(g, cream, 0, 0, 0, 0.54, 0.33, 0.036);
      for (const s of [-1, 1])
        B(g, 0xcc8e45, 0.12 * s, 0.067, 0.021, 0.29, 0.023, 0.01, 0, 0, 0.55 * s);
      S(g, 0xdb4c31, 0, -0.02, 0.036, 0.055, 0.055, 0.019);
      break;
    case "画画":
    case "星图":
      B(g, cream, 0, 0, 0, 0.56, 0.41, 0.04);
      for (let i = 0; i < 4; i++)
        S(
          g,
          [0x68be99, 0xffa335, 0xfc796e, 0x68aacc][i],
          -0.17 + i * 0.11,
          0.07 * Math.sin(i * 3.7),
          0.028,
          0.067,
          0.07,
          0.012,
        );
      break;
    case "野花":
    case "种花":
      for (let i = -1; i <= 1; i++) {
        P(g, 0x359356, i * 0.135, 0, 0, 0.016, 0.48, 0.016);
        S(g, 0x6dad31, i * 0.135 + 0.065, -0.06, 0, 0.125, 0.045, 0.048, 0, 0, 0.5);
        for (let j = 0; j < 5; j++)
          S(
            g,
            i ? 0xff7588 : 0xffbf35,
            i * 0.135 + 0.065 * Math.cos(j * 1.26),
            0.23 + i * 0.055 + 0.065 * Math.sin(j * 1.26),
            0,
            0.06,
            0.056,
            0.04,
          );
        S(g, 0xffffe5, i * 0.135, 0.23 + i * 0.055, 0.025, 0.052, 0.052, 0.043);
      }
      break;
    case "松果":
      S(g, 0x6b341a, 0, 0, 0, 0.125, 0.2, 0.125);
      for (let i = 0; i < 16; i++)
        S(
          g,
          i % 2 ? 0x964e25 : 0xbc743c,
          0.118 * Math.cos(i * 2.4),
          i * 0.021 - 0.17,
          0.118 * Math.sin(i * 2.4),
          0.066,
          0.08,
          0.066,
        );
      break;
    case "枫叶":
      for (let i = -2; i <= 2; i++)
        S(
          g,
          i % 2 ? 0xff9524 : 0xcd4423,
          Math.sin(i * 0.72) * 0.12,
          0,
          -Math.cos(i * 0.72) * 0.12,
          0.071,
          0.018,
          0.17,
          0,
          -i * 0.72,
        );
      B(g, wood, 0, 0, 0.17, 0.023, 0.023, 0.21);
      break;
    case "贝壳":
      for (let i = -3; i <= 3; i++)
        S(
          g,
          i % 2 ? 0xffdfbc : 0xffac93,
          i * 0.054,
          0.015,
          -0.04,
          0.064,
          0.077,
          0.19,
          0,
          -i * 0.23,
        );
      S(g, cream, 0, 0.09, 0.065, 0.08, 0.08, 0.08);
      break;
    case "星砂":
      for (let i = 0; i < 5; i++)
        K(
          g,
          i % 2 ? 0xfbd655 : 0xf29a51,
          Math.sin(i * 1.257) * 0.11,
          0.02,
          Math.cos(i * 1.257) * 0.11,
          0.13,
          0.26,
          0.13,
          Math.PI / 2,
          i * 1.257,
        );
      S(g, lamps, 0, 0.08, 0, 0.07, 0.07, 0.07);
      break;
    case "铜铃":
      K(g, 0xef9732, 0, 0, 0, 0.21, 0.38, 0.21);
      S(g, 0xffdf96, 0, -0.19, 0, 0.067, 0.067, 0.067);
      break;
    case "灯芯":
    case "灯笼":
      for (const s of [-1, 1]) P(g, wood, 0, s * 0.2, 0, 0.15, 0.055, 0.15);
      S(g, lamps, 0, 0, 0, 0.19, 0.23, 0.19);
      break;
    case "缎带":
      for (const s of [-1, 1]) S(g, 0xe03628, s * 0.135, 0, 0, 0.16, 0.1, 0.07, 0, 0, s * 0.32);
      S(g, 0xffb82e, 0, 0, 0.04, 0.09, 0.08, 0.07);
      break;
    case "水壶":
      P(g, 0x398678, 0, 0, 0, 0.18, 0.27, 0.18);
      P(g, 0x398678, 0.22, 0.04, 0, 0.04, 0.34, 0.04, 0, 0, -0.82);
      P(g, 0xffc451, 0.35, 0.16, 0, 0.075, 0.05, 0.075, 0, 0, -0.82);
      break;
    case "雨伞":
      P(g, wood, 0, 0.3, 0, 0.023, 1.54, 0.023);
      K(g, 0xf7ad28, 0, 1.08, 0, 0.96, 0.44, 0.96);
      S(g, 0x983326, 0, 1.32, 0, 0.06, 0.06, 0.06);
      break;
    case "榛果":
    case "苹果":
    case "枫糖":
      S(
        g,
        {
          榛果: 0xcc7b37,
          苹果: 0xef442f,
          枫糖: 0xe58b20,
        }[kind],
        0,
        0,
        0,
        0.17,
        0.19,
        0.17,
      );
      S(g, 0x699436, 0.05, 0.18, 0, 0.115, 0.049, 0.06, 0, 0, 0.5);
      break;
    default:
      B(g, wood, 0, -0.09, 0, 0.59, 0.044, 0.33);
      for (let i = -1; i <= 1; i++) S(g, 0xffb84e, i * 0.17, 0, 0, 0.085, 0.096, 0.14);
  }
  return g;
}
export function build() {
  const stall = group(scene, 2.8, height(2.8, 9), 9);
  B(stall, wood, 0, 0.42, 0, 2.4, 0.84, 1);
  for (let i of [-1, 1]) P(stall, wood, i, 1.27, 0, 0.058, 2.54, 0.058);
  for (let i = -3; i <= 3; i++) {
    B(stall, i % 2 ? cream : 0xeb5846, i * 0.4, 2.59, 0, 0.41, 0.18, 1.8, 0.23);
    prop(stall, i % 2 ? "苹果" : "榛果", i * 0.31, 1, 0);
  }
  block(2.8, 9, 1.25, 0.55);
  const room = group(scene, 600, 0, 0);
  room.visible = false;
  room.add(new T.PointLight(0xffdfb3, 23, 12));
  room.children[0].position.y = 3.3;
  for (let i = -7; i <= 7; i++)
    B(room, i % 2 ? 0xdb9965 : 0xe3ad78, 0, -0.08, i * 0.61, 10, 0.16, 0.6);
  B(room, 0x8c4e2a, 0, -0.116, 0, 10, 0.16, 9.3);
  B(room, 0xffeacf, 0, 4.83, 0, 10.2, 0.19, 9.3);
  for (let j = -2; j <= 2; j++) B(room, wood, j * 2, 4.59, 0, 0.18, 0.33, 9);
  for (let i of [-1, 1]) {
    B(room, cream, i * 5, 2, 0, 0.16, 6, 9);
    B(room, cream, 0, 2, i * 4.5, 10, 6, 0.16);
    B(room, wood, 0, 0.2, i * 4.37, 10, 0.4, 0.15);
    B(room, wood, i * 4.86, 0.2, 0, 0.14, 0.4, 9);
    for (const side of [-1, 1]) B(room, wood, i * 4.82, 2.31, side * 4.32, 0.21, 4.62, 0.23);
    B(room, wood, 0, 4.32, i * 4.33, 10, 0.26, 0.22);
    B(room, wood, 4.82 * i, 4.32, 0, 0.17, 0.26, 9);
  }
  B(room, wood, 0, 1.25, 4.37, 1.76, 2.5, 0.16);
  for (let i = -2; i <= 2; i++) B(room, 0x874429, 0.342 * i, 1.26, 4.275, 0.324, 2.38, 0.048);
  for (let side of [-1, 1]) {
    B(room, wood, side * 0.954, 1.295, 4.257, 0.122, 2.59, 0.16);
    for (const y of [0.59, 1.69]) B(room, 0xb5683a, side * 0.397, y, 4.235, 0.654, 0.814, 0.06);
  }
  B(room, wood, 0, 2.57, 4.26, 2.23, 0.144, 0.204);
  S(room, lamps, 0.56, 1.15, 4.25, 0.09, 0.09, 0.09);
  B(room, wood, 0, 2.15, -4.35, 2.62, 2.15, 0.14);
  for (let i of [-1, 1])
    for (let j of [-1, 1]) B(room, 0x80cddd, i * 0.6, 2.15 + j * 0.48, -4.24, 1.1, 0.87, 0.1);
  B(room, wood, 0, 1.07, -4.14, 3.16, 0.145, 0.54);
  B(room, wood, 0, 3.36, -4.14, 3.64, 0.101, 0.109);
  for (let side of [-1, 1]) {
    S(room, 0xf2a845, side * 1.876, 3.36, -4.137, 0.112, 0.112, 0.112);
    for (const y of [1.52, 2.51])
      B(room, 0xc1ecf6, side * 0.78, y, -4.18, 0.053, 0.6, 0.017, 0, 0, -0.51);
  }
  B(room, wood, -3, 0.78, -4.19, 2.34, 1.49, 0.22);
  B(room, wood, -3, 0.36, -3, 2.22, 0.73, 2.66);
  B(room, 0xfff6de, -3, 0.96, -3.84, 1.58, 0.28, 0.65);
  S(room, 0xfff4db, -3, 1.095, -3.787, 0.83, 0.167, 0.31);
  B(room, wood, 3, 0.55, -3, 2.6, 1.1, 1.6);
  B(room, 0xba7441, 3, 1.092, -3, 2.75, 0.124, 1.71);
  for (const side of [-1, 1]) {
    for (let n = 0; n < 2; n++) {
      const y = 0.338 + n * 0.46;
      B(room, 0xc07a45, 3 + side * 0.631, y, -2.177, 1.206, 0.402, 0.072);
      S(room, 0xffba4a, 3 + side * 0.631, y, -2.086, 0.079, 0.079, 0.074);
    }
  }
  // A low amber shade, with its attachment above the walking and camera space.
  const pendant = group(room, 2.8, 0, -2.56);
  P(pendant, wood, 0, 4.223, 0, 0.031, 1.098, 0.031);
  P(pendant, 0xb66034, 0, 3.768, 0, 0.241, 0.18, 0.241);
  S(pendant, lamps, 0, 3.445, 0, 0.329, 0.313, 0.329);
  K(pendant, 0xd86439, 0, 3.634, 0, 0.601, 0.344, 0.601);
  P(pendant, 0xffac43, 0, 3.476, 0, 0.594, 0.037, 0.594);
  const decor = profiles.map((p, i) => {
    const g = group(room);
    B(g, p[1], -3, 0.79, -2.64, 2.27, 0.25, 1.95);
    for (const z of [-3.44, -3.341, -1.91]) B(g, cream, -3, 0.92, z, 2.29, 0.022, 0.056);
    for (let side of [-1, 1]) {
      for (let j = -1; j <= 1; j++) {
        const x = side * (1.38 + j * 0.136);
        S(g, j === 0 ? p[4] : p[1], x, 2.25, -4.094, 0.124, 1.09, 0.092, 0, 0, side * 0.041);
      }
      B(g, cream, side * 1.372, 1.964, -3.983, 0.503, 0.122, 0.074);
      S(g, p[4], side * 1.372, 1.962, -3.92, 0.067, 0.069, 0.034);
    }
    // Owner's colours also repeat in the braided rug and window ties.
    P(g, p[1], 0, 0.016, 0, 2.05, 0.026, 1.6);
    P(g, p[4], 0, 0.034, 0, 1.8, 0.015, 1.37);
    P(g, cream, 0, 0.046, 0, 1.63, 0.01, 1.231);
    P(g, p[1], 0, 0.054, 0, 1.54, 0.009, 1.16);
    for (let n = 0; n < 12; n++) {
      const t = (n * Math.PI) / 6;
      B(g, p[4], Math.sin(t) * 1.13, 0.06, Math.cos(t) * 0.841, 0.16, 0.009, 0.16, 0, t + 0.785);
    }
    P(g, p[4], 0, 0.063, 0, 0.515, 0.008, 0.427);
    P(g, cream, 0, 0.071, 0, 0.325, 0.008, 0.25);
    const plated = i === 0 || i === 6;
    if (plated) {
      P(g, 0x7cb9b1, 3, 1.178, -3, 0.92, 0.048, 0.683);
      P(g, cream, 3, 1.21, -3, 0.862, 0.02, 0.649);
    }
    const display = prop(
      g,
      ["面包", "相机", "种花", "画画", "松果", "写信", "湖鱼", "枫糖", "观星"][i],
      3,
      0,
      i === 8 ? -3.15 : -3,
    );
    display.scale.setScalar(2);
    display.position.y = (plated ? 1.22 : 1.154) - new T.Box3().setFromObject(display).min.y;
    for (let k = 0; k < 5; k++)
      B(
        g,
        k % 2 ? p[4] : p[1],
        2.2 + k * 0.37,
        2.62,
        -4.29,
        0.29,
        0.63 + 0.1 * Math.cos(k),
        0.26,
      );
    B(g, wood, 3, 2.21, -4.25, 2.53, 0.12, 0.38);
    return g;
  });
  // The wall print uses the published illustration. The save holds its date only.
  const frame = group(room, 4.81, 2.35, 0.73);
  frame.rotation.y = -Math.PI / 2;
  B(frame, 0x6e3929, 0, 0, 0, 3.68, 2.6, 0.13);
  B(frame, 0xffbc55, 0, 0, 0.08, 3.51, 2.45, 0.05);
  B(frame, 0x874729, 0, 0, 0.107, 3.44, 2.38, 0.037);
  B(frame, 0xfff7df, 0, 0, 0.128, 3.31, 2.24, 0.025);
  for (const side of [-1, 1])
    for (const h of [-1, 1])
      B(frame, 0xffcf6b, 1.741 * side, 1.2 * h, 0.122, 0.122, 0.122, 0.026, 0, 0, 0.785);
  const print = new T.Mesh(
    new T.PlaneGeometry(3.08, 2.053),
    new T.MeshBasicMaterial({ color: 0xfff9ec }),
  );
  print.position.z = 0.152;
  frame.add(print);
  let active = null;
  const decorate = (id, url, failed) => {
    room.visible = id != null;
    decor.forEach((o, i) => (o.visible = i === id));
    frame.visible = false;
    decorate.image = null;
    active?.dispose();
    active = null;
    print.material.map = null;
    if (!url) return;
    active = new T.TextureLoader().load(
      url,
      (t) => {
        if (active !== t) {
          t.dispose();
          return;
        }
        t.colorSpace = T.SRGBColorSpace;
        const aspect = t.image.width / t.image.height;
        print.scale.set(Math.min(1, aspect / 1.5), Math.min(1, 1.5 / aspect), 1);
        print.material.map = t;
        print.material.needsUpdate = true;
        frame.visible = true;
        decorate.image = t.image;
      },
      undefined,
      () => {
        if (room.visible) failed?.();
      },
    );
  };
  return decorate;
}
