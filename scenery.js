import * as T from "three";
import {
  group,
  scene,
  S,
  B,
  P,
  K,
  lamps,
  islands,
  height,
  block,
  houses,
} from "./world.js";
import { profiles } from "./people.js";
const wood = 0x945334,
  cream = 0xffedc8;
export function prop(parent, kind, x, y, z) {
  const g = group(parent, x, y, z);
  switch (kind) {
    case "钓鱼":
    case "湖鱼":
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
        for (let s of [-1, 1])
          S(g, wood, s * 0.07, 0.4, 0.185, 0.022, 0.022, 0.022);
        K(g, 0xff8020, 0, 0.34, 0.24, 0.045, 0.18, 0.045, 1.57);
      }
      if (kind === "城堡") {
        for (let i = -1; i <= 1; i++)
          P(g, cream, i * 0.23, 0.21, 0, 0.128, i ? 0.5 : 0.77, 0.13);
        P(g, wood, 0, 0.7, 0, 0.015, 0.4, 0.015);
        B(g, 0xff4433, 0.12, 0.85, 0, 0.24, 0.14, 0.02);
      }
      break;
    case "相机":
    case "观星":
      B(g, 0x243748, 0, 0, 0, 0.51, 0.28, 0.2);
      P(
        g,
        0x467a86,
        0,
        0,
        0.14,
        0.117,
        kind === "观星" ? 0.7 : 0.18,
        0.117,
        1.57,
      );
      break;
    case "画画":
    case "写信":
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
    case "种花":
    case "野花":
      P(g, 0xc96c48, 0, -0.09, 0, 0.168, 0.216, 0.168);
      for (let i = -1; i <= 1; i++) {
        P(g, 0x359356, i * 0.105, 0.1, 0, 0.015, 0.26, 0.015);
        for (let j = 0; j < 5; j++)
          S(
            g,
            i ? 0xff7588 : 0xffbf35,
            i * 0.12 + 0.047 * Math.cos(j * 1.26),
            0.23 + i * 0.055 + 0.047 * Math.sin(j * 1.26),
            0,
            0.042,
            0.04,
            0.04,
          );
      }
      break;
    case "松果":
    case "榛果":
    case "苹果":
    case "枫糖":
    case "星砂":
      S(
        g,
        {
          松果: 0x995232,
          榛果: 0xcc7b37,
          苹果: 0xef442f,
          枫糖: 0xe58b20,
          星砂: 0x8e83ff,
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
      for (let i = -1; i <= 1; i++)
        S(g, 0xffb84e, i * 0.17, 0, 0, 0.085, 0.096, 0.14);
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
  islands.forEach((x, i) => {
    const g = group(scene, x, 0, 0),
      accent = i ? 0x7561c6 : 0xc74b30;
    P(g, 0x5ec4db, 0, -0.65, 0, 46, 0.3, 46);
    P(g, i ? 0x969dc4 : 0xb7bd56, 0, -0.31, 0, 17.5, 0.62, 17.5);
    for (let j = 0; j < 32; j++) {
      let u = Math.sin(j * 2.4) * 14,
        v = Math.cos(j * 2.4) * 14;
      P(g, wood, u, 1, v, 0.17, 2, 0.17);
      if (i) {
        K(g, 0x307584, u, 2.75, v, 1.26, 3 + (j % 3), 1.26);
        K(g, 0x519baa, u, 3.7, v, 1, 2.9, 1);
      } else {
        S(g, j % 2 ? accent : 0xf28c2f, u, 2.75, v, 1.6, 1.62, 1.58);
        S(g, 0xf9b337, u + 0.46, 3.53, v, 1.12, 1.13, 1.17);
      }
      S(g, lamps, u * 0.88, 1 + (j % 4), v * 0.88, 0.11, 0.11, 0.11);
    }
    B(g, cream, 0, 1.57, -9, 7.6, 3.14, 6);
    for (let j = 0; j < 13; j++)
      B(
        g,
        j % 2 ? 0xb9794d : 0xb57243,
        0,
        3.14 + j * 0.14,
        -9,
        7.6 - j * 0.57,
        0.15,
        6,
      );
    B(g, wood, 0, 3.09, -9, 7.8, 0.2, 6.16);
    B(g, wood, 0, 2.58, -5.87, 2.15, 0.14, 0.38);
    B(g, wood, 2.5, 4.32, -9.8, 0.72, 2.1, 0.74);
    B(g, cream, 2.5, 5.4, -9.8, 0.89, 0.23, 0.92);
    for (let j = 0; j < 10; j++)
      B(
        g,
        j % 2 ? 0xe6bc82 : 0xf7d397,
        0,
        0.015,
        -5.49 + j * 0.88,
        2.48,
        0.04,
        0.842,
      );
    for (let j = 0; j < 48; j++) {
      let u = 3.5 + ((j * 3.724) % 7),
        v = -5.3 + ((j * 7.16) % 12);
      S(
        g,
        i ? lamps : j % 3 ? 0xff8c32 : 0xffdd62,
        j % 2 ? u : -u,
        0.12,
        v,
        0.145,
        0.13,
        0.15,
      );
    }
    for (let s of [-1, 1]) {
      B(g, wood, s * 3.71, 1.51, -5.97, 0.2, 3.1, 0.21);
      B(g, cream, s * 2, 1.65, -5.87, 0.08, 1.46, 0.12);
      B(g, cream, s * 2, 1.65, -5.87, 1.44, 0.075, 0.12);
      B(g, wood, s * 2, 0.79, -5.82, 1.7, 0.28, 0.45);
      for (let j = -2; j <= 2; j++)
        S(
          g,
          i ? 0x9c78ee : 0xff6524,
          s * 2 + 0.29 * j,
          1.03,
          -5.68,
          0.15,
          0.18,
          0.16,
        );
      for (let j = 0; j < 7; j++)
        B(g, cream, s * (4.3 + j * 0.91), 0.59, -6, 0.17, 1.18, 0.16);
      B(g, wood, s * 7, 0.76, -6, 5.75, 0.15, 0.12);
    }

    for (let s of [-1, 1]) {
      B(g, accent, s * 1.96, 4, -9, 4.65, 0.3, 7, 0, 0, -s * 0.46);
      B(g, 0x3987a4, s * 2, 1.65, -5.97, 1.44, 1.46, 0.13);
    }
    B(g, wood, 0, 1.23, -5.95, 1.7, 2.46, 0.16);
    S(g, lamps, 0.63, 1, -5.83, 0.089, 0.089, 0.089);
    houses.push({ x, z: -9, turn: 0, w: 3.8, d: 3, h: 5.35 });
  });
  const room = group(scene, 600, 0, 0);
  room.add(new T.PointLight(0xffdfb3, 23, 12));
  room.children[0].position.y = 3.3;
  for (let i = -7; i <= 7; i++)
    B(room, i % 2 ? 0xdb9965 : 0xe3ad78, 0, -0.08, i * 0.61, 10, 0.16, 0.6);
  for (let i of [-1, 1]) {
    B(room, cream, i * 5, 2, 0, 0.16, 6, 9);
    B(room, cream, 0, 2, i * 4.5, 10, 6, 0.16);
    B(room, wood, 0, 0.2, i * 4.37, 10, 0.4, 0.15);
  }
  B(room, wood, 0, 1.25, 4.37, 1.76, 2.5, 0.16);
  S(room, lamps, 0.56, 1.15, 4.25, 0.09, 0.09, 0.09);
  B(room, wood, 0, 2.15, -4.35, 2.62, 2.15, 0.14);
  for (let i of [-1, 1])
    for (let j of [-1, 1])
      B(room, 0x80cddd, i * 0.6, 2.15 + j * 0.48, -4.24, 1.1, 0.87, 0.1);
  B(room, wood, -3, 0.36, -3, 2.22, 0.73, 2.66);
  B(room, 0xfff6de, -3, 0.96, -3.84, 1.58, 0.28, 0.65);
  B(room, wood, 3, 0.55, -3, 2.6, 1.1, 1.6);
  const decor = profiles.map((p, i) => {
    const g = group(room);
    B(g, p[1], -3, 0.79, -2.64, 2.27, 0.25, 1.95);
    P(g, p[1], 0, 0.016, 0, 2.05, 0.026, 1.6);
    P(g, p[4], 0, 0.034, 0, 1.8, 0.015, 1.37);
    prop(
      g,
      ["面包", "相机", "种花", "画画", "松果", "写信", "钓鱼", "枫糖", "观星"][
        i
      ],
      3,
      1.57,
      -3,
    ).scale.setScalar(2);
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
  return (id) => decor.forEach((o, i) => (o.visible = i === id));
}
