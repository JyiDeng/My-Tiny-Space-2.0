import { houses, height, blocks } from "./world.js";

// Distance at which the ray first touches a box. The near plane needs a small
// margin even at a wide field of view, especially while turning at a corner.
export function clipBox(pos, dir, d, box) {
  let enter = 0,
    leave = d;
  for (const [axis, min, max] of [
    ["x", box[0], box[1]],
    ["y", box[2], box[3]],
    ["z", box[4], box[5]],
  ]) {
    const v = dir[axis],
      a = min - pos[axis],
      b = max - pos[axis];
    if (Math.abs(v) < 1e-8) {
      if (a > 0 || b < 0) return d;
      continue;
    }
    enter = Math.max(enter, Math.min(a / v, b / v));
    leave = Math.min(leave, Math.max(a / v, b / v));
    if (enter > leave) return d;
  }
  return Math.min(d, Math.max(0, enter - 0.12));
}

export function cameraBoxes() {
  const boxes = [];
  for (const { x, z, h, w, d, base = 0, eave = h - 2.2, turn, cafe } of houses) {
    const side = Math.abs(Math.sin(turn)) > 0.5;
    const rect = (cx, cz, halfX, halfZ, low, high) =>
      boxes.push([cx - halfX, cx + halfX, low, high, cz - halfZ, cz + halfZ]);
    // Cover door trims and window boxes as well as all four wall surfaces.
    rect(x, z, w + 0.62, d + 0.62, base - 0.5, eave + 0.12);
    rect(x, z, w + 1.12, d + 1.12, eave - 0.32, h + 0.8);
    if (cafe)
      rect(
        x + Math.sin(turn) * 3.94,
        z + Math.cos(turn) * 3.94,
        side ? 0.92 : 3.92,
        side ? 3.92 : 0.92,
        base + 2.3,
        base + 3.38,
      );
  }
  // Market booth, the observatory and the lighthouse.
  boxes.push(
    [1.48, 4.12, -0.6, 1.1, 8.4, 9.6],
    [1.35, 4.25, 2.17, 3.22, 7.94, 10.06],
    [432.44, 437.56, -0.5, 13, -7.98, -2.81],
    [-119.22, -116.14, 5.8, 9.12, 38.82, 40.36],
  );
  return boxes;
}

const roomWalls = [
  [594.7, 595.35, -2, 6, -5, 5],
  [604.65, 605.3, -2, 6, -5, 5],
  [594, 606, -2, 6, -4.8, -4.17],
  [594, 606, -2, 6, 4.08, 4.8],
  [594, 606, 4.45, 6, -5, 5],
  [595.72, 598.29, -0.2, 1.13, -4.3, -1.6],
  [601.55, 604.41, -0.2, 1.5, -4.3, -2],
];

// Check both faces against the same prospective camera position. A post can
// cover a resident without crossing the ray through the middle of the pair.
export function duetView(focus, dir, distance, inside, walls, action) {
  const d = cameraDistance(focus, dir, distance, inside, walls);
  const eye = focus.clone().addScaledVector(dir, d);
  let score = d;
  const props = inside
    ? []
    : blocks.filter(
        ({ x, z, w }) =>
          w <= 0.55 && Math.abs(x - focus.x) < d + 3 && Math.abs(z - focus.z) < d + 3,
      );
  for (const p of [action.a, action.b]) {
    const face = p.pos.clone();
    face.y += 1.45;
    const ray = eye.clone().sub(face),
      length = ray.length();
    ray.normalize();
    if (cameraDistance(face, ray, length, inside, walls) < length - 0.1) score -= 5;
    for (const { x, z, w } of props) {
      const side = w + 0.29,
        y = height(x, z);
      if (
        clipBox(face, ray, length, [x - side, x + side, y, y + 4.2, z - side, z + side]) < length
      ) {
        score -= 3;
        break;
      }
    }
  }
  return score;
}

export function cameraDistance(focus, dir, wanted, inside, boxes) {
  let d = wanted;
  if (!d) return 0;
  for (const box of inside ? roomWalls : boxes) {
    if (
      focus.x + d < box[0] ||
      focus.x - d > box[1] ||
      focus.z + d < box[4] ||
      focus.z - d > box[5]
    )
      continue;
    d = clipBox(focus, dir, d, box);
    if (d === 0) return 0;
  }
  for (let i = 0.04; i < d + 0.08; i += 0.08) {
    const k = Math.min(i, d),
      x = focus.x + dir.x * k,
      z = focus.z + dir.z * k;
    if (height(x, z) > focus.y + dir.y * k - 0.18) return Math.max(0, k - 0.13);
  }
  return d;
}
