import * as T from "three";
import {
  scene,
  land,
  V,
  C,
  rand,
  pick,
  PI,
  tau,
  sin,
  cos,
  max,
  min,
  abs,
  road,
  lake,
  height,
  snow,
  free,
  block,
  houses,
  group,
  R,
  S,
  K,
  P,
  B,
  glass,
  lamps,
  bake,
  terrain,
} from "./world.js";
const wood = 0x76432c,
  dark = 0x472d29,
  cream = 0xffedc7,
  iron = 0x29434a;
function planter(p, x, y, z, w) {
  B(p, wood, x, y, z, w, 0.23, 0.32);
  for (let i = 0; i < 9; i++) {
    let u = x + (rand() - 0.5) * w;
    R(p, 0x46853f, u, y + 0.17, z, 0.16, 0.13, 0.16);
    R(
      p,
      pick([0xff4051, 0xff8967, 0xffe7ba]),
      u,
      y + 0.3,
      z + 0.07,
      0.095,
      0.11,
      0.1,
    );
  }
}
function chalet(x, z, turn, n, cafe = false) {
  let y = height(x, z),
    p = group(land, x, y, z);
  p.rotation.y = turn;
  let h = n * 2.96,
    w = 7.6,
    roof = pick([0xb8482c, 0xd46032, 0x336475, 0xa63729]),
    trim = pick([0x24766f, 0x387181, 0x994331]),
    wall = pick([0xffe4ae, 0xfff0ce, 0xfac385, 0xffd4aa]);
  let side = abs(sin(turn)) > 0.5;
  block(x, z, side ? 3.36 : 4, side ? 4 : 3.36);
  houses.push({
    x,
    z,
    turn,
    cafe,
    w: side ? 3 : 3.8,
    d: side ? 3.8 : 3,
    h: y + h + 2.8,
  });
  B(p, wall, 0, h / 2 - 0.15, 0, w, h + 0.3, 6);
  B(p, 0x947a68, 0, 0.2, 0, w + 0.18, 0.62, 6.18);
  for (let i of [-1, 1]) {
    for (let j of [-1, 1]) B(p, wood, i * 3.74, h / 2, j * 2.97, 0.23, h, 0.23);
    B(p, dark, i * 2.14, h + 1.08, 0, 5.16, 0.28, 7.5, 0, 0, -i * 0.55);
    for (let j = 0; j < 12; j++)
      B(
        p,
        roof,
        i * (0.205 + j * 0.365),
        h + 2.46 - j * 0.224,
        0,
        0.52,
        0.18,
        7.44,
        0.0,
        0,
        -i * 0.47,
      );
    for (let j = 0; j < 17; j++)
      B(
        p,
        roof,
        i * 2.18,
        h + 1.26,
        j * 0.45 - 3.6,
        5.08,
        0.105,
        0.07,
        0,
        0,
        -i * 0.55,
      );
  }
  for (let j = 0; j < 12; j++)
    B(p, wood, 0, h + 0.1 + j * 0.193, 0, 7.7 - j * 0.64, 0.18, 6.01);
  B(p, dark, 0, h + 2.59, 0, 0.26, 0.23, 7.6);
  B(p, 0xb26b4d, 2.44, h + 1.96, -1.48, 0.74, 2.75, 0.8);
  B(p, cream, 2.44, h + 3.33, -1.48, 0.89, 0.2, 0.94);
  function windowAt(q, u, y, v, shutters = true) {
    B(q, cream, u, y, v, 1.48, 1.68, 0.14);
    B(q, glass, u, y, v + 0.09, 1.23, 1.46, 0.06);
    B(q, cream, u, y, v + 0.14, 0.07, 1.46, 0.07);
    B(q, cream, u, y + 0.14, v + 0.14, 1.32, 0.065, 0.06);
    if (shutters)
      for (let i of [-1, 1]) {
        B(q, trim, u + i * 0.97, y, v + 0.05, 0.43, 1.58, 0.11);
        for (let j of [-0.58, 0.58])
          B(q, dark, u + i * 0.97, y + j, v + 0.13, 0.42, 0.055, 0.048);
      }
    planter(q, u, y - 0.83, v + 0.24, 1.64);
  }
  for (let j = 0; j < n; j++) {
    B(p, wood, 0, j * 2.96 + 2.91, 0, 7.84, 0.2, 6.22);
    for (let i of [-1, 1]) {
      windowAt(p, 2.34 * i, 1.67 + j * 2.96, 3.04);
      let q = group(p);
      q.rotation.y = (i * PI) / 2;
      for (let k of [-1, 1])
        windowAt(q, k * 1.49, 1.67 + j * 2.96, 3.82, false);
    }
    if (j > 0) windowAt(p, 0, 1.67 + j * 2.96, 3.04, false);
  }
  B(p, wood, 0, 1.2, 3, 1.92, 2.56, 0.24);
  B(p, trim, 0, 1.16, 3.13, 1.65, 2.4, 0.12);
  B(p, glass, 0, 1.73, 3.21, 1, 0.86, 0.04);
  S(p, 0xffb64a, 0.51, 1, 3.24, 0.07, 0.07, 0.07);
  B(p, 0xb49b82, 0, 0.085, 3.38, 2.18, 0.24, 0.74);
  if (cafe)
    for (let j = 0; j < 17; j++) {
      let c = j % 2 ? cream : 0xe14336;
      B(p, c, (j - 8) * 0.44, 2.95, 3.81, 0.444, 0.1, 1.74, 0.27);
      B(p, c, (j - 8) * 0.44, 2.58, 4.63, 0.444, 0.33, 0.1);
    }
}
function tree(x, z, s, fir) {
  let y = height(x, z),
    white = snow(x, z) > 0.52;
  block(x, z, 0.21 * s);
  P(land, wood, x, y + 1.27 * s, z, 0.2 * s, 3.3 * s, 0.2 * s);
  if (fir || white) {
    let shade = pick([0x206450, 0x28775b, 0x195146, 0x38805a]);
    for (let j = 0; j < 4; j++) {
      let a = s * (1.62 - j * 0.255),
        b = y + (2.15 + j * 1.04) * s;
      K(land, shade, x, b, z, a, s * 2.85, a, 0, j);
      if (white)
        K(
          land,
          0xecf8ff,
          x,
          b + s * 0.32,
          z,
          a * 0.91,
          s * 2.52,
          a * 0.91,
          0,
          j,
        );
    }
  } else {
    let palette = pick([
      [0x559930, 0x94c438, 0xbad443],
      [0x32863c, 0x5baf35, 0x9acc31],
      [0xdf6c38, 0xff9747, 0xffb437],
      [0x358651, 0x69b741, 0x8dc941],
    ]);
    for (let j = 0; j < 13; j++) {
      let a = j * 2.4,
        r = (j < 8 ? 1.25 : 0.62) * s;
      R(
        land,
        palette[j < 5 ? 0 : j < 10 ? 1 : 2],
        x + r * cos(a),
        y + s * (2.93 + j * 0.154 + rand() * 0.37),
        z + r * sin(a),
        1.33 * s,
        1.22 * s,
        1.35 * s,
        a,
        a,
      );
    }
  }
}
function lamp(x, z) {
  let p = group(land, x, height(x, z), z);
  block(x, z, 0.15);
  P(p, iron, 0, 1.55, 0, 0.072, 3.1, 0.072);
  P(p, iron, 0, 0.34, 0, 0.155, 0.76, 0.155);
  for (let y of [2.78, 3.45]) B(p, iron, 0, y, 0, 0.53, 0.11, 0.53);
  B(p, lamps, 0, 3.12, 0, 0.38, 0.62, 0.38);
  K(p, iron, 0, 3.66, 0, 0.46, 0.36, 0.46);
  for (let i of [-0.21, 0.21])
    for (let j of [-0.21, 0.21]) B(p, iron, i, 3.13, j, 0.045, 0.62, 0.045);
  const light = new T.Mesh(new T.PlaneGeometry(3, 3), glow);
  light.position.set(x, height(x, z) + 3.12, z);
  scene.add(light);
  halos.push(light);
}
const glow = new T.ShaderMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    uniforms: { power: { value: 1 } },
    vertexShader:
      "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*(modelViewMatrix*vec4(0.,0.,0.,1.)+vec4(position,0.));}",
    fragmentShader:
      "varying vec2 v;uniform float power;void main(){gl_FragColor=vec4(1.,.6,.17,power*pow(max(0.,1.-length(v-.5)*2.),3.));}",
  }),
  halos = [];
