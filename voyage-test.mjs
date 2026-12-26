import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { sites } from "./journey-data.js";

const url = process.argv[2] || pathToFileURL(process.cwd() + "/dist/index.html").href;
const b = await chromium.launch({
  channel: "chrome",
  args: [process.env.WEBGL ? "--enable-unsafe-swiftshader" : "--disable-webgl"],
});
const p = await b.newPage({ viewport: { width: 1190, height: 780 } });
const errors = [];
p.setDefaultTimeout(30000);
p.on("pageerror", (e) => {
  errors.push(e.message);
  console.log(e.stack);
});
const click = (selector) => p.locator(selector).click();
const act = (name) => p.locator("article").getByRole("button", { name, exact: true }).click();
const ready = () => p.waitForSelector("#loading[hidden]", { state: "attached" });
const life = () => p.evaluate(() => JSON.parse(localStorage["tiny-space.life.v1"]));
const saved = () => p.evaluate(() => structuredClone(localStorage["tiny-space.life.v1"]));
const select = async (name) =>
  p
    .locator(".maplinks select")
    .selectOption({ value: String(sites.find((s) => s.name === name).id) });
const travel = async (name, open = false) => {
  if (!open) await click("#map");
  await select(name);
  await click(".map-actions .express");
  await p.locator("#transit").waitFor({ state: "hidden" });
  await p.waitForFunction((n) => document.getElementById("place").textContent === n, name);
};
const nextDay = async (day) => {
  await click("#clock");
  await click("#sleep");
  await p.waitForFunction(
    (d) => document.getElementById("day").textContent === "第 " + d + " 天",
    day,
  );
  const state = await life();
  assert.equal(state.today.day, day);
  assert.equal(state.today.count, 0);
  assert.deepEqual(state.today.spent, {});
};
const capture = async (name) => {
  if (!process.env.CAPTURE) return;
  await p.mouse.move(5, 5);
  await p.waitForTimeout(260);
  await p.screenshot({ path: process.env.CAPTURE + "/" + name + ".jpg", quality: 91 });
};
const assertPicture = async () => {
  await p.waitForFunction(() => document.querySelector(".chapter-art img")?.naturalWidth > 700);
  return p.locator(".chapter-art img").evaluate((e) => e.src);
};

try {
  await p.clock.setFixedTime(new Date(2026, 11, 26, 12, 0));
  await p.goto(url, { timeout: 90000 });
  await ready();
  await click("#map");
  await click("#east");
  assert.equal(await p.locator(".place-pin.locked").count(), 5);
  await select("雾灯台");
  assert.equal(await p.locator(".express").count(), 0);
  assert.match(await p.innerText(".route"), /180/);
  await click("#close");
  await click("#quest");
  await capture("clue");
  await act("在地图上找湖心栈桥");
  await act("沿路走");
  await p.locator("#trip").waitFor({ state: "visible" });
  await p.locator("#trip").waitFor({ state: "hidden" });
  assert.equal(await p.textContent("#place"), "湖心栈桥");
  console.log("Guided walk reached the actual mailbox");
  const pictures = new Set();
  for (const [i, name] of [
    "湖心栈桥",
    "苹果村",
    "雪松村",
    "枫糖岛",
    "星光岛",
    "雾灯台",
  ].entries()) {
    if (i > 0) {
      await click("#quest");
      if (i === 5) {
        assert.match(await p.innerText("article"), /30 点经验/);
        await click("#close");
        await click("#photo");
        await travel("风铃屿");
        await click("#do");
        assert.equal((await life()).xp, 180);
        await click("#quest");
      }
      await act("在地图上找" + name);
      assert.match(await p.innerText(".route"), /主线/);
      await travel(name, true);
    }
    await click("#do");
    await click("#inspect");
    pictures.add(await assertPicture());
    await capture("chapter" + (i + 1));
    if (i === 1) {
      await act("水波");
      assert(!(await p.getByText("收好线索").isVisible()));
      await act("苹果");
      await act("松树");
      await act("水波");
    }
    if (i === 2)
      for (const button of ["一号灯 · 亮", "二号灯 · 灭", "三号灯 · 亮"]) await act(button);
    if (i === 3) for (const button of ["一串钥匙", "灯罩", "旧船票"]) await act(button);
    if (i === 4) {
      await act("向右转");
      await act("向右转");
    }
    await act(i === 0 ? "拆开信封" : i === 5 ? "展开船票" : "收好线索");
    assert.equal((await life()).story.step, i + 1);
    await act("继续逛逛");
    console.log(i + 1, name, (await life()).xp);
  }
  assert.equal(pictures.size, 6);
  await click("#backHome");
  await p.locator("#transit").waitFor({ state: "hidden" });
  await p.waitForFunction(() => document.getElementById("place").textContent === "湖畔街");
  await travel("湖心栈桥");
  const checkpoint = await saved();
  const firstClock = await p.evaluate(() => localStorage["tiny-space.clock.v1"]);
  await click("#inspect");
  pictures.add(await assertPicture());
  assert.equal(pictures.size, 7);
  await act("留下回执，点亮栈桥");
  assert.equal((await life()).story.pending, "home");
  await click("#close");
  await p.reload();
  await ready();
  await click("#quest");
  await act("等到第 7 天傍晚");
  await assertPicture();
  assert.equal((await life()).story.ending, "home");
  assert.equal((await life()).story.step, 7);
  const xp = (await life()).xp;
  await capture("home-ending");
  await click("#close");
  for (let d = 8; d <= 14; d++) await nextDay(d);
  await click("#clock");
  await p.fill('input[type="range"]', "1141");
  await click("#close");
  await p.waitForFunction(
    () => JSON.parse(localStorage["tiny-space.life.v1"]).story.letters === 1,
  );
  await click("#quest");
  await act("收下回信");
  await click("#close");
  const final = await life();
  assert.equal(final.xp, xp);
  assert.equal(final.story.letters, 0);
  assert.equal(final.bags[final.player].明信片, 1);
  await p.reload();
  await ready();
  assert.equal((await life()).story.letters, 0);
  // Restore this isolated test account to evaluate the other choice after missing a departure.
  await p.addInitScript(
    ([life, clock]) => {
      if (sessionStorage.alternate) return;
      sessionStorage.alternate = "sea";
      localStorage["tiny-space.life.v1"] = life;
      localStorage["tiny-space.clock.v1"] = clock;
    },
    [checkpoint, firstClock],
  );
  await p.reload();
  await ready();
  for (let d = 2; d <= 7; d++) await nextDay(d);
  await click("#clock");
  await p.fill("input", "1170");
  await click("#close");
  await p.waitForFunction(
    () => JSON.parse(localStorage["tiny-space.life.v1"]).story.lastSailing === 1,
  );
  assert.equal((await life()).story.step, 6);
  await click("#clock");
  await p.fill("input", "1080");
  await click("#close");
  await click("#inspect");
  await act("随船寄往外海");
  assert.equal((await life()).story.departure, 14);
  await act("等到第 14 天傍晚");
  await assertPicture();
  assert.equal((await life()).story.ending, "sea");
  await capture("sea-ending");
  await click("#close");
  assert.deepEqual(errors, []);
  console.log(
    "Seven chapters, two endings, late mail, clock changes and next-voyage reward passed",
  );
} catch (err) {
  console.error(
    await p
      .locator("body")
      .innerText()
      .catch(() => ""),
    await life().catch(() => null),
  );
  throw err;
} finally {
  await b.close();
}
