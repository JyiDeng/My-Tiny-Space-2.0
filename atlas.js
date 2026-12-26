import mist from "./art/fog.webp?inline";
import west from "./art/valley.webp?inline";
import east from "./art/sea.webp?inline";
import { region, allowed, clamp } from "./world.js";
import { residents } from "./people.js";
import { sites, lookup, patches } from "./journey-data.js";
const $ = (s) => document.querySelector(s);
const W = 1800,
  H = 600;
// Place markers on the hand-painted landmarks. Interpolate eastward along the
// bridge and use nearby landmark offsets inside the town.
export function point(x, z) {
  if (x > 145) {
    const marks = [
      lookup.东渡口,
      lookup.风铃屿,
      lookup.枫糖岛,
      lookup.月贝滩,
      lookup.星光岛,
      lookup.雾灯台,
    ];
    let i = marks.findIndex((p) => p.x >= x);
    if (i <= 0) i = i === 0 ? 1 : marks.length - 1;
    const a = marks[i - 1],
      b = marks[i],
      f = (x - a.x) / (b.x - a.x);
    return [a.u + (b.u - a.u) * f, a.v + (b.v - a.v) * f + z * 3.1];
  }
  let u = 0,
    v = 0,
    w = 0;
  for (const site of sites) {
    if (site.x > 150) continue;
    const dx = x - site.x,
      dz = z - site.z,
      weight = 1 / (0.16 + dx * dx + dz * dz);
    u += (site.u + dx * 2.8) * weight;
    v += (site.v + dz * 3.6) * weight;
    w += weight;
  }
  return [clamp(u / w, 13, 884), clamp(v / w, 12, 586)];
}
function clouds(stage, start) {
  const fog = document.createElement("div");
  fog.className = "fog-map";
  fog.style.left = start - 42 + "px";
  fog.style.backgroundImage = "url(" + mist + ")";
  stage.append(fog);
}
export function atlas(
  {
    panel,
    get,
    level,
    xp,
    button,
    travel,
    walk,
    addresses,
    inside,
    toast,
    target,
    spent,
    changeTraveler,
  },
  initial,
) {
  if (inside()) return toast("先出门，再去其他地方。");
  panel(
    "晴湖旅行图",
    `<div class="mapbar">
    <div><button id="west">晴湖镇</button><button id="east">雾海群岛</button></div>
    <div><button id="locate">定位</button><button id="zoomOut" title="缩小">−</button><button id="zoomIn" title="放大">＋</button></div>
    </div><div class="viewport" tabindex="0" aria-label="拖动旅行图，也可以用方向键平移">
    <div class="atlas"><img src="${west}" draggable="false" alt=""><img src="${east}" draggable="false" alt="">
    <canvas width="1800" height="600"></canvas></div>
    <div class="mapcompass" aria-hidden="true">N</div><div class="map-caption">拖动地图 · 滚轮或双指缩放</div></div>
    <div class="map-info"><div class="route"></div><div class="map-actions"></div></div><div class="maplinks"></div>`,
  );
  const viewport = $(".viewport"),
    stage = $(".atlas"),
    line = $(".route"),
    acts = $(".map-actions"),
    links = $(".maplinks");
  const p = get(),
    here = point(p.pos.x, p.pos.z);
  const levelNow = level();
  if (levelNow < 4) clouds(stage, [0, 894, 1281, 1576][levelNow]);
  const pins = [];
  let x = 0,
    y = 0,
    scale = 1;
  const minZoom = () => Math.max(viewport.clientWidth / W, viewport.clientHeight / H, 0.57);
  const normal = () =>
    Math.max(minZoom(), Math.min(viewport.clientHeight / 475, viewport.clientWidth / 897), 0.67);
  function render() {
    scale = clamp(scale, minZoom(), 2);
    x = clamp(x, viewport.clientWidth - W * scale, 0);
    y = clamp(y, viewport.clientHeight - H * scale, 0);
    stage.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
    stage.style.setProperty("--inverse", 1 / scale);
    $("#zoomIn").disabled = scale >= 2;
    $("#zoomOut").disabled = scale <= minZoom() + 0.001;
    const sea = (viewport.clientWidth / 2 - x) / scale >= 900;
    $("#west").classList.toggle("primary", !sea);
    $("#east").classList.toggle("primary", sea);
  }
  function center(u, v, newScale = normal()) {
    scale = newScale;
    x = viewport.clientWidth / 2 - u * scale;
    y = viewport.clientHeight / 2 - v * scale;
    render();
  }
  function zoom(f, cx = viewport.clientWidth / 2, cy = viewport.clientHeight / 2) {
    const next = clamp(scale * f, minZoom(), 2);
    x = cx + ((x - cx) * next) / scale;
    y = cy + ((y - cy) * next) / scale;
    scale = next;
    render();
  }
  function draw(s) {
    const ctx = $(".atlas canvas").getContext("2d");
    ctx.clearRect(0, 0, W, H);
    const path = (points, stroke, width, dash = []) => {
      ctx.beginPath();
      ctx.setLineDash(dash);
      ctx.lineWidth = width;
      ctx.strokeStyle = stroke;
      ctx.lineCap = "round";
      points.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)));
      ctx.stroke();
    };
    if (s && region(s.x) < levelNow && allowed(p, region(s.x))) {
      const pts = [
        here,
        ...sites
          .filter(
            (o) => o.x >= 149 && o.x > Math.min(p.pos.x, s.x) && o.x < Math.max(p.pos.x, s.x),
          )
          .sort((a, b) => (a.x - b.x) * Math.sign(s.x - p.pos.x))
          .map((a) => [a.u, a.v]),
        [s.u, s.v],
      ];
      path(pts, "#fff3ca", 6);
      path(pts, "#bf5226", 3.3, [6, 7]);
    }
    ctx.setLineDash([]);
    for (const q of residents) {
      if (q === p || q.away || region(q.pos.x) >= levelNow) continue;
      const [u, v] = point(q.pos.x, q.pos.z);
      ctx.beginPath();
      ctx.arc(u, v, 5.2, 0, 7);
      ctx.fillStyle = "#176466";
      ctx.fill();
      ctx.strokeStyle = "white";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  function choose(s) {
    draw(s);
    pins.forEach((b, i) => b.classList.toggle("selected", i === s.id));
    acts.replaceChildren();
    line.replaceChildren();
    const r = region(s.x),
      need = r + 1;
    const title = document.createElement("strong");
    title.textContent = s.name;
    line.append(title);
    const patch = patches.find(([place]) => place === s.name);
    if (need > levelNow) {
      line.append(
        "　" +
          need +
          " 级解锁 · 还差 " +
          (60 * r - xp()) +
          " 经验。完成委托或尝试新活动可以驱散海雾。",
      );
      button("查看委托", () => $("#pack").click(), acts);
    } else if (!allowed(p, r)) {
      line.append("　" + p.name + "只在家乡活动。选一位能远行的朋友和你一起出发。");
      button("换人出发", () => changeTraveler(s), acts).className = "primary";
    } else {
      line.append("　" + s.act + " · " + s.item);
      if (patch) line.append("　" + patch[1] + (spent(s.name) ? "已采" : "可采"));
      if (target() === s) line.append("　◆ 主线");
      button("沿路走", () => walk(s), acts).className = "primary";
      const b = button("去" + s.name, () => travel(s.x, s.z, s.name), acts);
      b.className = "express";
      b.title = "搭乘邮车快速抵达" + s.name;
    }
  }
  for (const s of sites) {
    const lock = region(s.x) >= levelNow;
    const b = button(s.name, () => choose(s), stage);
    b.className = "place-pin" + (lock ? " locked" : "") + (target() === s ? " quest-pin" : "");
    b.style.left = s.u + "px";
    b.style.top = s.v + "px";
    b.dataset.tier = String(region(s.x) + 1);
    b.dataset.place = s.name;
    b.title = lock ? "查看" + (region(s.x) + 1) + "级解锁条件" : s.act + " · " + s.item;
    b.onfocus = () => {
      if (b.matches(":focus-visible")) center(s.u, s.v, scale);
    };
    pins.push(b);
  }
  const marker = document.createElement("div");
  marker.className = "map-player";
  marker.title = p.name;
  marker.style.left = here[0] + "px";
  marker.style.top = here[1] + "px";
  marker.append(p.btn.querySelector("img").cloneNode());
  stage.append(marker);
  $("#west").onclick = () => {
    choose(sites[0]);
    center(450, 314);
  };
  $("#east").onclick = () => {
    const first = lookup.风铃屿;
    choose(first);
    center(viewport.clientWidth / normal() < 760 ? first.u + 85 : 1350, 300);
  };
  $("#locate").onclick = () => {
    choose(nearest);
    center(...here);
  };
  $("#zoomOut").onclick = () => zoom(0.82);
  $("#zoomIn").onclick = () => zoom(1.22);
  viewport.onwheel = (e) => {
    e.preventDefault();
    const rect = viewport.getBoundingClientRect();
    zoom(Math.exp(-e.deltaY * 0.0025), e.clientX - rect.left, e.clientY - rect.top);
  };
  const fingers = new Map();
  let moved = false,
    total = 0;
  const gap = () => {
    const [a, b] = fingers.values();
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  viewport.addEventListener("pointerdown", (e) => {
    if (!fingers.size) {
      moved = false;
      total = 0;
    }
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!e.target.closest("button")) viewport.setPointerCapture(e.pointerId);
  });
  viewport.onpointermove = (e) => {
    const prev = fingers.get(e.pointerId);
    if (!prev) return;
    const dx = e.clientX - prev.x,
      dy = e.clientY - prev.y;
    total += Math.hypot(dx, dy);
    const old = fingers.size === 2 ? gap() : 0;
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (total < 5) return;
    moved = true;
    viewport.setPointerCapture(e.pointerId);
    if (old) {
      const r = viewport.getBoundingClientRect(),
        [a, b] = fingers.values();
      zoom(gap() / old, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
    } else {
      x += dx;
      y += dy;
      render();
    }
  };
  viewport.onpointerup = viewport.onpointercancel = (e) => fingers.delete(e.pointerId);
  viewport.onlostpointercapture = (e) => {
    if (e.target === viewport) fingers.delete(e.pointerId);
  };
  viewport.onpointerleave = (e) => {
    if (!viewport.hasPointerCapture(e.pointerId)) fingers.delete(e.pointerId);
  };
  // Keep the map's origin fixed when the browser scrolls a focused pin into view.
  viewport.onscroll = () => {
    viewport.scrollLeft = viewport.scrollTop = 0;
  };
  viewport.addEventListener(
    "click",
    (e) => {
      if (moved && e.detail) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true,
  );
  viewport.onkeydown = (e) => {
    const offset = {
      ArrowLeft: [80, 0],
      ArrowRight: [-80, 0],
      ArrowUp: [0, 80],
      ArrowDown: [0, -80],
    }[e.key];
    if (offset) {
      e.preventDefault();
      x += offset[0];
      y += offset[1];
      render();
    }
  };
  const home = button(
    "返回晴湖镇",
    () => (allowed(p, 0) ? travel(0, 9, "湖畔街") : changeTraveler(sites[0])),
    links,
  );
  home.hidden = p.pos.x < 155 && Math.hypot(p.pos.x, p.pos.z) < 40;
  button("找家门", addresses, links);
  button(
    target() ? "前往主线" : "去栈桥",
    () => {
      const site = target() || sites[1];
      choose(site);
      center(site.u, site.v);
    },
    links,
  );
  const directory = document.createElement("select");
  directory.setAttribute("aria-label", "快速找地点");
  directory.add(new Option("找地点", ""));
  for (const s of sites)
    directory.add(
      new Option(
        s.name + (region(s.x) >= levelNow ? " · " + (region(s.x) + 1) + " 级" : ""),
        s.id,
      ),
    );
  directory.onchange = () => {
    if (!directory.value) return;
    const s = sites[+directory.value];
    choose(s);
    center(s.u, s.v);
    directory.value = "";
  };
  links.append(directory);
  const intro = document.createElement("small");
  intro.textContent = "Lv. " + levelNow + "　" + xp() + " 经验";
  links.append(intro);
  const nearest = sites.reduce((a, b) =>
    Math.hypot(a.x - p.pos.x, a.z - p.pos.z) < Math.hypot(b.x - p.pos.x, b.z - p.pos.z) ? a : b,
  );
  const first = initial || nearest;
  choose(first);
  const overview =
    !initial && p.pos.x < 155 && viewport.clientWidth > 630 && viewport.clientHeight >= 320;
  if (overview) center(450, 314);
  else center(first.u, first.v);
  let w = viewport.clientWidth,
    h = viewport.clientHeight;
  const observer = new ResizeObserver(() => {
    if (!viewport.isConnected) {
      observer.disconnect();
      return;
    }
    if (!viewport.clientWidth || !viewport.clientHeight) return;
    if (w !== viewport.clientWidth || h !== viewport.clientHeight) {
      const u = (w / 2 - x) / scale,
        v = (h / 2 - y) / scale;
      w = viewport.clientWidth;
      h = viewport.clientHeight;
      center(u, v, Math.max(scale, minZoom()));
    }
  });
  observer.observe(viewport);
}
