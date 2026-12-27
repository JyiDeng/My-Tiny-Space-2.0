import * as T from "three";
export const { sin, cos, PI, abs, hypot, max, min, sqrt, floor } = Math,
  tau = PI * 2;
let seed = 751;
export const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
  pick = (a) => a[floor(rand() * a.length)];
export const scene = new T.Scene(),
  V = T.Vector3,
  C = T.Color,
  clamp = (x, a = 0, b = 1) => min(b, max(a, x)),
  smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
export const lake = (x, z) => hypot(x / 43, (z + 39) / 30);
export const snow = (x, z) => smooth((x - z * 0.42 - 48 + sin(z * 0.24) * 3) / 22);
export const islands = [260, 360];
export const crossings = [155, 279, 379];
export const islets = [
  [202, 8],
  [260, 15.4],
  [310, 8],
  [360, 15.4],
  [435, 12.5],
];
export function region(x) {
  if (x > 500) return 0;
  return x >= crossings[2] ? 3 : x >= crossings[1] ? 2 : x >= crossings[0] ? 1 : 0;
}
export const allowed = (p, r) => p.id < 6 || p.id - 6 === r;
export const accessible = (p, x) =>
  x > 500 || (allowed(p, region(x)) && (p.id >= 6 || region(x) < (p.level ?? 1)));
export function height(x, z) {
  if ((x >= 150 && abs(z) < 5) || x > 176) return 0;
  if (abs(x) < 1.7 && z >= -19 && z < -7) return 0.21;
  const west = smooth((32 - hypot(x + 115, z - 42)) / 12);
  const east = smooth((32 - hypot(x - 115, z + 42)) / 12);
  const base =
    0.13 +
    0.09 * sin(x * 0.4) * sin(z * 0.5) +
    smooth((max(abs(x), z, -z - 35) - 36) / 40) *
      (5 + 3 * cos(x * 0.09) * sin(z * 0.12) + 2 * sin(x * 0.22 + z * 0.12)) +
    smooth((max(abs(x), abs(z)) - 79) / 54) *
      (10 + 7 * sin(x * 0.06) * cos(z * 0.07) + 5 * cos(z * 0.105)) +
    smooth((max(abs(x), abs(z)) - 150) / 24) * 22 -
    1.6 * smooth((1.04 - lake(x, z)) * 6);
  const h = base * (1 - west - east) + west * 6 + east * 15;
  // The postal road descends to sea level. Cut away the ridge at its mouth.
  const port = smooth((x - 62) / 83) * smooth((23 - abs(z)) / 18);
  return (
    (h * (1 - port) - 2.7 * smooth((x - 151) / 5) * smooth((abs(z) - 2.5) / 4)) *
      (1 - smooth((x - 154) / 20)) -
    3 * smooth((x - 154) / 20)
  );
}
export const blocks = [],
  houses = [],
  paths = [
    [51, 9, 75, 0],
    [75, 0, 155, 0],
    [-49, 9, -96, 42],
    [-96, 42, -135, 42],
    [66, -8, 96, -42],
    [96, -42, 135, -42],
    [-60, -38, -40, -96],
    [-40, -96, 40, -96],
    [40, -96, 62, -50],
    [-28, 76, -55, 115],
    [-55, 115, 55, 115],
    [55, 115, 35, 71],
    [0, -8, 0, 55],
    [-49, 9, 51, 9],
    [-30, -4, -30, 39],
    [30, -4, 30, 40],
    [-38, 37, 39, 37],
    [49, 9, 66, -8],
    [66, -8, 62, -50],
    [-48, 9, -60, -38],
    [0, 55, -28, 76],
    [0, 55, 35, 71],
  ];
