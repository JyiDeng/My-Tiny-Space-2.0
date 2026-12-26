import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { readFileSync } from "node:fs";
const browser = await chromium.launch({
  channel: "chrome",
  args: [process.env.FLAT ? "--disable-webgl" : "--enable-unsafe-swiftshader"],
});
const p = await browser.newPage({
  viewport:
    process.env.FLAT || process.env.PORTRAIT
      ? { width: 320, height: 640 }
      : { width: 1196, height: 735 },
});
const url = process.argv[2] || pathToFileURL(process.cwd() + "/dist/index.html").href;
const ready = () => p.locator("#loading").waitFor({ state: "hidden" });
const click = (s) => p.locator(s).click();
const errors = [];
p.on("pageerror", (e) => {
  errors.push(e.message);
  console.log(e.stack);
});
p.setDefaultTimeout(40000);
const frames = () => p.evaluate(() => JSON.parse(localStorage["tiny-space.life.v1"]).frames);
const open = async () => {
  await click("#calendar");
  await p.waitForFunction(() => document.querySelector(".artwork img")?.naturalWidth === 1280);
  await click(".artwork");
  await p.locator("#hang:not([disabled])").waitFor();
  assert(await p.locator("article").evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
};
const shot = async (name) => {
  if (!process.env.CAPTURE) return;
  await p.mouse.move(7, 5);
  await p.waitForTimeout(name === "framed" ? 2650 : 300);
  await p.screenshot({ path: process.env.CAPTURE + "/" + name + ".jpg", quality: 92 });
};
try {
  await p.clock.setFixedTime(new Date(2026, 11, 26, 11));
  await p.goto(url, { timeout: 90000 });
  await ready();
  await open();
  assert.equal(await p.innerText("#hang"), "挂在桃桃家");
  await click("#hang");
  assert.deepEqual(await frames(), { 0: "2026-12-26" });
  await p.locator("#seeFrame").waitFor();
  await shot("wall-option");
  await click("#seeFrame");
  await p.locator("#transit").waitFor({ state: "hidden" });
  await click("#door");
  await p.waitForFunction(() => document.getElementById("place").textContent === "桃桃家");
  await p.keyboard.press("2");
  await open();
  assert.equal(await p.innerText("#seeFrame"), "看看墙上的画");
  await click("#seeFrame");
  assert.match(await p.innerText("#status"), /桃桃/);
  await p.waitForTimeout(350);
  await shot("framed");
  const download = p.waitForEvent("download");
  await click("#photo");
  const photo = await download;
  assert.match(photo.suggestedFilename(), /桃桃家/);
  const image = readFileSync(await photo.path());
  assert.equal(image.readUInt32BE(16), p.viewportSize().width);
  assert(image.length > 15000);
  if (process.env.CAPTURE) await photo.saveAs(process.env.CAPTURE + "/wall-print.png");
  await click("#door");
  await p.keyboard.press("2");
  await p.waitForFunction(() => document.getElementById("status").textContent.includes("阿澈"));
  await open();
  assert.equal(await p.innerText("#hang"), "挂在阿澈家");
  await click("#hang");
  assert.deepEqual(await frames(), { 0: "2026-12-26", 1: "2026-12-26" });
  await click("#close");
  await p.reload();
  await ready();
  assert.deepEqual(await frames(), { 0: "2026-12-26", 1: "2026-12-26" });
  await p.keyboard.press("1");
  await p.waitForFunction(() => document.getElementById("status").textContent.includes("桃桃"));
  await open();
  assert.equal(await p.innerText("#hang"), "取下这幅画");
  await click("#hang");
  assert.deepEqual(await frames(), { 1: "2026-12-26" });
  assert.deepEqual(errors, []);
  console.log(
    "Two independent wall prints survived reload. Checked the indoor photo and removal from one house.",
  );
} catch (e) {
  console.log((await p.innerText("body").catch(() => "")).slice(0, 850));
  throw e;
} finally {
  await browser.close();
}
