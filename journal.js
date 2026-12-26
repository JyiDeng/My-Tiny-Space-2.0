import * as T from "three";
import { doll, residents } from "./people.js";
import { S, B, P, K } from "./world.js";
import { prop } from "./scenery.js";
const dateKey = (d) => d.toLocaleDateString("sv-SE");
export function activity(text) {
  return (
    [
      /城堡/,
      /雪人/,
      /雪球/,
      /花|浇水/,
      /画|颜料/,
      /鱼/,
      /照相|拍照/,
      /苹果/,
      /星星/,
      /信|书/,
    ]
      .map(
        (r, i) =>
          r.test(text) &&
          [
            "城堡",
            "雪人",
            "雪球",
            "种花",
            "画画",
            "钓鱼",
            "相机",
            "苹果",
            "观星",
            "写信",
          ][i],
      )
      .find(Boolean) || "面包"
  );
}
const actors = new Map();
function picture(canvas, e, r) {
  const c = canvas.getContext("2d"),
    kind = activity(e.text),
    snow = e.place === "雪松村" || /雪/.test(e.text);
  const pair = [e.a, e.b].map((name) => residents.find((p) => p.name === name));
  if (!r || pair.some((p) => !p)) {
    c.fillStyle = snow ? "#d6edff" : "#c1ebaf";
    c.fillRect(0, 0, 800, 400);
    pair.forEach((p, i) => {
      if (p) c.drawImage(p.btn.firstChild, 80 + i * 420, 55, 220, 220);
    });
    c.font = "88px system-ui";
    c.fillText(
      {
        种花: "🌷",
        雪球: "❄️",
        城堡: "🏰",
        雪人: "⛄",
        钓鱼: "🎣",
        画画: "🎨",
      }[kind] || "🥐",
      350,
      265,
    );
    return;
  }
  const set = new T.Scene(),
    cam = new T.PerspectiveCamera(33, 2, 0.05, 40);
  set.background = new T.Color(0x9be0f6);
  const sun = new T.DirectionalLight(0xffeed0, 2.5);
  sun.position.set(3, 6, 4);
  set.add(sun, new T.HemisphereLight(0xffffff, 0xffdec8, 2));
  B(set, snow ? 0xe1f3ff : 0xa9d471, 0, -0.1, 0, 20, 0.2, 14);
  for (let i = -5; i <= 5; i++) {
    let x = i * 1.09,
      z = -2 - Math.cos(i * 4);
    P(set, 0x995636, x, 0.8, z, 0.12, 1.6, 0.12);
    K(set, snow ? 0x569695 : 0x6ab56d, x, 1.7, z, 0.98, 2.7, 0.98);
    if (snow) K(set, 0xffffff, x, 2, z, 0.83, 2.23, 0.83);
    if (e.place === "苹果村")
      S(set, 0xea5332, x, 1.26, z + 0.69, 0.16, 0.16, 0.16);
  }
  pair.forEach((p, i) => {
    if (!actors.has(p.id)) {
      let actor = doll(p.id, 0, 0);
      actor.root.removeFromParent();
      actors.set(p.id, actor);
    }
    let a = actors.get(p.id),
      s = i ? 1 : -1;
    set.add(a.root);
    a.root.position.set(s * 1.13, 0, 0);
    a.root.rotation.y = -s * 0.69;
    a.head.rotation.x = 0.17;
    a.arms.forEach((arm, j) => (arm.rotation.x = i === j ? -0.6 : -1.48));
    a.body.rotation.x = kind === "种花" ? 0.29 : 0.1;
    S(set, 0x8ba7a4, s * 1.13, 0.012, 0, 0.5, 0.012, 0.32);
  });
  prop(
    set,
    kind,
    0,
    kind === "种花" ? 0.34 : kind === "城堡" ? 0.36 : 0.55,
    0.62,
  ).scale.setScalar(kind === "城堡" ? 1.21 : 1.54);
  for (let i = -3; i <= 3; i++)
    if (Math.abs(i) > 1) prop(set, snow ? "雪球" : "野花", i * 0.85, 0.14, 1);
  cam.position.set(0, 2.04, 4.7);
  cam.lookAt(0, 1, 0);
  r.setSize(800, 400);
  r.render(set, cam);
  c.drawImage(r.domElement, 0, 0);
}
export function calendar(
  data,
  panel,
  r,
  selected = data.day || dateKey(new Date()),
) {
  const date = new Date(selected + "T12:00:00"),
    y = date.getFullYear(),
    m = date.getMonth(),
    today = dateKey(new Date());
  panel(
    "🌼 晴湖日历",
    '<div class="months"></div><div class="days"></div><div class="story"></div>',
  );
  const $ = (s) => document.querySelector(s);
  function button(where, label, day) {
    const b = document.createElement("button");
    b.textContent = label;
    b.onclick = () => calendar(data, panel, r, day);
    $(where).append(b);
    return b;
  }
  button(".months", "‹", dateKey(new Date(y, m - 1, 1)));
  $(".months").append(y + " 年 " + (m + 1) + " 月");
  button(".months", "›", dateKey(new Date(y, m + 1, 1)));
  button(".months", "今天", today);
  const grid = $(".days");
  for (let s of "一二三四五六日")
    grid.append(
      Object.assign(document.createElement("span"), { textContent: s }),
    );
  for (let i = 1; i <= new Date(y, m + 1, 0).getDate(); i++) {
    let d = new Date(y, m, i),
      day = dateKey(d),
      b = button(".days", i, day);
    if (i === 1) b.style.gridColumnStart = ((d.getDay() + 6) % 7) + 1;
    if (data.history[day]) b.classList.add("flower");
    if (day === selected) b.classList.add("primary");
    b.setAttribute("aria-label", day);
  }
  let e = data.history[selected],
    story = $(".story");
  if (!e) {
    story.textContent =
      selected +
      (selected >= today ? " · 当地时间早上 8 点发布" : " · 当天没有记录");
    return;
  }
  story.innerHTML =
    '<canvas width="800" height="400"></canvas><b></b><div></div>';
  picture(story.firstChild, e, r);
  story.children[1].textContent =
    selected + " · " + e.place + " · " + e.a + "和" + e.b;
  story.lastChild.textContent = e.text;
}
