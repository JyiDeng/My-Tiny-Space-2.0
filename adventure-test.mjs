import { sites } from "./journey-data.js";
import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1100, height: 790 },
  });
  page.setDefaultTimeout(30000);
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e);
  });
  await page.goto(pathToFileURL(process.cwd() + "/dist/index.html").href);
  const ready = () => page.waitForSelector("#loading[hidden]", { state: "attached" });
  await ready();
  const click = (s) => page.click(s),
    label = (t) => page.locator("article").getByText(t, { exact: true }).click();
  const shot = async (name) => {
    await page.waitForTimeout(400);
    await page.screenshot({ path: "/tmp/town-" + name + ".jpg" });
  };
  await click("#calendar");
  await shot("journal");
  await click("#close");
  await click("#map");
  await shot("atlas");
  await label("找家门");
  await label("阿澈家");
  await page.locator("#transit").waitFor({ state: "hidden" });
  await click("#door");
  await label("敲门询问");
  await label("接受邀请");
  await page.keyboard.press("Space");
  assert.equal(await page.innerText("#release"), "自由生活");
  await shot("room");
  await click("#door");
  await click("#view");
  await shot("view");
  await click("#view");
  const go = async (name) => {
    await click("#map");
    await page
      .locator(".maplinks select")
      .selectOption({ value: String(sites.find((s) => s.name === name).id) });
    await page.locator(".express").click();
    await page.locator("#transit").waitFor({ state: "hidden" });
  };
  await go("雪岭");
  await click("#pickup");
  await click("#do");
  await shot("action");
  await go("花园街");
  await click("#pickup");
  await go("南草甸");
  await click("#pickup");
  await click("#photo");
  const state = () => page.evaluate(() => JSON.parse(localStorage["tiny-space.life.v1"]));
  assert((await state()).xp >= 40);
  await page.reload();
  await ready();
  await click("#pack");
  await shot("pack");
  await label("本地用户 1");
  await label("2 号用户");
  await page.waitForFunction(() => localStorage["tiny-space.life.v1.2"]);
  await ready();
  assert((await state()).xp >= 40);
  assert.deepEqual(errors, []);
  console.log("Calendar, travel, visits, view, pickups, tasks and account checks passed");
} finally {
  await browser.close();
}
