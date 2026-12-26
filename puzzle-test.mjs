import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

const url = process.argv[2] || pathToFileURL(process.cwd() + "/dist/index.html").href;
const browser = await chromium.launch({ channel: "chrome", args: ["--disable-webgl"] });
const p = await browser.newPage({
  isMobile: true,
  hasTouch: true,
  viewport: { width: 320, height: 640 },
});
p.setDefaultTimeout(23000);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
const session = await p.context().newCDPSession(p);
const touch = (type, x, y) =>
  session.send("Input.dispatchTouchEvent", {
    type,
    touchPoints: x === undefined ? [] : [{ x, y, id: 0 }],
  });
const tap = (s) => p.locator(s).tap();
const use = (name) => p.locator("article").getByRole("button", { name, exact: true }).tap();
const ready = () => p.locator("#loading").waitFor({ state: "hidden" });
const story = () => p.evaluate(() => JSON.parse(localStorage["tiny-space.life.v1"]).story);
const reload = async () => {
  await p.reload();
  await ready();
  await tap("#inspect");
};
const travel = async (label) => {
  await tap("#map");
  await p.locator(".maplinks select").selectOption({ label });
  await tap(".express");
  await p.locator("#transit").waitFor({ state: "hidden" });
  await tap("#inspect");
};
const check = async (name) => {
  await p.waitForFunction(() => document.querySelector(".chapter-art img")?.naturalWidth > 700);
  const widths = await p.locator("article").evaluate((e) => [e.scrollWidth, e.clientWidth]);
  assert(widths[0] <= widths[1] + 1, name + " overflow " + widths);
  if (process.env.CAPTURE) {
    await p.waitForTimeout(380);
    await p.screenshot({ path: process.env.CAPTURE + "/" + name + ".jpg", quality: 92 });
  }
};
const finish = async (step) => {
  await use("收好线索");
  assert.equal((await story()).puzzle, undefined);
  assert.equal((await story()).step, step);
  await use("继续逛逛");
};
try {
  await p.addInitScript(() => {
    if (sessionStorage.started) return;
    sessionStorage.started = 1;
    localStorage["tiny-space.life.v1"] = JSON.stringify({
      xp: 180,
      story: { step: 1, letters: 0, lastSailing: 0 },
    });
    localStorage["tiny-space.clock.v1"] = JSON.stringify({
      real: false,
      hour: 9.5,
      day: 1,
      dayAt: Date.now(),
      at: Date.now(),
      rate: 0,
    });
  });
  await p.goto(url, { timeout: 80000 });
  await ready();
  await travel("苹果村");
  await use("苹果");
  assert.equal((await story()).puzzle, 1);
  await tap("#close");
  await p.keyboard.press("2");
  await p.waitForFunction(() => document.querySelector("#status").textContent.includes("阿澈"));
  await travel("苹果村");
  assert.equal(await p.locator(".pressed").count(), 1);
  await use("松树");
  await reload();
  assert.equal(await p.locator(".pressed").count(), 2);
  await use("水波");
  await check("imprint");
  await finish(2);
  await travel("雪松村");
  await use("一号灯 · 亮");
  await reload();
  assert.deepEqual((await story()).puzzle, [false, false, true]);
  await use("三号灯 · 亮");
  await use("二号灯 · 灭");
  assert.equal(await p.locator(".lit").count(), 1);
  await check("signal");
  await finish(3);
  await travel("枫糖岛");
  await use("旧船票");
  await use("一串钥匙");
  await reload();
  assert.equal(await p.locator(".tool.seen").count(), 2);
  await use("灯罩");
  await check("found");
  await finish(4);
  await travel("星光岛");
  await use("向左转");
  await reload();
  const dial = p.getByRole("slider", { name: "望远镜朝向" });
  assert.equal(await dial.getAttribute("aria-valuetext"), "西北");
  await dial.press("ArrowRight");
  assert.equal(await dial.getAttribute("aria-valuetext"), "北");
  await dial.press("ArrowLeft");
  const angle = () =>
    p.locator(".scope").evaluate((s) => Number(s.style.transform.match(/-?\d+/)[0]));
  const before = await angle();
  await dial.scrollIntoViewIfNeeded();
  const { x, y, width, height } = await dial.boundingBox();
  const point = (action, u, v) => touch(action, x + u * width, y + height * v);
  await point("touchStart", 0.26, 0.25);
  await point("touchMove", 0.5, 0.15);
  await point("touchMove", 0.75, 0.25);
  await point("touchMove", 0.9, 0.5);
  await touch("touchEnd");
  await p.waitForFunction(
    () => document.querySelector(".dial").getAttribute("aria-valuenow") === "2",
  );
  assert.equal((await angle()) - before, 135);
  assert.equal(await dial.getAttribute("aria-valuetext"), "东");
  assert.equal((await story()).puzzle, 2);
  await check("east");
  await p.setViewportSize({ width: 667, height: 375 });
  await check("wide");
  await finish(5);
  assert.deepEqual(errors, []);
  console.log(
    "Saved four partial puzzles. Switched residents, reloaded, dialled across north by touch and finished in landscape.",
  );
} catch (e) {
  console.log((await p.innerText("article").catch(() => "")).slice(0, 470));
  console.log(errors);
  throw e;
} finally {
  await browser.close();
}
