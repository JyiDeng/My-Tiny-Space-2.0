import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

const url = process.argv[2] || pathToFileURL(process.cwd() + "/dist/index.html").href;
const browser = await chromium.launch({
  channel: "chrome",
  args: [process.env.WEBGL ? "--enable-unsafe-swiftshader" : "--disable-webgl"],
});
const p = await browser.newPage({ viewport: { width: 1200, height: 790 } });
const errors = [];
p.setDefaultTimeout(35000);
p.on("pageerror", (e) => {
  errors.push(e.message);
  console.log(e.stack);
});
const ready = () => p.waitForSelector("#loading[hidden]", { state: "attached" });
const click = (s) => p.locator(s).click();
const text = (t) => p.locator("article").getByRole("button", { name: t, exact: true }).click();
const life = () => p.evaluate(() => JSON.parse(localStorage["tiny-space.life.v1"]));
const social = () => p.evaluate(() => JSON.parse(localStorage["tiny-space.social.v1"]));
const shot = async (name) => {
  if (!process.env.CAPTURE) return;
  await p.mouse.move(3, 3);
  await p.waitForTimeout(220);
  await p.screenshot({ path: process.env.CAPTURE + "/" + name + ".jpg", quality: 90 });
};
try {
  await p.clock.setFixedTime(new Date(2026, 11, 26, 12));
  await p.addInitScript(() => {
    if (sessionStorage.once) return;
    sessionStorage.once = 1;
    const now = Date.now();
    localStorage["tiny-space.clock.v1"] = JSON.stringify({
      real: false,
      hour: 9.5,
      day: 1,
      rate: 0,
      at: now,
      dayAt: now,
    });
    localStorage["tiny-space.life.v1"] = JSON.stringify({
      xp: 0,
      today: { day: 1, count: 0, friend: 1, goal: 2, wish: 0, spent: {}, auto: {}, earned: {} },
      bags: { 0: { 榛果: 1 } },
    });
  });
  await p.goto(url, { timeout: 90000 });
  await ready();
  await click("#calendar");
  await p.waitForFunction(() => document.querySelector(".artwork img")?.naturalWidth > 750);
  await shot("journal");
  await click(".artwork");
  await p.locator(".folio img").waitFor();
  await text("返回画报");
  await click("#close");
  await p.keyboard.press("2");
  await p.waitForFunction(() => document.getElementById("status").innerText.includes("阿澈"));
  assert.equal(await p.innerText("#release"), "走路");
  await click("#pack");
  await shot("self-gift");
  await text("换人去送礼");
  assert.equal(await p.locator(".friend-choice").count(), 5);
  assert.equal(await p.locator(".friend-choice").filter({ hasText: "阿澈" }).count(), 0);
  assert.match(await p.locator(".friend-choice").first().textContent(), /^桃桃/);
  await p.locator(".friend-choice").first().click();
  await p.locator("#transit").waitFor({ state: "hidden" });
  await p.waitForFunction(() => document.querySelector("#social span").textContent === "阿澈");
  await click("#trade");
  await text("交换");
  await p.waitForFunction(() => JSON.parse(localStorage["tiny-space.life.v1"]).today.gift);
  assert.equal((await life()).bags[1].榛果, 1);
  assert.equal((await life()).bags[0].榛果, 0);
  console.log("Recipient cannot self-trade. Switched and exchanged the requested item.");
  await click("#play");
  await text("分面包");
  await p.locator("#bubble").waitFor();
  await p.keyboard.press("d");
  await p.locator("#bubble").waitFor({ state: "hidden" });
  assert(!((await social()).album || {})[1]);
  await click("#play");
  await text("分面包");
  await p.waitForFunction(() =>
    document.querySelector("#bubble span").textContent.includes("最边上"),
  );
  await shot("duet");
  await p.locator("#bubble").waitFor({ state: "hidden" });
  const first = await social();
  assert.equal(first.album[1].a, "桃桃");
  assert.equal(first.album[1].b, "阿澈");
  assert.equal(first.post.length, 1);
  assert.equal(first.post[0].day, 2);
  assert.equal(first.log.filter((t) => t.includes("面包分给阿澈")).length, 1);
  await click("#diary");
  await click("#album");
  assert.equal(await p.locator(".stamp").count(), 24);
  await p.locator(".stamp").nth(1).click();
  await shot("stamps");
  await text("返回日记");
  await click("#inbox");
  assert.match(await p.innerText("article"), /明早/);
  await click("#close");
  const start = (await life()).bags[0].面包;
  const pickup = async () => {
    await click("#pack");
    await p.locator(".task").nth(2).click();
    await text("松林 · 松果");
    await p.locator("#transit").waitFor({ state: "hidden" });
    await click("#pickup");
  };
  await pickup();
  assert.equal((await life()).today.count, 1);
  await p.reload();
  await ready();
  await click("#pack");
  await p.locator(".task").nth(2).click();
  assert(await p.locator("article button").filter({ hasText: "松林 · 松果" }).isDisabled());
  await click("#close");
  await click("#clock");
  await p.fill("input", "680");
  await click("#close");
  assert.equal((await life()).today.count, 1);
  await click("#clock");
  await click("#sleep");
  await p.waitForFunction(() => document.getElementById("day").textContent === "第 2 天");
  assert.equal((await life()).today.count, 0);
  await click("#diary");
  await click("#inbox");
  await shot("letter");
  await text("让桃桃收下面包");
  await click("#close");
  assert.equal((await life()).bags[0].面包, start + 1);
  assert.equal((await social()).post.length, 0);
  await p.reload();
  await ready();
  assert.equal((await social()).post.length, 0);
  assert.equal((await life()).bags[0].面包, start + 1);
  await pickup();
  assert.equal((await life()).today.count, 1);
  assert.deepEqual(errors, []);
  console.log(
    "Diary, acted encounter, interruption, stamp, next-day letter, single harvest and refresh passed.",
  );
} catch (err) {
  console.error(
    await p
      .locator("body")
      .innerText()
      .catch(() => ""),
  );
  throw err;
} finally {
  await browser.close();
}
