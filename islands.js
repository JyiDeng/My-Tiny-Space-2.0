import {
  land,
  group,
  houses,
  islands,
  lamps,
  glass,
  B,
  S,
  R,
  K,
  P,
  PI,
  tau,
  sin,
  cos,
} from "./world.js";

const cedar = 0x74402b,
  cream = 0xffedc8,
  brass = 0xe7aa45,
  navy = 0x233959;
const solid = (parent) =>
  parent.traverse((o) => {
    if (o.isMesh) o.userData.building = true;
  });

function grounds(g, star) {
  // Keep a clear east to west route between the two bridgeheads.
  P(g, star ? 0x92b6ae : 0xb0c761, 0, -0.34, 0, 15.7, 0.68, 15.7);
  P(g, 0xe9c187, 0, -0.77, 0, 16.45, 1, 16.45);
  for (let j = 0; j < 31; j++) {
    const a = (j * tau) / 31,
      x = sin(a) * 14,
      z = cos(a) * 14;
    if (Math.abs(z) < 2.92) continue;
    const h = 0.8 + 0.24 * Math.abs(sin(j * 34));
    P(g, cedar, x, 1, z, 0.18, 2.4, 0.18);
    if (star) {
      for (let k = 0; k < 3; k++)
        K(
          g,
          [0x245469, 0x28778b, 0x69afaf][k],
          x,
          (2.4 + k * 1.06) * h,
          z,
          1.65 - 0.27 * k,
          3.18 * h,
          1.65 - 0.27 * k,
          0,
          j,
        );
    } else {
      for (let k = 0; k < 6; k++) {
        const angle = k * 1.618;
        R(
          g,
          [0xe76632, 0xf3ab31, 0xbe3426, 0xe98720, 0xda4724, 0xf7bb34][(j + k) % 6],
          x + sin(angle) * 0.85,
          (k === 5 ? 4.2 : 2.65 + sin(j + k) * 0.4) * h,
          z + cos(angle) * 0.85,
          1.27,
          1.44,
          1.34,
          0,
          angle,
          0.22,
        );
      }
    }
    R(g, j % 3 ? 0x978880 : 0x77888c, x * 1.141, -0.4, z * 1.141, 1.52, 0.68, 1.12, 0, a);
  }
  for (let j = 0; j < 390; j++) {
    const x = 12.5 * sin(47.32 * j + 1.9),
      z = 12.7 * cos(j * 1.9641);
    if (
      Math.abs(z) < 1.96 ||
      Math.abs(x) < 1.5 ||
      Math.hypot(x, z) > 13.4 ||
      (z < -5 && Math.abs(x) < 4.2)
    )
      continue;
    const far = Math.abs(x) > 6 || Math.abs(z) > 6;
    const ground = star ? (j % 2 ? 0x4d9497 : 0x398882) : j % 2 ? 0x58853d : 0x86a73d;
    if (far && j % 4 === 1) {
      R(g, ground, x, 0.08, z, 0.57, 0.35, 0.64, 0, j);
      R(g, star ? 0x62a496 : 0x75984d, x + 0.24, 0.17, z, 0.37, 0.46, 0.34);
      if (j % 3 === 2) R(g, star ? 0xc8b0eb : 0xf2c145, x + 0.34, 0.49, z, 0.17, 0.22, 0.19);
    } else {
      for (let i = -1; i <= 1; i++)
        K(
          g,
          ground,
          x + i * 0.105,
          0.124,
          z + 0.04 * i,
          0.066,
          0.28 + (j % 3) * 0.06,
          0.052,
          0,
          0,
          -0.38 * i,
        );
      if (!star)
        R(g, j % 2 ? 0xf29e26 : 0xe46b21, x + 0.24, 0.012, z + 0.09, 0.148, 0.018, 0.09, 0, j);
    }
  }
  // Clay and basalt stepping stones.
  for (let j = 0; j < 100; j++) {
    const x = -15 + (j % 32) * 0.96,
      z = (Math.floor(j / 32) - 1) * 0.75 + sin(j * 15) * 0.07;
    if (j > 95 || (Math.abs(x) < 1.7 && z <= 0)) continue;
    R(
      g,
      star ? (j % 3 === 1 ? 0xaabcc7 : 0xbecfcd) : j % 3 ? 0xf0cb84 : 0xe6b475,
      x,
      0.004,
      z,
      0.59,
      0.035,
      0.43,
      0,
      sin(j) * 0.3,
    );
  }
  for (let j = 0; j < 8; j++)
    B(
      g,
      star ? 0x649292 : j % 2 ? 0xe6b77e : 0xf2cd91,
      0,
      0.027,
      -5.43 + j * 0.8,
      2.41,
      0.063,
      0.778,
    );
  for (const side of [-1, 1]) {
    for (let j = 0; j < 7; j++) {
      const x = side * (4.2 + j * 0.91);
      B(g, star ? navy : cream, x, 0.58, -6, 0.15, 1.16, 0.17);
      K(g, star ? brass : cream, x, 1.24, -6, 0.139, 0.24, 0.139);
    }
    for (const y of [0.35, 0.93]) B(g, star ? navy : cedar, side * 7, y, -6, 5.78, 0.14, 0.11);
    for (let j = 0; j < 11; j++) {
      const x = side * (3.3 + j * 0.59);
      R(g, star ? 0x4a827d : 0x638d41, x, 0.32, -5.52, 0.62, 0.45, 0.5, 0, j);
      for (let k = -1; k <= 1; k++) {
        const u = x + 0.16 * k,
          v = -5.1 - 0.08 * k,
          h = 0.71 + sin(j * 5 + k) * 0.18;
        if (star) {
          R(
            g,
            [0x8268cb, 0xc097dd, 0xb3dbf1][k + 1],
            u,
            h - 0.22,
            v,
            0.125,
            h * 0.55,
            0.128,
            0,
            0,
            -0.24 * k,
          );
        } else {
          B(g, 0x557629, u, h / 2, v, 0.043, h, 0.045);
          R(g, j % 2 ? 0xffb621 : 0xf74929, u, h, v, 0.135, 0.112, 0.128);
        }
      }
    }
  }
}
function facade(g, star) {
  const ink = star ? navy : cedar,
    roof = star ? 0x374c8f : 0xae3827;
  B(g, star ? 0xc1d5e0 : cream, 0, 1.51, 0, 7.6, 3.17, 6);
  B(g, ink, 0, 0.18, 0, 7.73, 0.45, 6.1);
  B(g, ink, 0, 3.09, 0, 7.82, 0.2, 6.16);
  B(g, ink, 0, 2.52, 3.1, 2.11, 0.18, 0.31);
  B(g, star ? 0x196671 : 0x983a2a, 0, 1.22, 3.06, 1.64, 2.43, 0.16);
  for (let i = -2; i <= 2; i++) B(g, ink, i * 0.33, 1.22, 3.148, 0.017, 2.39, 0.018);
  S(g, brass, 0.54, 1.09, 3.207, 0.103, 0.103, 0.102);
  for (const side of [-1, 1]) {
    B(g, ink, side * 3.71, 1.51, 3.02, 0.22, 3.12, 0.19);
    B(g, ink, side * 0.87, 1.28, 3.09, 0.142, 2.57, 0.19);
    // Contrasting shutters, flower boxes and small house lights.
    B(g, glass, side * 2.29, 1.78, 3.036, 1.35, 1.38, 0.12);
    for (const dir of [-1, 1]) {
      B(g, ink, side * 2.29 + dir * 0.716, 1.78, 3.11, 0.1, 1.52, 0.13);
      B(g, ink, side * 2.29, 1.78 + dir * 0.71, 3.11, 1.53, 0.1, 0.13);
      for (let j = -3; j <= 3; j++)
        B(g, roof, side * 2.29 + dir * 0.935, 1.8 + j * 0.191, 3.08, 0.326, 0.17, 0.13, 0.2);
    }
    B(g, cream, side * 2.29, 1.78, 3.12, 0.076, 1.38, 0.07);
    B(g, cream, side * 2.29, 1.78, 3.12, 1.36, 0.074, 0.07);
    B(g, ink, side * 2.29, 0.87, 3.17, 1.76, 0.38, 0.44);
    B(g, brass, side * 2.29, 0.88, 3.406, 1.73, 0.05, 0.034);
    for (let j = -4; j <= 4; j++) {
      const x = side * 2.29 + 0.175 * j;
      R(g, 0x478259, x, 1.081, 3.231, 0.14, 0.134, 0.143);
      R(
        g,
        star ? (j % 2 ? 0xe8c6ff : 0x9872d6) : j % 2 ? 0xffc352 : 0xfb5035,
        x,
        1.24 + sin(3.8 * j) * 0.069,
        3.268,
        0.095,
        0.126,
        0.093,
      );
    }
    B(g, ink, side * 1.21, 2.29, 3.19, 0.09, 0.09, 0.36);
    B(g, lamps, side * 1.21, 2.08, 3.33, 0.185, 0.265, 0.184);
    K(g, ink, side * 1.21, 2.28, 3.33, 0.24, 0.24, 0.23);
    B(g, brass, side * 1.21, 1.913, 3.33, 0.244, 0.075, 0.24);
  }
  if (star) {
    for (const [y, r, c] of [
      [3.23, 4.09, navy],
      [3.42, 4.2, brass],
      [3.61, 3.96, navy],
    ])
      B(g, c, 0, y, 0, r * 2, 0.18, 6.57);
    P(g, 0x435b98, 0, 4.13, 0, 2.92, 1.3, 2.92);
    S(g, 0x295299, 0, 4.57, 0, 2.94, 2.61, 2.94);
    for (let j = 0; j < 15; j++) {
      const a = (tau * j) / 15;
      S(g, lamps, sin(a) * 2.925, 4.18, cos(a) * 2.925, 0.16, 0.27, 0.18);
    }
    for (let i = 0; i < 3; i++)
      P(g, i === 1 ? brass : navy, 0, 4.7 + 0.13 * i, 0, 3.02 - i * 0.03, 0.125, 3.02 - i * 0.03);
    const scope = group(g, 0, 5.67, 1.48);
    scope.rotation.y = -0.46;
    scope.rotation.x = -0.44;
    P(scope, brass, 0, 0, 1.65, 0.4, 4.15, 0.4, PI / 2);
    P(scope, navy, 0, 0, 3.53, 0.49, 0.5, 0.49, PI / 2);
    P(scope, brass, 0, 0, 3.81, 0.55, 0.145, 0.55, PI / 2);
    P(scope, glass, 0, 0, 3.899, 0.482, 0.055, 0.482, PI / 2);
    for (let i = 0; i < 3; i++)
      B(g, brass, 0, 1.86, 3.185, 0.15, 0.61, 0.042, 0, 0, (PI * i) / 3);
  } else {
    for (let j = 0; j < 13; j++)
      B(g, j % 2 ? 0xac6239 : 0xb1663a, 0, 3.19 + j * 0.144, 0, 7.61 - j * 0.57, 0.16, 6.01);
    for (const side of [-1, 1]) {
      B(g, roof, side * 2.09, 4, 0, 4.78, 0.31, 7, 0, 0, -side * 0.484);
      B(g, cedar, side * 2.061, 3.91, 3.49, 4.74, 0.24, 0.19, 0, 0, -side * 0.484);
      for (let j = -5; j <= 5; j++)
        B(g, 0xd45329, side * 2.09, 4.151, 0.645 * j, 4.78, 0.062, 0.11, 0, 0, -side * 0.484);
    }
    B(g, 0xb6603d, 2.5, 4.36, -1, 0.74, 2.1, 0.79);
    B(g, cream, 2.5, 5.4, -1, 0.89, 0.22, 0.92);
    for (let j = -4; j <= 4; j++)
      B(g, j % 2 ? cream : 0xcb4221, j * 0.3, 2.92, 3.41, 0.305, 0.138, 0.89, 0.38);
    for (let i = -2; i <= 2; i++)
      R(g, 0xfaae2e, sin(i * 0.63) * 0.14, 1.97, 3.176, 0.068, 0.213, 0.045, 0, 0, -i * 0.63);
    S(g, glass, 0, 3.87, 3.05, 0.47, 0.47, 0.055);
    for (let j = 0; j < 12; j++)
      B(
        g,
        cream,
        0.46 * sin((j * PI) / 6),
        3.87 + 0.46 * cos((j * PI) / 6),
        3.08,
        0.23,
        0.084,
        0.06,
        0,
        0,
        (-j * PI) / 6,
      );
  }
  solid(g);
}
export function cottages() {
  islands.forEach((x, i) => {
    const g = group(land, x, 0, 0);
    grounds(g, !!i);
    facade(group(g, 0, 0, -9), !!i);
    houses.push({ x, z: -9, turn: 0, w: 3.8, d: 3, h: i ? 8.3 : 5.57, eave: 3.09 });
  });
}
