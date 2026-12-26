import { chromium } from "playwright-core";
import assert from "node:assert/strict";

// Serve the release build, a deliberately early edition and a late image from
// a test origin. No server, user's archive, or live Git branch is involved.
const browser = await chromium.launch({ channel: "chrome", args: ["--disable-webgl"] });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const events = [];
  page.on("pageerror", (error) => events.push(error.message));
  const site = "https://qinghu.test/";
  const issue = (day) => ({
    a: "米娅",
    b: "小葵",
    place: "苹果村",
    delta: 4,
    text: "米娅和小葵在苹果村画了两只瓢虫。",
    image: "post/" + day + ".webp",
  });
  const day = "2030-05-08",
    yesterday = "2030-05-07";
  const feed = {
    [yesterday]: {
      ...issue(yesterday),
      a: "桃桃",
      b: "松子",
      text: "桃桃和松子在苹果村画了晚霞。",
    },
    [day]: issue(day),
  };
  let loads = 0;
  await page.route(site + "**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/")
      return route.fulfill({ path: "dist/index.html", contentType: "text/html;charset=utf-8" });
    if (path === "/post/editions.json") {
      loads++;
      return route.fulfill({ json: feed });
    }
    if (path.endsWith(".webp"))
      return route.fulfill({ path: "docs/post/2026-12-26.webp", contentType: "image/webp" });
    throw Error(path);
  });
  await page.clock.setFixedTime(new Date(2030, 4, 8, 7, 59));
  await page.addInitScript(() => {
    if (sessionStorage.tested) return;
    sessionStorage.tested = 1;
    localStorage["tiny-space.clock.v1"] = JSON.stringify({
      rate: 0,
      hour: 22,
      at: Date.now(),
      real: false,
    });
    localStorage["tiny-space.life.v1"] = JSON.stringify({
      xp: 120,
      date: "2030-05-08",
      player: 1,
      bags: { 1: { 榛果: 3 } },
      today: {
        count: 2,
        photo: true,
        friend: 1,
        goal: 2,
        spent: { 雪岭0: Date.now() },
        auto: {},
      },
    });
    localStorage["tiny-space.social.v1"] = JSON.stringify({
      bonds: { "小葵/米娅": 2 },
      log: ["小葵寄来一幅画。"],
      last: Math.floor(Date.now() / 1800000),
    });
  });
  const loading = () => page.locator("#loading").waitFor({ state: "hidden" });
  const social = () => page.evaluate(() => JSON.parse(localStorage["tiny-space.social.v1"]));
  const update = () => page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  const latest = async (date) =>
    page.waitForFunction(
      (day) => JSON.parse(localStorage["tiny-space.social.v1"]).day === day,
      date,
    );
  await page.goto(site);
  await loading();
  await latest(yesterday);
  assert.equal((await social()).history[day], undefined);
  assert.equal((await social()).bonds["小葵/米娅"], 2);
  assert.match(await page.innerText("#status"), /阿澈/);
  assert.equal(await page.innerText("#release"), "走路");
  const life = await page.evaluate(() => JSON.parse(localStorage["tiny-space.life.v1"]));
  assert.equal(life.xp, 120);
  assert.equal(life.bags[1].榛果, 3);
  assert.equal(life.today.count, 2);
  assert(life.today.photo);
  assert.equal(life.today.day, 1);
  await page.click("#calendar");
  assert.equal(await page.getAttribute(".story", "data-date"), yesterday);
  await page.click('[aria-label="' + day + '"]');
  assert(!(await page.locator(".story img").count()));
  await page.clock.setFixedTime(new Date(2030, 4, 8, 8));
  await update();
  await latest(day);
  await page.waitForFunction(() => document.querySelector(".story img")?.naturalWidth === 1280);
  assert.match(await page.innerText(".story"), /苹果村画了两只瓢虫/);
  await update();
  await page.reload();
  await loading();
  await latest(day);
  assert.equal((await social()).bonds["小葵/米娅"], 6);
  assert((await social()).log.includes("小葵寄来一幅画。"));
  assert.equal((await social()).log.filter((s) => s.includes("画了两只瓢虫")).length, 1);
  // The user plays again three days later. The built-in issue is read first.
  for (const next of ["2030-05-09", "2030-05-10", "2030-05-11"]) {
    feed[next] = { ...issue(next), text: "米娅和小葵在苹果村寄了明信片。" };
  }
  const resumed = "2030-05-11";
  await page.clock.setFixedTime(new Date(2030, 4, 11, 11));
  await page.reload();
  await loading();
  await latest(resumed);
  assert.equal((await social()).bonds["小葵/米娅"], 18);
  assert.equal((await social()).log.filter((s) => s.includes("寄了明信片")).length, 3);
  await page.click("#calendar");
  await page.getByText("上一期", { exact: true }).click();
  await page.waitForFunction(() => document.querySelector(".story img")?.naturalWidth === 1280);
  assert.equal(await page.getAttribute(".story", "data-date"), "2030-05-10");
  await page.click(".artwork");
  await page.click("#hang");
  await page.reload();
  await loading();
  await latest(resumed);
  assert.equal((await social()).bonds["小葵/米娅"], 18);
  assert.equal(
    await page.evaluate(() => JSON.parse(localStorage["tiny-space.life.v1"]).frames[1]),
    "2030-05-10",
  );
  assert(loads >= 3);
  assert.deepEqual(events, []);
  console.log(
    "Old save upgraded. Morning issue appeared at 08:00, three late issues scored once and an earlier print survived reload.",
  );
} finally {
  await browser.close();
}
