import { sites } from "./journey-data.js";
import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1000, height: 750 } });
  p.setDefaultTimeout(30000);
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(pathToFileURL(process.cwd() + "/dist/index.html").href);
  const ready = () => p.waitForSelector("#loading[hidden]", { state: "attached" });
  await ready();
  await p.addInitScript(() => {
    if (sessionStorage.seed) return;
    sessionStorage.seed = 1;
    const life = JSON.parse(localStorage["tiny-space.life.v1"]);
    life.today = { ...life.today, auto: {}, spent: {}, friend: 1, goal: 6, count: 0 };
    life.xp = 40;
    life.bags[0] = { 苹果: 1 };
    localStorage["tiny-space.life.v1"] = JSON.stringify(life);
  });
  await p.reload();
  await ready();
  const click = (s) => p.click(s),
    label = (t) => p.locator("article").getByText(t, { exact: true }).click();
  const go = async (name) => {
    await click("#map");
    await p
      .locator(".maplinks select")
      .selectOption({ value: String(sites.find((s) => s.name === name).id) });
    await p.locator(".express").click();
    await p.locator("#transit").waitFor({ state: "hidden" });
  };
  await go("湖畔街");
  await click("#do");
  await label("苹果 × 1");
  await label("榛果");
  await click("#close");
  await click("#map");
  await label("找家门");
  await label("阿澈家");
  await p.locator("#transit").waitFor({ state: "hidden" });
  await click("#door");
  await label("敲门询问");
  await label("接受邀请");
  await click("#trade");
  await p.locator("article button").click();
  await click("#door");
  await p.waitForFunction(() => JSON.parse(localStorage["tiny-space.life.v1"]).today.gift);
  await go("枫糖岛");
  await p.waitForTimeout(600);
  await p.screenshot({ path: "/tmp/town-maple.jpg" });
  await click("#pack");
  await label("寻找阿澈");
  await p.locator("#transit").waitFor({ state: "hidden" });
  await click("#follow");
  await go("花园街");
  await p.waitForFunction(() => JSON.parse(localStorage["tiny-space.life.v1"]).today.walk);
  await p.addInitScript(() => {
    let s = JSON.parse(localStorage["tiny-space.life.v1"]);
    s.xp = 120;
    localStorage["tiny-space.life.v1"] = JSON.stringify(s);
  });
  await p.reload();
  await ready();
  await go("星光岛");
  await p.waitForTimeout(600);
  await p.screenshot({ path: "/tmp/town-stars.jpg" });
  assert.deepEqual(errs, []);
  console.log("Market, exchange, walking and island checks passed");
} finally {
  await browser.close();
}
