import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("preview", { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 780 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.setDefaultTimeout(35000);
  page.setDefaultNavigationTimeout(90000);
  await page.goto(process.argv[2] || pathToFileURL(process.cwd() + "/dist/index.html").href);
  await page.waitForSelector("#loading[hidden]", { state: "attached" });
  const checkControl = async (manual) => {
    assert.equal(await page.textContent("#release"), manual ? "自由生活" : "走路");
    assert.equal(await page.isVisible("#action"), manual);
  };
  const shot = async (name) => {
    if (process.argv[2] || process.env.SKIP_PREVIEW) return;
    await page.waitForTimeout(950);
    await page.screenshot({ path: "preview/" + name + ".jpg", quality: 91 });
  };
  await checkControl(false);
  await shot("day");
  await page.click("#clock");
  await page.locator("input").fill("1350");
  await page.click("#close");
  await page.mouse.move(300, 500);
  await shot("night");
  await page.click("#release");
  await checkControl(true);
  await page.keyboard.down("ArrowUp");
  await page.locator("#roster button").nth(4).click();
  // A held key repeats after switching residents, without a fresh walk command.
  await page.keyboard.down("ArrowUp");
  await page.waitForFunction(() =>
    document.querySelector("#status").textContent.includes("前往雪岭"),
  );
  await checkControl(false);
  await page.keyboard.up("ArrowUp");
  await page.keyboard.press("d");
  await checkControl(true);
  await page.keyboard.press("6");
  await page.waitForFunction(() =>
    document.querySelector("#status").textContent.includes("米娅"),
  );
  await checkControl(false);
  await page.click("#map");
  await page.locator('[data-place="湖心栈桥"]').click();
  await page.locator("article").getByText("去湖心栈桥").click();
  await page.waitForFunction(() => document.querySelector("#place").textContent === "湖心栈桥");
  await page.click("#action");
  await page.getByText("工作", { exact: true }).click();
  await page.waitForFunction(() =>
    document.querySelector("#status").textContent.includes("工作"),
  );
  await page.keyboard.down("s");
  await page.waitForTimeout(900);
  await page.keyboard.up("s");
  await page.click("#clock");
  await page.locator("input").fill("1050");
  await page.click("#close");
  await page.keyboard.press("Space");
  await page.waitForFunction(() =>
    document.querySelector("#status").textContent.includes("前往南草甸"),
  );
  await checkControl(false);
  await page.keyboard.press("5");
  await page.click("#map");
  assert(await page.locator("article canvas").isVisible());
  await page.keyboard.press("Escape");
  await page.keyboard.press("1");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  let session = await page.context().newCDPSession(page);
  await session.send("Emulation.setTouchEmulationEnabled", {
    enabled: true,
    maxTouchPoints: 5,
  });
  await page.reload();
  await page.waitForSelector("#loading[hidden]", { state: "attached" });
  await checkControl(false);
  await shot("mobile");
  let button = await page.locator("#release").boundingBox();
  await session.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: button.x + 20, y: button.y + 20 }],
  });
  await session.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await page.waitForSelector("#action");
  await checkControl(true);
  await page.locator("#roster button").nth(1).click();
  await checkControl(false);
  let r = await page.locator("#stick").boundingBox();
  assert(r);
  await session.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: r.x + r.width / 2, y: r.y + r.height / 2 }],
  });
  await checkControl(false);
  await session.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [{ x: r.x + 40, y: r.y + 10 }],
  });
  await page.waitForFunction(() => document.querySelector("#release").textContent === "自由生活");
  await page.keyboard.press("3");
  await session.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [{ x: r.x + 50, y: r.y + 15 }],
  });
  await checkControl(false);
  await session.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await page.keyboard.press("Space");
  await checkControl(true);
  assert.deepEqual(errors, []);
  console.log("Desktop and touch smoke checks passed");
} finally {
  await browser.close();
}
