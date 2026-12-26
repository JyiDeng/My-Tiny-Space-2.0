import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";

const url = process.argv[2] || pathToFileURL(process.cwd() + "/dist/index.html").href;
const browser = await chromium.launch({
  channel: "chrome",
  args: [process.env.WEBGL ? "--enable-unsafe-swiftshader" : "--disable-webgl"],
});
const page = await browser.newPage({ viewport: { width: 1152, height: 752 } });
const errors = [];
page.setDefaultTimeout(45000);
page.on("pageerror", (error) => {
  errors.push(error.message);
  console.log(error.stack);
});
const click = (s) => page.locator(s).click();
const button = (name) =>
  page.locator("article").getByRole("button", { name, exact: true }).click();
const life = () => page.evaluate(() => JSON.parse(localStorage["tiny-space.life.v1"]));
const arrive = () => page.locator("#transit").waitFor({ state: "hidden" });
const ready = () => page.waitForSelector("#loading[hidden]", { state: "attached" });
const shot = async (file) => {
  if (!process.env.CAPTURE) return;
  await page.mouse.move(2, 1);
  await page.waitForTimeout(360);
  await page.screenshot({ path: process.env.CAPTURE + "/" + file + ".jpg", quality: 91 });
};
try {
  await page.addInitScript(() => {
    if (sessionStorage.init) return;
    sessionStorage.init = 1;
    const now = Date.now();
    localStorage["tiny-space.life.v1"] = JSON.stringify({ xp: 180 });
    localStorage["tiny-space.clock.v1"] = JSON.stringify({
      hour: 10,
      day: 1,
      rate: 0,
      at: now,
      dayAt: now,
      real: false,
    });
  });
  await page.goto(url, { timeout: 90000 });
  await ready();
  await click("#diary");
  await button("找朋友一起玩");
  await page.locator(".friend-choice").first().click();
  await arrive();
  await click("#follow");
  const crafts = [
    ["花园街", "合种花", "小花", "garden"],
    ["雪松村", "追雪球", "雪人", "snow"],
    ["风铃屿", "听风铃", "风铃", "bell"],
  ];
  for (const [site, kind, name, key] of crafts) {
    await click("#map");
    await page.locator(".maplinks select").selectOption({ label: site });
    await click(".express");
    await arrive();
    await click("#play");
    await button(kind);
    await page.locator("#bubble").waitFor();
    assert(!(await life()).crafts[site]);
    await page.locator("#bubble").waitFor({ state: "hidden" });
    const record = (await life()).crafts[site];
    assert(record && record.a === "桃桃" && record.b === "阿澈" && record.kind === kind, site);
    await page.locator("#revisit").waitFor();
    assert((await page.innerText("#revisit")).includes(name));
    await shot("new-" + key);
    await click("#revisit");
    assert.equal(await page.locator(".swatches").count(), 0);
    await click("#close");
    console.log("Made", site, kind, record.x, record.z);
  }
  await click("#clock");
  await click("#sleep");
  await page.waitForFunction(() => document.getElementById("day").textContent === "第 2 天");
  await page.reload();
  await ready();
  if (!process.env.WEBGL) await page.setViewportSize({ width: 320, height: 640 });
  for (const [site, kind, name, key] of crafts) {
    await click("#diary");
    await click(".revisit-link");
    assert(await page.locator("article").evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
    assert.equal(await page.locator(".kept").count(), 3);
    await page.locator(".kept").filter({ hasText: site }).getByRole("button").click();
    await arrive();
    await page.locator("#revisit").waitFor();
    assert((await page.innerText("#revisit")).includes(name));
    await click("#revisit");
    assert.equal(await page.locator(".swatches button").count(), 4);
    assert(await page.locator("article").evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
    await shot("choose-" + key);
    await button("晴蓝");
    assert.equal((await life()).crafts[site].color, 1);
    await shot("later-" + key);
  }
  await page.reload();
  await ready();
  const after = Object.values((await life()).crafts);
  assert.equal(after.length, 3);
  assert(after.every((c) => c.color === 1 && c.day === 1));
  assert.deepEqual(errors, []);
  console.log(
    "Revisited all three sites the next day. All decorations and original dates persisted.",
  );
} catch (e) {
  console.log(await page.innerText("body").catch(() => ""), await life().catch(() => null));
  throw e;
} finally {
  await browser.close();
}
