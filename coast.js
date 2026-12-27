import { cottages } from "./islands.js";
import * as T from "three";
import {
  block,
  land,
  keepOpaque,
  scene,
  group,
  B,
  P,
  R,
  S,
  K,
  lamps,
  glass,
  cos,
  sin,
  PI,
  tau,
  clamp,
  crossings,
  islets,
} from "./world.js";

const pine = 0x167469,
  brass = 0xffbf52,
  red = 0xc64834,
  ivory = 0xffefd0,
  cedar = 0x835337;
const fogBanks = [],
  flags = [],
  lights = [],
  signals = [];
let water, ship, mail, beam;
function lightpost(parent, x, z, high = 2.8) {
  const g = group(parent, x, 0, z);
  P(g, cedar, 0, high / 2, 0, 0.105, high, 0.105);
  P(g, brass, 0, high - 0.15, 0, 0.135, 0.08, 0.135);
  B(g, pine, 0, high, 0, 0.62, 0.12, 0.62);
  B(g, lamps, 0, high + 0.33, 0, 0.38, 0.6, 0.38);
  for (const s of [-1, 1])
    for (const t of [-1, 1]) P(g, cedar, s * 0.21, high + 0.3, t * 0.21, 0.025, 0.6, 0.025);
  K(g, pine, 0, high + 0.75, 0, 0.5, 0.3, 0.5);
  S(g, brass, 0, high + 0.98, 0, 0.08, 0.11, 0.08);
  return g;
}
function bellgate(x, lock) {
  const g = group(land, x, 0, 0);
  for (const s of [-1, 1]) {
    block(x, 2.23 * s, 0.19);
    P(g, cedar, 0, 2.1, 2.23 * s, 0.19, 4.2, 0.19);
    P(g, brass, 0, 1.72, 2.23 * s, 0.21, 0.17, 0.21);
    P(g, pine, 0, 3.6, 2.23 * s, 0.29, 0.28, 0.29);
  }
  B(g, pine, 0, 4, 0, 0.47, 0.29, 5.7);
  B(g, brass, 0, 4.19, 0, 0.56, 0.1, 6);
  for (let i = -3; i <= 3; i++) {
    const y = 3.55 + 0.2 * cos(2 * i);
    P(g, cedar, 0, (4 + y) / 2, 0.55 * i, 0.016, 4 - y, 0.016);
    K(g, brass, 0, y, 0.55 * i, 0.155, 0.25, 0.155);
    S(g, cedar, 0, y - 0.15, 0.55 * i, 0.047, 0.047, 0.047);
    B(g, i % 2 ? red : ivory, 0, y - 0.37, 0.55 * i, 0.036, 0.35, 0.132, 0.17);
  }
  if (!lock) return;
  const seal = group(scene, x, 0, 0);
  B(seal, red, 0, 1, 0, 0.15, 0.21, 4.45);
  for (let j = -3; j <= 3; j++) B(seal, ivory, -0.084, 1, 0.62 * j, 0.02, 0.21, 0.25, 0.31);
  B(seal, pine, -0.08, 1.25, 0, 0.1, 1, 1.34);
  B(seal, brass, -0.142, 1.17, 0, 0.08, 0.37, 0.47);
  P(seal, brass, -0.15, 1.38, 0, 0.171, 0.05, 0.171, 0, 0, PI / 2);
  S(seal, cedar, -0.2, 1.17, 0, 0.031, 0.09, 0.046);
  const mist = group(seal, 4, 0, 0);
  const mat = new T.MeshBasicMaterial({
    color: 0xb4d6e5,
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
  });
  for (let i = 0; i < 12; i++)
    S(
      mist,
      mat,
      Math.cos(i * 5) * 2,
      1.3 + 1.8 * sin(i * 1.6),
      i * 2 - 11,
      2.8,
      2.8 + Math.cos(i * 0.6),
      3.4,
    );
  fogBanks.push({ seal, mist });
}
function makeSea() {
  water = new T.ShaderMaterial({
    uniforms: { t: { value: 0 }, brightness: { value: 1 } },
    vertexShader: `varying vec3 w; void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader: `varying vec3 w; uniform float t;uniform float brightness;
    void main(){
      float d=length(cameraPosition-w);
      float sea=sin(w.x*.12+t*.38)+cos(w.z*.09-w.x*.06)+sin(w.z*.48+t*.4)*.38;
      float waves=sin(3.2*w.x+sin(w.z*2.+t)+t*1.75)+sin(4.*w.z+sin(2.*w.x+t*.8)+t*.85);
      float coast=1000.;
      for(int i=0;i<5;i++){float island=i==0?202.:i==1?260.:i==2?310.:i==3?360.:435.;
        float radius=i==0||i==2?8.:i==4?12.5:15.4;
        coast=min(coast,length(w.xz-vec2(island,0.))-radius);}
      vec3 c=mix(vec3(.015,.27,.41),vec3(.065,.68,.68),clamp(.32+sea*.12+.46*(1.-smoothstep(0.,10.,coast)),0.,1.));
      float foam=smoothstep(1.8,2.,waves)*.46+(1.-smoothstep(.6,1.8,coast+.36*waves))*.43;
      c=mix(c,vec3(.82,.99,.94),foam);
      c=mix(c,vec3(.65,.84,.93),smoothstep(39.,154.,d));
      gl_FragColor=vec4(c*brightness,1.);
      #include <colorspace_fragment>
    }`,
  });
  const ocean = new T.Mesh(new T.PlaneGeometry(730, 950), water);
  ocean.position.set(516, -0.48, 0);
  ocean.rotation.x = -PI / 2;
  scene.add(ocean);
}
function lighthouse() {
  const tower = group(land, 435, 0, -5.4);
  for (let i = 0; i < 7; i++) {
    const r = 2.28 - 0.14 * i;
    P(tower, i % 2 === 1 ? red : ivory, 0, 0.56 + i * 1.12, 0, r, 1.124, r);
    if (i % 2 === 0)
      for (let j = 0; j < 4; j++)
        if (i || j)
          B(
            tower,
            glass,
            Math.sin((j * PI) / 2) * r,
            0.56 + i * 1.12,
            Math.cos((j * PI) / 2) * r,
            0.45,
            0.71,
            0.085,
            0,
            (j * PI) / 2,
          );
  }
  for (const [h, r, c] of [
    [7.95, 2.24, pine],
    [8.13, 2.29, brass],
    [10.52, 1.96, pine],
  ])
    P(tower, c, 0, h, 0, r, 0.21, r);
  P(tower, lamps, 0, 9.29, 0, 1.35, 2.2, 1.35);
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12;
    P(tower, pine, sin(a) * 1.35, 9.32, cos(a) * 1.35, 0.067, 2.29, 0.067);
    P(tower, cedar, sin(a) * 2.15, 8.65, cos(a) * 2.15, 0.048, 1, 0.048);
    B(
      tower,
      cedar,
      sin(a + 0.26) * 2.08,
      9.18,
      cos(a + 0.26) * 2.08,
      1.14,
      0.081,
      0.09,
      0,
      a + 0.26,
    );
  }
  K(tower, red, 0, 11.22, 0, 2.08, 1.4, 2.08);
  P(tower, brass, 0, 12, 0, 0.05, 1.35, 0.05);
  S(tower, brass, 0, 12.81, 0, 0.21, 0.21, 0.21);
  keepOpaque(tower);
  beam = group(scene, 435, 9.29, -5.4);
  const mat = new T.MeshBasicMaterial({
    color: 0xffe6a3,
    transparent: true,
    opacity: 0.13,
    depthWrite: false,
  });
  K(beam, mat, 14, 0, 0, 3.6, 29, 3.6, 0, 0, PI / 2);
  const spot = new T.SpotLight(0xffdf97, 90, 42, 0.24, 0.6, 1.4);
  beam.add(spot, spot.target);
  spot.target.position.set(25, -10, 0);
}
function quay() {
  ship = group(scene, 0, 0.15, -25);
  S(ship, pine, 0, 0.38, 0, 4.5, 0.88, 1.66);
  S(ship, ivory, 0, 0.69, 0, 4.34, 0.67, 1.63);
  S(ship, cedar, 0, 1.02, 0, 4.14, 0.38, 1.47);
  B(ship, ivory, 0.26, 1.98, 0, 5.2, 1.5, 2.38);
  B(ship, red, 0.26, 2.71, 0, 5.69, 0.16, 2.64);
  B(ship, pine, -1.05, 3.18, 0, 1.96, 1, 1.94);
  B(ship, cedar, -1.05, 3.69, 0, 2.23, 0.2, 2.24);
  P(ship, pine, 1.1, 3.36, 0, 0.36, 1.5, 0.36);
  P(ship, brass, 1.1, 4.08, 0, 0.41, 0.17, 0.41);
  P(ship, cedar, -1.5, 4.42, 0, 0.036, 1.4, 0.036);
  B(ship, red, -0.98, 4.86, 0, 1.06, 0.48, 0.064);
  for (const side of [-1, 1]) {
    for (let j = -2; j <= 2; j++)
      B(ship, lamps, 0.27 + j * 0.95, 2.04, 1.2 * side, 0.71, 0.75, 0.04);
    for (let j = 0; j < 2; j++)
      B(ship, lamps, -1.46 + j * 0.8, 3.16, 0.98 * side, 0.55, 0.58, 0.05);
    for (const x of [-2.9, 2.9]) P(ship, red, x, 1.16, 1.13 * side, 0.34, 0.18, 0.34, PI / 2);
  }
  for (let i = 0; i < 6; i++)
    lights.push(lightpost(scene, (i % 2 ? 1 : -1) * 1.53, -10 - 3 * Math.floor(i / 2), 1.8));
  mail = group(scene, 1.04, 0.23, -17.12);
  P(mail, pine, 0, 0.61, 0, 0.08, 1.22, 0.08);
  B(mail, red, 0, 1.13, 0, 0.63, 0.47, 0.44);
  B(mail, brass, 0, 1.37, 0, 0.71, 0.08, 0.56);
  B(mail, ivory, 0, 1.12, 0.23, 0.35, 0.2, 0.02);
  S(mail, red, 0, 1.14, 0.25, 0.05, 0.05, 0.01);
  const letter = group(mail, 0, 1.69, 0);
  B(letter, ivory, 0, 0, 0, 0.63, 0.4, 0.062);
  for (const s of [-1, 1])
    B(letter, brass, s * 0.138, 0.082, 0.035, 0.34, 0.024, 0.022, 0, 0, s * 0.56);
  S(letter, red, 0, -0.01, 0.04, 0.074, 0.074, 0.022);
  flags.push(letter);
}
// Low dune plants leave a clear strip between the two ends of each bridge.
function shore(x, r) {
  const base = group(land, x, 0, 0);
  for (let i = 0; i < 135; i++) {
    const angle = i * 2.39996,
      rad = (0.53 + 0.4 * Math.abs(sin(i * 23.1))) * r;
    const u = cos(angle) * rad,
      v = sin(angle) * rad;
    if (Math.abs(v) < 2.47 || (x === 435 && Math.hypot(u, v + 5.4) < 3.35)) continue;
    if (i % 4 === 1) {
      for (let k = -2; k <= 2; k++)
        K(
          base,
          k % 2 ? 0x5b986e : 0x86ac4f,
          u + 0.118 * k,
          0.18,
          v + sin(k) * 0.18,
          0.077,
          0.49 + cos(i * k) * 0.24,
          0.041,
          0.17 * k,
          i,
          -0.23 * k,
        );
      if (i % 5 === 1) {
        P(base, 0x9c7c40, u, 0.43, v, 0.023, 0.86, 0.023, 0, 0, -0.15);
        R(base, 0xe9a84b, u + 0.075, 0.87, v, 0.09, 0.22, 0.094, 0, 0, -0.35);
      }
    } else if (i % 5 === 2) {
      R(base, i % 3 ? 0xd6ac78 : 0xc57c5d, u, 0.018, v, 0.28, 0.065, 0.21, 0, i);
      R(base, 0xffe6be, u + 0.3, 0.023, v + 0.18, 0.103, 0.063, 0.124);
    } else if (i % 3 === 1) {
      R(base, 0x96b067, u, 0.12, v, 0.48, 0.25, 0.39);
      for (let k = -2; k <= 2; k++)
        R(
          base,
          x === 310 ? 0xec8c82 : 0xfcebc4,
          u + 0.12 * k,
          0.337 + sin(i + k) * 0.085,
          v + 0.13 * sin(k),
          0.062,
          0.092,
          0.08,
        );
    }
  }
  if (x === 202) {
    // Small streamers in the wind at the chime shrine.
    for (let k = 0; k < 7; k++) {
      const u = -3.6 + k * 1.2;
      P(base, cedar, u, 0.79, -5.4, 0.063, 1.58, 0.063);
      for (let s = 0; s < 6; s++) {
        const a = s * 0.19,
          h = 1.52 + sin(s * 0.52 + k) * 0.074;
        B(
          base,
          k % 2 ? red : pine,
          u + a,
          h,
          -5.4 + cos(s) * 0.039,
          0.203,
          0.23,
          0.032,
          0,
          0.16,
          -0.04,
        );
        if (s % 2 === 0)
          B(base, brass, u + a, h, -5.365 + cos(s) * 0.039, 0.055, 0.067, 0.02, 0, 0, 0.75);
      }
    }
  }
  if (x === 310) {
    for (const s of [-1, 1])
      for (let k = 0; k < 3; k++) {
        const u = s * (2.3 + k * 0.43),
          v = -3.27 - 0.43 * k;
        R(base, k === 1 ? 0xbb706b : 0xd8907a, u, 0.38, v, 0.39, 0.71, 0.4, 0.3, 0, s * 0.21);
        for (let j = 0; j < 4; j++)
          R(
            base,
            j % 2 ? 0xffba83 : 0xff8e81,
            u + sin(j * 3.7) * 0.38,
            0.78 + cos(j * 2.4) * 0.25,
            v + 0.23 * sin(2 * j),
            0.103,
            0.52,
            0.135,
            0.03,
            0,
            -sin(j * 3.7) * 0.6,
          );
      }
  }
  if (x === 435) {
    const gate = group(base, 0, 0, -3.19);
    B(gate, cedar, 0, 1.12, -0.04, 1.54, 2.32, 0.19);
    B(gate, pine, 0, 1.09, 0.058, 1.26, 2.24, 0.055);
    for (let j = -2; j <= 2; j++) B(gate, 0x155054, j * 0.256, 1.12, 0.091, 0.023, 2.22, 0.019);
    S(gate, brass, 0.45, 1, 0.12, 0.091, 0.091, 0.093);
    P(gate, brass, 0, 1.65, 0.11, 0.32, 0.055, 0.32, PI / 2);
    P(gate, glass, 0, 1.65, 0.158, 0.25, 0.049, 0.25, PI / 2);
    B(gate, pine, 0, 2.36, 0.08, 2, 0.14, 0.68, 0.17);
    for (const side of [-1, 1]) {
      B(gate, cedar, side * 0.96, 1.73, -0.064, 0.06, 0.086, 0.4);
      B(gate, lamps, side * 0.96, 1.57, 0.09, 0.22, 0.29, 0.17);
      K(gate, brass, side * 0.96, 1.8, 0.09, 0.23, 0.19, 0.22);
    }
    for (let j = 0; j < 3; j++)
      B(
        gate,
        j === 0 ? cedar : 0x958072,
        0,
        0.21 - j * 0.085,
        0.06 + j * 0.15,
        1.87 + j * 0.2,
        0.11,
        0.4 + j * 0.12,
      );
    keepOpaque(gate);
    for (let j = 0; j < 14; j++) {
      const a = j * 0.26 + 0.02;
      if (Math.abs(sin(a)) < 0.5) continue;
      for (const side of [-1, 1]) {
        const u = side * 3.1 * sin(a),
          v = 3.15 * cos(a) - 5.4;
        R(base, j % 2 ? 0x6e7978 : 0xa78d7b, u, 0.21, v, 0.55, 0.57, 0.51, 0.12, j);
      }
    }
    // The path bends around the front of the lightkeeper's garden.
    for (let j = 0; j < 44; j++) {
      const u = (j % 14) * 0.84 - 11,
        v = (Math.floor(j / 14) - 1) * 0.71;
      if (j > 41) continue;
      R(
        base,
        j % 3 ? 0xe4b97d : 0xf0c982,
        u,
        0.01,
        v + sin(j * 27) * 0.12,
        0.55,
        0.038,
        0.38,
        0.02,
        j,
      );
    }
    for (const side of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        const u = side * (4.3 + j * 1.3),
          v = -3.23 - 0.16 * j;
        P(base, cedar, u, 0.57, v, 0.112, 1.2, 0.112);
        P(base, brass, u, 1.12, v, 0.126, 0.087, 0.126);
        if (j === 3) continue;
        for (let n = 0; n < 5; n++)
          B(
            base,
            0xa1754c,
            u + side * (n + 0.5) * 0.26,
            0.89 - 0.22 * sin(((n + 0.5) * PI) / 5),
            v - 0.03 * n,
            0.29,
            0.049,
            0.048,
            0,
            side * 0.13,
            -0.47 * side * cos(((n + 0.5) * PI) / 5),
          );
      }
    }
  }
}
function oldRoute() {
  const kiosk = group(land, -117.69, 6, 39.59);
  block(-117.69, 39.59, 1.27, 0.57);
  for (const side of [-1, 1]) {
    B(kiosk, cedar, side * 1.09, 1.21, 0, 0.134, 2.43, 0.136);
    B(kiosk, red, side * 0.61, 2.68, 0, 1.67, 0.18, 1.5, 0, 0, -side * 0.3);
    B(kiosk, ivory, side * 1, 0.46, 0, 0.12, 0.92, 0.96);
  }
  B(kiosk, cedar, 0, 0.9, 0, 2.4, 0.15, 1.04);
  for (let i = -1; i <= 1; i++) {
    B(kiosk, ivory, i * 0.48, 0.997, 0, 0.43, 0.038, 0.36);
    B(kiosk, red, i * 0.48, 1.061, 0, 0.36, 0.12, 0.34);
    P(kiosk, cedar, i * 0.48, 1.23, 0, 0.075, 0.34, 0.075);
    S(kiosk, brass, i * 0.48, 1.39, 0, 0.145, 0.114, 0.141);
  }
  B(kiosk, pine, 0, 2, 0, 1.87, 0.52, 0.14);
  for (let i = -1; i <= 1; i++) S(kiosk, brass, i * 0.43, 2, 0.079, 0.139, 0.155, 0.07);
  keepOpaque(kiosk);
  const pole = group(land, 112.1, 15, -44.82);
  for (const side of [-1, 1]) {
    P(pole, cedar, side * 1.68, 1.6, 0, 0.115, 3.2, 0.115);
    block(112.1 + side * 1.68, -44.82, 0.15);
  }
  B(pole, cedar, 0, 3.09, 0, 4.46, 0.24, 0.23);
  B(pole, 0xdcefff, 0, 3.25, 0, 4.54, 0.12, 0.39);
  for (let i = -1; i <= 1; i++) {
    P(pole, cedar, i, 2.64, 0, 0.03, 0.86, 0.03);
    K(pole, pine, i, 2.58, 0, 0.41, 0.27, 0.41);
    P(pole, brass, i, 1.96, 0, 0.33, 0.095, 0.33);
    P(pole, pine, i, 2.19, 0, 0.28, 0.51, 0.28);
    const flame = group(scene, 112.1 + i, 17.19, -44.82);
    P(flame, lamps, 0, 0, 0, 0.292, 0.46, 0.292);
    signals.push(flame);
  }
}
export function coast() {
  oldRoute();
  makeSea();
  cottages();
  for (const [x, r] of islets) {
    if (![260, 360].includes(x)) {
      shore(x, r);
      keepOpaque(P(land, 0xeac482, x, -0.39, 0, r, 0.78, r));
      for (let i = 0; i < 26; i++) {
        const a = (i * tau) / 26;
        if (Math.abs(cos(a)) < 0.29) continue;
        R(
          land,
          i % 3 ? 0xc7a98e : 0x7f9894,
          x + sin(a) * (r + 0.35),
          -0.21,
          cos(a) * (r + 0.35),
          1.22,
          0.74,
          0.84,
          0,
          a,
        );
      }
    }
    if (x === 310) {
      for (let i = -5; i <= 5; i++)
        S(
          land,
          0xffc0a4,
          x + i * 0.28,
          0.96 - 0.037 * i * i,
          -3.3,
          0.42,
          1.21,
          0.27,
          0,
          0,
          -i * 0.16,
        );
      S(land, ivory, x, 0.71, -2.5, 0.74, 0.74, 0.74);
    }
  }
  // Carry the timber backing through the joins with the island shores.
  keepOpaque(B(land, cedar, (151 + 435) / 2, -0.15, 0, 435 - 151, 0.12, 4.38));
  for (let x = 151; x <= 435; x += 0.68) {
    if (islets.some(([cx, r]) => Math.abs(x - cx) < r - 0.68)) continue;
    keepOpaque(
      B(land, Math.cos(x * 6) > 0.2 ? 0xbf7847 : 0xd69456, x, -0.094, 0, 0.657, 0.18, 4.42),
    );
    if (Math.floor((x - 151) / 0.68 + 0.1) % 5 === 0) {
      for (const s of [-1, 1]) {
        P(land, cedar, x, -0.31, 2.06 * s, 0.147, 2.6, 0.147);
        P(land, brass, x, 0.93, 2.06 * s, 0.18, 0.14, 0.18);
        B(land, cedar, x + 1.7, 0.64, 2.06 * s, 3.5, 0.105, 0.13);
      }
    }
  }
  for (let i = 0; i < 3; i++) bellgate(crossings[i], true);
  bellgate(196.65, false);
  for (let x = 158; x < 430; x += 12.9)
    if (islets.every(([cx, r]) => Math.abs(x - cx) > r + 1))
      lightpost(land, x, (Math.floor(x / 12.9) % 2 ? 1 : -1) * 2);
  for (let j = 0; j < 55; j++) {
    const x = 166 + Math.abs(cos(j * 74.7)) * 300,
      z = (j % 2 ? 1 : -1) * (24 + Math.abs(sin(j * 13)) * 51);
    R(land, j % 2 ? 0x899698 : 0x567673, x, -1, z, 2.6, 1 + Math.abs(sin(j)) * 3, 2.2, 0, j);
    R(land, 0xcab59b, x + 2, -0.8, z + 2, 1.36, 1.96, 1.21);
  }
  lighthouse();
  quay();
}
export function animateCoast(time, hour, day, level, story) {
  const daylight = clamp(0.5 + sin(((hour - 6) * PI) / 12) * 3);
  signals.forEach((lamp, i) => (lamp.visible = story?.step >= 3 ? i === 1 : i !== 1));
  water.uniforms.t.value = time;
  water.uniforms.brightness.value = 0.13 + 0.87 * daylight;
  beam.visible = daylight < 0.85 || story?.step >= 5;
  beam.rotation.y = time * 0.48;
  fogBanks.forEach(({ seal, mist }, i) => {
    seal.visible = i + 2 > level;
    mist.position.y = 0.32 * sin(time * 0.62);
    mist.position.z = 0.66 * cos(time * 0.43);
  });
  const voyage = day % 7 === 0 && hour >= 17.5 && hour < 22;
  ship.visible = voyage;
  const progress = clamp((hour - 19) / 2.5);
  ship.position.set(
    hour < 19 ? (hour - 19) * 14 : progress * 28,
    0.16 + 0.055 * sin(time * 1.7),
    -22.1 - 12 * progress ** 2,
  );
  ship.rotation.z = 0.02 * sin(time * 1.13);
  lights.forEach((g, i) => {
    g.visible = story?.ending === "home" || (voyage && hour >= 17.5 + i * 0.18);
  });
  flags[0].visible = !story?.step || story.step === 6 || story.letters > 0;
  flags[0].position.y = 1.8 + 0.075 * sin(time * 2);
}