const bulbs = Array.from({ length: 3 }, () => {
  let b = new T.PointLight(0xffb353, 0, 10, 1.8);
  scene.add(b);
  return b;
});
export function nightlights(day, focus) {
  if (day < 1)
    halos.sort(
      (a, b) =>
        a.position.distanceToSquared(focus) -
        b.position.distanceToSquared(focus),
    );
  bulbs.forEach((b, i) => {
    b.position.copy(halos[i].position);
    b.position.y -= 0.5;
    b.intensity = (1 - day) * 14;
  });
  glow.uniforms.power.value = 1 - day;
  for (let h of halos) h.visible = day < 0.95;
}
function fence(x, z, n, angle = 0) {
  let p = group(land, x, height(x, z), z);
  p.rotation.y = angle;
  for (let j = 0; j <= n; j++) {
    B(p, wood, j * 1.6, 0.48, 0, 0.15, 1.18, 0.15);
    if (j < n) {
      for (let y of [0.36, 0.86])
        B(p, 0xae6d37, j * 1.6 + 0.8, y, 0, 1.6, 0.14, 0.11);
      block(
        x + (j + 0.5) * 1.6 * cos(angle),
        z - (j + 0.5) * 1.6 * sin(angle),
        abs(cos(angle)) * 0.8 + 0.06,
        abs(sin(angle)) * 0.8 + 0.06,
      );
    }
  }
}
function blooms() {
  let verts = [],
    cols = [];
  function tri(x, y, z, w, h, c, dx, dz) {
    verts.push(
      x - w,
      y,
      z - w * 0.4,
      x + w,
      y,
      z + w * 0.4,
      x + dx,
      y + h,
      z + dz,
    );
    for (let k = 0; k < 3; k++) cols.push(c.r, c.g, c.b);
  }
  for (let i = 0; i < 43000; i++) {
    let x = (rand() - 0.5) * 155,
      z = (rand() - 0.5) * 151;
    if (i < 12000) {
      x *= 0.24;
      z *= 0.27;
    }
    if (
      lake(x, z) < 1.04 ||
      snow(x, z) > 0.35 ||
      road(x, z) < 2.28 ||
      !free(x, z)
    )
      continue;
    let y = height(x, z) - 0.04,
      h = 0.13 + rand() * 0.24,
      c = new C(pick([0xa3cf35, 0x6ca82b, 0x86bd36, 0xd3dc44]));
    for (let j = -1; j < 2; j++)
      tri(x, y, z, 0.047, h * (1 - rand() * 0.35), c, j * 0.12, rand() * 0.14);
    if (rand() < 0.22) {
      let col = new C(pick([0xfffbea, 0xffb218, 0xff6679, 0xfffbee, 0xaf87ff]));
      for (let k = 0; k < 4; k++)
        tri(
          x,
          y + h,
          z,
          0.066,
          0.089,
          col,
          0.119 * cos(k * 1.57),
          0.109 * sin(k * 1.57),
        );
    }
  }
  let g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(cols, 3));
  g.computeVertexNormals();
  let o = new T.Mesh(
    g,
    new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true }),
  );
  o.receiveShadow = true;
  scene.add(o);
}
export function town() {
  terrain();
  chalet(-8.9, 1, PI / 2, 2, true);
  chalet(9.4, 1, -PI / 2, 2);
  for (let sign of [-1, 1]) {
    for (let x of [18, 38]) chalet(x * sign, 1, 0, x === 18 ? 3 : 2, true);
    for (let x of [9, 19, 39]) chalet(x * sign, 17, PI, 2, true);
    for (let z of [25, 30 + 15]) chalet(8.6 * sign, z, (-sign * PI) / 2, 2);
    for (let x of [19, 39]) chalet(x * sign, 29, 0, 3);
    chalet(19 * sign, 45, PI, 1);
    fence(sign * 3, -6, 5, sign === 1 ? 0 : PI);
    for (let z of [-4.6, 6.2, 18, 33, 41]) lamp(2.85 * sign, z);
    for (let x of [14, 27, 36]) lamp(sign * x, 11.8);
    for (let z of [12.7, 20, 32.6, 41, 51]) tree(sign * 4.4, z, 1.13, false);
    tree(sign * 5.25, -4.86, 1.23, false);
  }
  for (let i = 0; i < 19; i++) {
    let x = (i - 9) * 0.46,
      y = 5.03 + x * x * 0.056;
    B(land, wood, x, y, -2, 0.49, 0.029, 0.035, 0, 0, x * 0.11);
    K(
      land,
      [0xf95c47, 0xffcc43, 0x27bbae, 0xfff8db][i % 4],
      x,
      y - 0.21,
      -2,
      0.226,
      0.44,
      0.043,
      0,
      0,
      PI,
    );
  }
  for (let i = 0; i < 1540; i++) {
    let x = rand() * 202 - 101,
      z = rand() * 202 - 101;
    if (
      lake(x, z) < 1.13 ||
      road(x, z) < 3.8 ||
      (max(abs(x), abs(z)) < 42 && z > -9) ||
      (abs(x - 62) < 5 && abs(z + 31) < 6)
    )
      continue;
    tree(x, z, 0.55 + rand() * 1.23, rand() < 0.74);
  }
  for (let i = 0; i < 1320; i++) {
    let x = rand() * 130 - 65,
      z = rand() * 138 - 76;
    if (road(x, z) < 2.7 || lake(x, z) < 1.025 || !free(x, z)) continue;
    let r = 0.23 + rand() * 0.52;
    R(
      land,
      snow(x, z) > 0.4 ? 0xedfaff : pick([0x508b27, 0x77ad29, 0x85c236]),
      x,
      height(x, z),
      z,
      r,
      r * 0.8,
      r,
      0,
      x,
    );
  }
  for (let i = 0; i < 430; i++) {
    let a = rand() * tau,
      r = 0.99 + rand() * 0.083,
      x = 43 * r * sin(a),
      z = 30 * r * cos(a) - 39,
      s = rand() * 0.75 + 0.12;
    if (abs(x) < 3) continue;
    R(
      land,
      pick([0x938b7a, 0xb4b19e, 0x847974]),
      x,
      height(x, z) - 0.07,
      z,
      s,
      s * 0.68,
      s * 0.9,
      0,
      a,
    );
    if (s > 0.46) block(x, z, s * 0.68);
  }
  for (let j of [-1, 1])
    for (let i = 0; i < 6; i++) {
      let x = j * (3.42 + rand() * 0.64),
        z = i * 1.32 - 3.8;
      planter(land, x, height(x, z) + 0.16, z, 1.22);
      block(x, z, 0.61, 0.2);
    }
  // Clusters of small leaves soften the outline of the street trees.
  for (let side of [-1, 1])
    for (let j = 0; j < 128; j++) {
      let a = j * 2.4,
        t = rand() * 2 - 1,
        r = 2.55 * Math.sqrt(1 - t * t);
      R(
        land,
        pick(
          side < 0
            ? [0x69a136, 0x99c53b, 0xbfda52]
            : [0xe87a35, 0xff9743, 0xfeb34b],
        ),
        5.25 * side + r * cos(a),
        5.12 + t * 2.15,
        -4.86 + r * sin(a),
        0.44,
        0.4,
        0.53,
        a,
        t,
      );
    }
  for (let side of [-1, 1]) {
    const cx = 115 * side,
      cz = -42 * side;
    for (let row of [-1, 1]) {
      for (let dx of [-12, 0, 12]) {
        chalet(
          cx + dx,
          cz + row * 9,
          row > 0 ? PI : 0,
          side > 0 ? 2 : 1,
          dx === 0,
        );
        lamp(cx + dx + 3, cz + row * 3);
      }
      for (let i = -4; i <= 4; i++) {
        const x = cx + i * 4,
          z = cz + row * 16;
        tree(x, z, 0.85, side > 0);
        if (side < 0)
          for (let j = 0; j < 7; j++)
            S(
              land,
              0xe34424,
              x + 1.35 * cos(j),
              height(x, z) + 2.6 + 0.4 * sin(j * 4),
              z + 1.35 * sin(j),
              0.21,
              0.23,
              0.21,
            );
      }
    }
  }
  for (let i = 0; i < 1250; i++) {
    let x = rand() * 312 - 156,
      z = rand() * 312 - 156;
    if (
      max(abs(x), abs(z)) < 102 ||
      road(x, z) < 4 ||
      Math.hypot(abs(x) - 115, abs(z) - 42) < 26
    )
      continue;
    tree(x, z, 0.65 + rand(), x > 0 || z < 0);
  }
  blooms();
  bake();
}
