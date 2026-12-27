import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";

const url = process.argv[2] || pathToFileURL(process.cwd() + "/dist/index.html").href;
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({ viewport: { width: 830, height: 576 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error" && m.text().includes("Shader")) errors.push(m.text());
});
const drag = async (dy) => {
  const x = page.viewportSize().width / 2;
  await page.mouse.move(x, 145);
  await page.mouse.down();
  await page.mouse.move(x, 145 + dy, { steps: 4 });
  await page.mouse.up();
};
const visit = async (label) => {
  await page.click("#map");
  await page.locator(".maplinks select").selectOption({ label });
  await page.click(".express");
  await page.locator("#transit").waitFor({ state: "hidden" });
  await page.waitForFunction(
    (label) => document.getElementById("place").textContent === label,
    label,
  );
};
// Sample the displayed frame, including the effect of depth and fragment discard.
// At noon the planks and sand are warm, while unobstructed water is blue-green.
async function check(label, water = false) {
  await page.mouse.move(4, 3);
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
  );
  const { width, height } = page.viewportSize();
  // Sample above the rail when looking out to sea.
  const centerY = water ? Math.round(height * 0.32) : height / 2;
  const png = await page.screenshot({
    clip: { x: width / 2 - 40, y: centerY - 40, width: 80, height: 80 },
  });
  const { warm, blue } = await page.evaluate(async (encoded) => {
    const img = new Image();
    img.src = "data:image/png;base64," + encoded;
    await img.decode();
    const c = document.createElement("canvas").getContext("2d");
    c.drawImage(img, 0, 0);
    const pixels = c.getImageData(0, 0, 80, 80).data;
    let warm = 0,
      blue = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      const r = pixels[i],
        g = pixels[i + 1],
        b = pixels[i + 2];
      if (b > r + 22 && g > r + 12) blue++;
      if (r > b + 40 && r > g + 11) warm++;
    }
    return { warm: warm / 6400, blue: blue / 6400 };
  }, png.toString("base64"));
  if (process.env.CAPTURE)
    await page.screenshot({ path: process.env.CAPTURE + "/" + label + ".jpg", quality: 92 });
  console.log(label, { warm, blue });
  // The paths can have grass or shadows between boards, but no visible sea.
  if (water) assert(blue > 0.82, label);
  else assert(warm > 0.85 && blue < 0.01, label);
}
try {
  await page.addInitScript(() => {
    localStorage["tiny-space.life.v1"] = JSON.stringify({ xp: 180, positions: [[175, 0]] });
    localStorage["tiny-space.clock.v1"] = JSON.stringify({
      rate: 0,
      hour: 11,
      day: 1,
      real: false,
      at: Date.now(),
      dayAt: Date.now(),
    });
  });
  await page.goto(url, { timeout: 90000 });
  await page.locator("#loading").waitFor({ state: "hidden" });
  await page.click("#release");
  await page.click("#view");
  await drag(78);
  await check("sea", true);
  await drag(259);
  await check("boardwalk");
  await visit("湖心栈桥");
  await drag(300);
  await check("pier");
  await page.keyboard.press("v");
  await page.keyboard.press("v");
  await drag(220);
  await check("pier-again");
  await page.setViewportSize({ width: 390, height: 780 });
  await visit("风铃屿");
  await drag(300);
  await check("sand");
  await visit("枫糖岛");
  await drag(300);
  await check("maple");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