export function road(x, z) {
  let d = 100;
  for (let [a, b, c, e] of paths) {
    let u = c - a,
      v = e - b,
      t = clamp(((x - a) * u + (z - b) * v) / (u * u + v * v));
    d = min(d, hypot(x - a - u * t, z - b - v * t));
  }
  return d;
}
const cells = new Map();
const cell = (x, z) => Math.floor(x / 8) * 1000 + Math.floor(z / 8);
export function block(x, z, w, d = w) {
  const obstacle = { x, z, w, d };
  blocks.push(obstacle);
  for (let i = Math.floor((x - w - 0.36) / 8); i <= Math.floor((x + w + 0.36) / 8); i++)
    for (let j = Math.floor((z - d - 0.36) / 8); j <= Math.floor((z + d + 0.36) / 8); j++) {
      const k = i * 1000 + j;
      if (!cells.has(k)) cells.set(k, []);
      cells.get(k).push(obstacle);
    }
}
// A line can cross the corner of a solid object between two walk samples.
// Test the full segment against every box in the cells it passes through.
export function hitsBlock(x, z, a, b) {
  const dx = a - x,
    dz = b - z;
  const n = max(1, Math.ceil(max(abs(dx), abs(dz)) / 8));
  const cx = (x + a) / 2,
    cz = (z + b) / 2,
    rx = abs(dx) / 2,
    rz = abs(dz) / 2;
  let u = floor(x / 8),
    v = floor(z / 8);
  for (let k = 1; k <= n; k++) {
    const r = floor((x + (dx * k) / n) / 8),
      s = floor((z + (dz * k) / n) / 8);
    for (let i = min(u, r); i <= max(u, r); i++)
      for (let j = min(v, s); j <= max(v, s); j++) {
        const local = cells.get(i * 1000 + j);
        if (!local) continue;
        for (const o of local) {
          const w = o.w + 0.36,
            d = o.d + 0.36;
          const ex = cx - o.x,
            ez = cz - o.z;
          if (abs(ex) >= rx + w || abs(ez) >= rz + d) continue;
          if (abs(dx * ez - dz * ex) < abs(dx) * d + abs(dz) * w) return true;
        }
      }
    u = r;
    v = s;
  }
  return false;
}
export function free(x, z) {
  for (const b of cells.get(cell(x, z)) || [])
    if (abs(x - b.x) < b.w + 0.36 && abs(z - b.z) < b.d + 0.36) return false;
  if (x > 154) {
    if (x > 500) return abs(x - 600) < 4.4 && abs(z) < 3.9 && !(z < -1.55 && abs(x - 600) > 1.25);
    if (x <= 435 && abs(z) < 1.78) return true;
    for (const [center, radius] of islets) {
      const u = abs(x - center);
      if (hypot(u, z) > radius - 0.65) continue;
      if (center === 435) return hypot(x - 435, z + 5.4) > 3.85;
      if (center === 202) return !(abs(x - center) < 4.55 && abs(z + 5.4) < 0.36);
      if (center === 310) return !(abs(x - center) < 2.2 && abs(z + 3.3) < 1.05);
      return (
        !(u < 4.45 && z < -5.42) &&
        !(u > 3.35 && u < 10.7 && abs(z + 6) < 0.53) &&
        (abs(z) < 2.1 || hypot(u, z) < 12.65)
      );
    }
    return false;
  }
  if (abs(x) > 154 || abs(z) > 154 || (lake(x, z) < 1.025 && !(abs(x) < 1.32 && z > -18.65)))
    return false;
  return true;
}
export function group(p, x = 0, y = 0, z = 0) {
  let g = new T.Group();
  p.add(g);
  g.position.set(x, y, z);
  return g;
}
const box = new T.BoxGeometry(),
  ball = new T.SphereGeometry(1, 20, 14),
  rock = new T.DodecahedronGeometry(1),
  pine = new T.ConeGeometry(1, 1, 9),
  pole = new T.CylinderGeometry(1, 1, 1, 12),
  mats = new Map(),
  batches = new Map();
export const lamps = new T.MeshBasicMaterial({ color: 0xffe9a4 }),
  glass = new T.MeshStandardMaterial({ color: 0x376680 });
export function mesh(p, geo, col, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
  let m = col.isMaterial ? col : mats.get(col);
  if (!m) {
    m = new T.MeshStandardMaterial({ color: col, roughness: 0.92 });
    mats.set(col, m);
  }
  let o = new T.Mesh(geo, m);
  p.add(o);
  o.position.set(x, y, z);
  o.scale.set(w, h, d);
  o.rotation.set(rx, ry, rz);
  o.castShadow = o.receiveShadow = true;
  return o;
}
export const B = (p, ...a) => mesh(p, box, ...a),
  S = (p, ...a) => mesh(p, ball, ...a),
  R = (p, ...a) => mesh(p, rock, ...a),
  P = (p, ...a) => mesh(p, pole, ...a),
  K = (p, ...a) => mesh(p, pine, ...a);
