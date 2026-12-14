import * as T from "three";
import { scene, group, B, P, S, K, PI, tau, cos, sin, rand } from "./world.js";
// Each boat keeps its own heading while the hull rocks on the water.
function boat(x, z, color, angle) {
  const hull = group(scene, x, 0.22, z);
  hull.rotation.y = angle;
  S(hull, 0x844931, 0, 0, 0, 2.55, 0.46, 0.87);
  S(hull, 0xffedce, 0, 0.2, 0, 2.6, 0.27, 0.9);
  S(hull, 0x854329, 0, 0.36, 0, 2.22, 0.15, 0.72);
  P(hull, 0x643e32, 0, 2.79, 0, 0.054, 5.38, 0.054);
  for (let s of [-1, 1]) {
    let g = new T.BufferGeometry();
    g.setAttribute(
      "position",
      new T.Float32BufferAttribute(
        [
          0.125 * s,
          0.91,
          0,
          2.06 * s,
          0.91,
          0,
          0.125 * s,
          s < 0 ? 5.23 : 4.56,
          0,
        ],
        3,
      ),
    );
    g.computeVertexNormals();
    let sail = new T.Mesh(
      g,
      new T.MeshStandardMaterial({
        side: T.DoubleSide,
        color: s < 0 ? color : 0xfff7dc,
      }),
    );
    hull.add(sail);
  }
  K(hull, color, 0.43, 5.42, 0, 0.235, 0.87, 0.04, 0, 0, -PI / 2);
  return hull;
}
const boats = [boat(-13, -36, 0xff6544, -0.52), boat(19, -46, 0xffb637, 0.35)];
const birds = [];
for (let i = 0; i < 9; i++) {
  let p = group(scene),
    wings = [];
  for (let s of [-1, 1]) {
    let wing = group(p);
    wings.push(wing);
    S(wing, 0xfffdf4, s * 0.38, 0, 0, 0.43, 0.054, 0.145, 0, 0.2 * s);
    S(
      wing,
      0x455464,
      s * 0.8,
      -0.061,
      0,
      0.174,
      0.04,
      0.081,
      0,
      0.2 * s,
      -s * 0.43,
    );
  }
  S(p, 0xfff5de, 0, 0, 0, 0.145, 0.127, 0.36);
  birds.push({ p, wings });
}
export function animateLake(t) {
  boats.forEach((b, i) => {
    b.rotation.z = 0.04 * sin(t * 1.21 + i);
    b.position.y = 0.22 + 0.067 * sin(t * 2 + i);
  });
  birds.forEach(({ p, wings }, i) => {
    let a = t * 0.132 + i * 0.174;
    p.position.set(
      31 * sin(a + 0.28),
      9 + i * 0.81 + 1.23 * cos(a * 4),
      -42 + 18 * cos(a),
    );
    p.rotation.y = a + PI / 2;
    wings[0].rotation.z = -(wings[1].rotation.z = 0.21 + 0.48 * sin(t * 5 + i));
  });
}
