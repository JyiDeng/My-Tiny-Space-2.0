import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const width of [1280, 320]) {
    const page = await browser.newPage({
      viewport: { width, height: 780 },
      hasTouch: true,
    });
    page.setDefaultTimeout(20000);
    await page.goto(
      process.argv[2] || pathToFileURL(process.cwd() + "/dist/index.html").href,
    );
    await page.waitForSelector("#loading[hidden]", { state: "attached" });
    const nav = await page.locator("nav").boundingBox();
    assert(nav.x + nav.width <= width);
    const download = page.waitForEvent("download");
    if (width === 320) await page.tap("#photo");
    else await page.keyboard.press("p");
    const file = await download;
    assert.match(file.suggestedFilename(), /^晴湖镇_.+\.png$/);
    const image = readFileSync(await file.path());
    assert.equal(image.readUInt32BE(16), width);
    assert.equal(image.readUInt32BE(20), 780);
    assert(image.length > 20000);
    console.log(width, file.suggestedFilename(), image.length);
    await file.saveAs("dist/photo-" + width + ".png");
    await page.close();
  }
} finally {
  await browser.close();
}