export const land = group(scene);
// A batch must never mix a walkable surface or a facade with fading scenery.
export function keepOpaque(root) {
  root.traverse((part) => {
    if (part.isMesh) part.userData.keepOpaque = true;
  });
}
export const fadeDepth = { value: 0 };
export function bake() {
  land.updateMatrixWorld();
  land.traverse((o) => {
    if (!o.isMesh) return;
    let key =
      (o.userData.keepOpaque ? "solid" : "scenery") +
      o.geometry.id +
      "_" +
      floor(o.matrixWorld.elements[12] / 30) +
      "_" +
      floor(o.matrixWorld.elements[14] / 30) +
      (o.material === glass ? "g" : o.material === lamps ? "l" : "");
    if (!batches.has(key)) batches.set(key, []);
    batches.get(key).push(o);
  });
  const scenery = new T.MeshStandardMaterial({ roughness: 1 });
  // Fade nearby foliage and posts that would obscure the central character.
  scenery.onBeforeCompile = (shader) => {
    shader.uniforms.fadeDepth = fadeDepth;
    shader.fragmentShader = "uniform float fadeDepth;\n" + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <clipping_planes_fragment>",
      `#include <clipping_planes_fragment>
 float radius=length(vViewPosition.xy);
 if(vViewPosition.z<fadeDepth&&radius<1.45&&vViewPosition.y<1.0){
 float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
 if(noise>smoothstep(.55,1.45,radius))discard;
 }`,
    );
  };
  const solid = new T.MeshStandardMaterial({ roughness: 1 });
  for (let a of batches.values()) {
    let m = a[0].material,
      paint = m !== glass && m !== lamps;
    let inst = new T.InstancedMesh(
      a[0].geometry,
      paint ? (a[0].userData.keepOpaque ? solid : scenery) : m,
      a.length,
    );
    a.forEach((o, i) => {
      inst.setMatrixAt(i, o.matrixWorld);
      if (paint) inst.setColorAt(i, o.material.color);
    });
    inst.receiveShadow = true;
    inst.castShadow = a.length < 600;
    scene.add(inst);
  }
  land.clear();
  batches.clear();
}
export function terrain() {
  let g = new T.PlaneGeometry(352, 352, 460, 460);
  g.rotateX(-PI / 2);
  let pos = g.attributes.position,
    colors = [];
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i),
      z = pos.getZ(i),
      h = height(x, z),
      d = road(x, z);
    const ground = abs(x) < 1.7 && z < -7 && z >= -19 ? -0.45 : h;
    pos.setY(i, x > 151 ? ground - 2.2 * smooth((x - 151) / 3) : ground);
    let c = new C(0x84ba46).lerp(
      new C(0xd7d961),
      0.44 + 0.21 * sin(x * 0.6 + z * 0.41) + 0.2 * cos(z * 0.75) + rand() * 0.13,
    );
    c.lerp(new C(0xf6d596), smooth((1.09 - lake(x, z)) * 18))
      .lerp(new C(0xe7c08a), smooth((2.45 - d + rand() * 0.45) * 2))
      .lerp(new C(0xe7f6ff), snow(x, z) * (1 - smooth((2.5 - d) * 2) * 0.65));
    colors.push(c.r, c.g, c.b);
  }
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  let m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true }));
  m.receiveShadow = true;
  scene.add(m);
  const paving = group(land);
  // Offset rows of irregular stone pavers
  for (let j = -13; j < 87; j++)
    for (let i = -64; i < 66; i++) {
      let x = (i + 0.5 * (j % 2)) * 0.78,
        z = j * 0.49,
        d = road(x, z);
      if (d > 1.95 + rand() * 0.3 || lake(x, z) < 1.05) continue;
      R(
        paving,
        pick([0xf3d6ad, 0xf2d2a1, 0xe3bf94, 0xeac795]),
        x,
        height(x, z) - 0.028,
        z,
        0.44,
        0.075,
        0.285,
        0,
        rand() * 0.24,
      );
    }
  // Recessed timber behind the seams keeps reflections below the deck.
  B(paving, 0x79452b, 0, 0.056, -12.805, 3.36, 0.12, 12);
  for (let i = 0; i < 28; i++)
    B(paving, i % 2 ? 0xb87745 : 0xc98958, 0, 0.135, -7 - i * 0.43, 3.4, 0.16, 0.405);
  keepOpaque(paving);
  for (let x of [-1.53, 1.53])
    for (let z = -8; z > -20; z -= 2.6) {
      P(land, 0x70412c, x, 0, z, 0.12, 1.65, 0.12);
      P(land, 0xe7bc87, x, 0.78, z, 0.14, 0.12, 0.14);
    }
}
