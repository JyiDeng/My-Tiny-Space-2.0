import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage();
  p.setDefaultTimeout(20000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const start = new Date(2026, 11, 15, 14, 35);
  await p.clock.setFixedTime(start);
  await p.goto(pathToFileURL(process.cwd() + "/docs/index.html").href);
  const loaded = () =>
    p.waitForSelector("#loading[hidden]", { state: "attached" });
  await loaded();
  await p.click("#clock");
  await p.fill("input", "1410");
  await p.getByText("正常", { exact: true }).click();
  await p.clock.setFixedTime(new Date(+start + 120000));
  await p.reload();
  await loaded();
  assert.equal(await p.innerText("#hour"), "01:30");
  await p.click("#clock");
  await p.click("#real");
  assert.equal(await p.innerText("#now"), "14:37");
  await p.reload();
  await loaded();
  assert.equal(await p.innerText("#hour"), "14:37");
  await p.click("#clock");
  await p.click("#custom");
  assert.equal(await p.innerText("#now"), "01:30");
  await p.getByText("暂停", { exact: true }).click();
  await p.clock.setFixedTime(new Date(+start + 240000));
  await p.reload();
  await loaded();
  assert.equal(await p.innerText("#hour"), "01:30");
  assert.deepEqual(errors, []);
  console.log("Chrome clock checks passed");
} finally {
  await b.close();
}
