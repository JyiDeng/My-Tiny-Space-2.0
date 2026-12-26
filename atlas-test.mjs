import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";

const browser = await chromium.launch({ channel: "chrome", args: ["--disable-webgl"] });
const url = process.argv[2] || pathToFileURL(process.cwd() + "/dist/index.html").href;
const p = await browser.newPage({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
});
const errors = [];
p.on("pageerror", (err) => errors.push(err.message));
p.setDefaultTimeout(30000);
const session = await p.context().newCDPSession(p);
const touch = (type, ...xy) =>
  session.send("Input.dispatchTouchEvent", {
    type,
    touchPoints: xy.map(([x, y], id) => ({ x, y, id })),
  });
const pose = () =>
  p.locator(".atlas").evaluate((el) => {
    const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
    return { x: m.e, y: m.f, zoom: m.a };
  });
const overflow = () => p.locator("article").evaluate((el) => el.scrollWidth - el.clientWidth);
const shot = async (name) => {
  if (process.env.CAPTURE)
    await p.screenshot({ path: process.env.CAPTURE + "/" + name + ".jpg", quality: 89 });
};
try {
  await p.addInitScript(() => {
    const now = Date.now();
    localStorage["tiny-space.life.v1"] = JSON.stringify({ xp: 0, positions: [[154.38, 0]] });
    localStorage["tiny-space.clock.v1"] = JSON.stringify({
      real: false,
      at: now,
      dayAt: now,
      day: 1,
      hour: 9.5,
      rate: 0,
    });
  });
  await p.goto(url, { timeout: 90000 });
  await p.waitForSelector("#loading[hidden]", { state: "attached" });
  await p.tap("#release");
  await p.keyboard.down("d");
  await p.waitForFunction(() =>
    document.getElementById("toast").textContent.includes("前方有雾"),
  );
  await p.keyboard.up("d");
  assert.equal(await p.innerText("#rank"), "Lv. 1");
  await p.tap("#map");
  await p.tap("#west");
  assert((await overflow()) <= 1);
  const rect = await p.locator(".viewport").boundingBox();
  const px = (x) => rect.x + rect.width * x,
    py = (y) => rect.y + rect.height * y;
  const start = await pose();
  await touch("touchStart", [px(0.84), py(0.35)]);
  for (let i = 1; i <= 8; i++) await touch("touchMove", [px(0.84 - i * 0.08), py(0.35)]);
  await touch("touchEnd");
  const moved = await pose();
  assert(moved.x < start.x - 100, JSON.stringify({ start, moved }));
  await touch("touchStart", [px(0.4), py(0.52)], [px(0.6), py(0.52)]);
  for (let i = 1; i <= 6; i++)
    await touch("touchMove", [px(0.4 - i * 0.036), py(0.52)], [px(0.6 + i * 0.036), py(0.52)]);
  await touch("touchEnd");
  const zoomed = await pose();
  assert(zoomed.zoom > moved.zoom * 1.2, JSON.stringify({ moved, zoomed }));
  await p.tap("#east");
  await p.tap('[data-place="风铃屿"]');
  assert.match(await p.innerText(".route"), /还差 60 经验/);
  assert.equal(await p.locator(".express").count(), 0);
  await shot("fog-mobile");
  await p.tap("#locate");
  await p.tap("#west");
  await p.tap("#zoomIn");
  await p.tap("#zoomOut");
  for (const [width, height] of [
    [320, 640],
    [375, 667],
    [390, 844],
    [540, 740],
    [667, 375],
    [844, 390],
    [1024, 768],
    [1366, 768],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(130);
    await p.tap("#east");
    assert((await overflow()) <= 1, "map horizontal overflow " + width);
    const close = await p.locator("#close").boundingBox();
    assert(close.x + close.width <= width && close.y >= 0 && close.y + close.height <= height);
    await p.tap("#close");
    for (const sel of ["#roster", "nav", "#townbar", "#release", "#stick"]) {
      const r = await p.locator(sel).boundingBox();
      assert(
        r && r.x >= -1 && r.x + r.width <= width + 1 && r.y >= 0 && r.y + r.height <= height + 1,
        [sel, width, JSON.stringify(r)],
      );
    }
    for (const sel of ["#pack", "#calendar", "#diary", "#quest"]) {
      await p.tap(sel);
      assert((await overflow()) <= 1, sel + " horizontal overflow " + width);
      await p.tap("#close");
    }
    if (width === 390 || width === 320) await shot("screen" + width);
    await p.tap("#map");
  }
  await p.tap("#close");
  await p.tap("#backHome");
  await p.locator("#transit").waitFor({ state: "hidden" });
  await p.waitForFunction(() => document.getElementById("place").textContent === "湖畔街");
  assert.deepEqual(errors, []);
  console.log(
    "Gate stopped walking, map dragged and pinched, return trip worked, eight screen sizes fit.",
  );
} finally {
  await browser.close();
}
