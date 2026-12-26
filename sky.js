import * as T from "three";
import {
  scene,
  V,
  C,
  rand,
  sin,
  cos,
  tau,
  PI,
  clamp,
  smooth,
  abs,
  max,
  min,
  group,
  R,
  land,
  lamps,
  glass,
} from "./world.js";
const sky = new T.Mesh(
  new T.SphereGeometry(400, 48, 32),
  new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: {
      top: { value: new C() },
      bottom: { value: new C() },
      sun: { value: new V() },
      light: { value: 1 },
    },
    vertexShader:
      "varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec3 v;uniform vec3 top,bottom,sun;uniform float light;
 void main(){vec3 d=normalize(v);float s=max(0.,dot(d,sun));
 gl_FragColor=vec4(mix(bottom,top,pow(clamp(d.y*1.65,0.,1.),.62))+vec3(1.,.83,.55)*(pow(s,50.)*.35+smoothstep(.9992,.9996,s)*2.)*light,1.);
 #include <colorspace_fragment>
 }`,
  }),
);
sky.renderOrder = -10;
scene.add(sky);
const starsGeo = new T.BufferGeometry(),
  pts = [];
for (let i = 0; i < 5400; i++) {
  let v = new V(rand() - 0.5, rand() * 0.55, rand() - 0.5).normalize().multiplyScalar(310);
  pts.push(...v.toArray());
}
starsGeo.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
const stars = new T.Points(
  starsGeo,
  new T.PointsMaterial({
    size: 1.6,
    sizeAttenuation: false,
    transparent: true,
    fog: false,
  }),
);
scene.add(stars);
const moon = new T.Mesh(
  new T.SphereGeometry(7, 28, 20),
  new T.MeshBasicMaterial({ color: 0xfff6d9, fog: false, transparent: true }),
);
scene.add(moon);
const hemi = new T.HemisphereLight(0xfffaff, 0xffe0ca, 1.6),
  sun = new T.DirectionalLight(0xffedc9, 2);
scene.add(hemi, sun, sun.target);
scene.fog = new T.FogExp2(0xb6e1f7, 0.008);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {
  left: -24,
  right: 24,
  top: 24,
  bottom: -24,
  near: 1,
  far: 140,
});
sun.shadow.normalBias = 0.025;
sun.shadow.bias = -0.00022;
// Continuous serrated ridges, with snow above the tree line
const ridges = group(scene);
for (let layer = 0; layer < 3; layer++) {
  let points = [],
    colors = [],
    idx = [],
    N = 480;
  for (let j = 0; j <= 24; j++)
    for (let i = 0; i <= N; i++) {
      let a = (i * tau) / N + layer * 2,
        t = j / 24,
        q = a + t * 0.085;
      let r = 237 + layer * 32 + t * 37 + cos(q * 17) * 6 + sin(q * 39) * 2 + rand() * 1.6;
      let y =
        -6 +
        t * (36 + layer * 17 + sin(q * 11) * 10 + cos(q * 19) * 7 + sin(q * 51) * 3 + rand() * 4);
      // Route the far eastern ridges behind the archipelago, leaving open
      // water on either side of the boardwalk.
      const east = smooth((sin(a) - 0.48) / 0.41);
      points.push(r * sin(a) + east * 358, y * 0.73, r * cos(a));
      let color = new C([0x498579, 0x557b98, 0x698698][layer]).lerp(
        new C(0xf3fbff),
        smooth((y - 42 + sin(a * 56) * 4 + rand() * 7) / 6),
      );
      colors.push(...color.toArray());
      let k = j * (N + 1) + i;
      if (i * j) idx.push(k, k - 1, k - N - 1, k - 1, k - N - 2, k - N - 1);
    }
  let g = new T.BufferGeometry();
  for (let [key, data] of [
    ["position", points],
    ["color", colors],
  ])
    g.setAttribute(key, new T.Float32BufferAttribute(data, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  ridges.add(
    new T.Mesh(
      g,
      new T.MeshStandardMaterial({
        vertexColors: true,
        flatShading: true,
        side: T.DoubleSide,
      }),
    ),
  );
}
const clouds = group(scene);
let cm = new T.MeshLambertMaterial({
  color: 0xffffff,
  fog: false,
  transparent: true,
});
for (let i = 0; i < 23; i++) {
  let a = (i * tau) / 23,
    p = group(clouds, 218 * sin(a), 54 + rand() * 58, 218 * cos(a));
  p.rotation.y = a;
  for (let j = 0; j < 10; j++)
    R(p, cm, (rand() - 0.5) * 46, rand() * 4, rand() * 8, 6 + rand() * 9, 2 + rand() * 7, 8);
}
const rt = new T.WebGLRenderTarget(640, 360),
  mirror = new T.PerspectiveCamera(),
  plane = new T.Plane(new V(0, 1, 0), 0.01);
const water = new T.Mesh(
  new T.CircleGeometry(1, 160),
  new T.ShaderMaterial({
    uniforms: {
      view: { value: rt.texture },
      time: { value: 0 },
      light: { value: 1 },
    },
    vertexShader: `varying vec4 proj;varying vec2 p;void main(){p=position.xy;proj=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=proj;}`,
    fragmentShader: `varying vec4 proj;varying vec2 p;uniform sampler2D view;uniform float time,light;
 void main(){vec2 uv=proj.xy/proj.w*.5+.5;
 float wave=sin(p.y*430.+sin(p.x*105.+time)+time*2.)+sin(p.y*270.+sin(p.x*58.)*3.-time*1.7);
 vec3 reflection=texture2D(view,vec2(uv.x,1.-uv.y)+vec2(.0018,.0035)*wave).rgb;
 vec3 base=mix(vec3(.012,.32,.53),vec3(.09,.8,.71),smoothstep(.58,1.,length(p)));
 gl_FragColor=vec4(mix(base*light,reflection,.43)+light*(.018*wave+.75*smoothstep(1.91,1.99,wave)),1.);
 #include <colorspace_fragment>
 }`,
  }),
);
water.rotation.x = -PI / 2;
water.position.z = -39;
water.scale.set(43.7, 30.5, 1);
scene.add(water);
const frustum = new T.Frustum(),
  projection = new T.Matrix4();
export function lighting(renderer, cam, target, hour, time, indoors = false) {
  ridges.visible = !indoors;
  clouds.visible = !indoors;
  let a = ((hour - 6) * PI) / 12,
    day = smooth((sin(a) + 0.18) * 2.4),
    warm = 1 - smooth(abs(sin(a)) / 0.54);
  let u = sky.material.uniforms;
  sky.position.copy(cam.position);
  stars.position.copy(cam.position);
  moon.position.copy(cam.position).add(new V(56, 81, -231));
  u.top.value.set(0x081333).lerp(new C(0x2388e6), day);
  u.bottom.value
    .set(0x304477)
    .lerp(new C(0xffac81), warm)
    .lerp(new C(0xc0edff), day * (1 - warm));
  u.sun.value.set(cos(a), sin(a), -0.48).normalize();
  u.light.value = day;
  stars.material.opacity = moon.material.opacity = 1 - day;
  cm.opacity = day * 0.95;
  clouds.position.x = Math.max(0, cam.position.x - 130);
  clouds.rotation.y = time * 0.002;
  scene.fog.color.copy(u.bottom.value);
  scene.fog.density = 0.0066;
  hemi.intensity = 0.74 + day * 1.14;
  hemi.color.set(0x96adff).lerp(new C(0xe1f2ff), day);
  hemi.groundColor.set(0x625695).lerp(new C(0xffdcba), day);
  sun.intensity = 0.69 + day * 1.86;
  sun.color
    .set(0x92afff)
    .lerp(new C(0xfff1d6), day)
    .lerp(new C(0xff9a55), warm * 0.75);
  sun.target.position.copy(target);
  sun.position
    .copy(target)
    .add(new V(cos(a), max(0.36, abs(sin(a))), 0.48).normalize().multiplyScalar(68));
  glass.emissive.set(0xffad48).multiplyScalar(1 - day);
  lamps.color.set(0xffedb2);
  water.material.uniforms.time.value = time;
  water.material.uniforms.light.value = 0.09 + 0.91 * day;
  cam.updateMatrixWorld();
  water.updateMatrixWorld();
  frustum.setFromProjectionMatrix(
    projection.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse),
  );
  if (!indoors && frustum.intersectsObject(water)) {
    const width = Math.round(768 * Math.min(1, cam.aspect));
    const height = Math.round(768 * Math.min(1, 1 / cam.aspect));
    rt.setSize(width, height);
    mirror.copy(cam);
    mirror.position.y *= -1;
    // Keep screen right aligned with the main camera. The shader flips Y once.
    mirror.up.set(0, 1, 0);
    let v = cam.getWorldDirection(new V());
    v.y *= -1;
    mirror.lookAt(v.add(mirror.position));
    water.visible = false;
    renderer.clippingPlanes = [plane];
    renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(rt);
    renderer.render(scene, mirror);
    renderer.setRenderTarget(null);
    renderer.shadowMap.autoUpdate = true;
    renderer.clippingPlanes = [];
    water.visible = true;
  }
}
