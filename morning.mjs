import fs from "node:fs";
const now = new Date(),
  day = now.toLocaleDateString("sv-SE");
if (now.getHours() < 8) throw Error("请等到本地早上八点");
const file = "docs/daily.js";
const old = fs.existsSync(file)
  ? JSON.parse(fs.readFileSync(file, "utf8").split("=", 2)[1])
  : {};
if (old[day]) process.exit();
const [a, b, place, value, text] = process.argv.slice(2),
  delta = Number(value);
if (
  a === b ||
  ![a, b].every((n) =>
    ["桃桃", "阿澈", "小葵", "洛洛", "松子", "米娅"].includes(n),
  ) ||
  !["苹果村", "雪松村", "湖畔街"].includes(place) ||
  ![-3, 4].includes(delta) ||
  !text ||
  !text.includes(a) ||
  !text.includes(b) ||
  !text.includes(place) ||
  text.length > 100 ||
  /[<>=]/.test(text)
)
  throw Error("请核对人物、地点和新闻内容");
old[day] = { text, a, b, place, delta };
fs.writeFileSync(
  file + ".tmp",
  "window.townNews=" +
    JSON.stringify(Object.fromEntries(Object.entries(old).slice(-31))),
);
fs.renameSync(file + ".tmp", file);
