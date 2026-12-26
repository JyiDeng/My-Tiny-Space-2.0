// The private archive is never copied into the public collection.
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

const now = new Date(),
  day = now.toLocaleDateString("sv-SE");
const archive = "docs/daily.js",
  manifest = "docs/post/editions.json",
  photo = "post/" + day + ".webp",
  artwork = "docs/" + photo;
const read = (file) =>
  fs.existsSync(file)
    ? JSON.parse(
        fs
          .readFileSync(file, "utf8")
          .replace(/^window\.townNews\s*=\s*/, "")
          .replace(/;\s*$/, ""),
      )
    : {};
const local = read(archive),
  editions = read(manifest);
const write = (file, data) => {
  fs.writeFileSync(file + ".tmp", data);
  fs.renameSync(file + ".tmp", file);
};
const names = ["桃桃", "阿澈", "小葵", "洛洛", "松子", "米娅"];
const places = ["苹果村", "雪松村", "湖畔街"];
function entry(a, b, place, delta, text) {
  if (
    a === b ||
    !names.includes(a) ||
    !names.includes(b) ||
    !places.includes(place) ||
    ![4, -3].includes(delta) ||
    !text ||
    ![a, b, place].every((n) => text.includes(n)) ||
    Array.from(text).length > 80 ||
    /[<>=\r\n]/.test(text)
  )
    throw Error("请核对人物、地点、分值和短讯。");
  return { a, b, place, delta, text, image: photo };
}
function validImage(file) {
  if (!fs.existsSync(file)) return false;
  const bytes = fs.readFileSync(file);
  if (
    bytes.length <= 5000 ||
    bytes.toString("ascii", 0, 4) !== "RIFF" ||
    bytes.toString("ascii", 8, 12) !== "WEBP" ||
    bytes.readUInt32LE(4) + 8 !== bytes.length
  )
    return false;
  try {
    const info = execFileSync("webpinfo", [file], { encoding: "utf8" });
    const w = Number(info.match(/Width:\s*(\d+)/)?.[1]),
      h = Number(info.match(/Height:\s*(\d+)/)?.[1]);
    return w === 1280 && w / h > 1.3 && w / h < 1.8 && info.includes("No error detected.");
  } catch {
    return false;
  }
}
function checked(item) {
  if (!item || item.image !== photo) return false;
  try {
    entry(item.a, item.b, item.place, item.delta, item.text);
    return true;
  } catch {
    return false;
  }
}
const complete = checked(editions[day]) && validImage(artwork);
const [a, b, place, value, text, picture] = process.argv.slice(2);
if (a === "--status") {
  console.log(
    JSON.stringify(
      {
        day,
        complete,
        today: editions[day] || local[day] || null,
        recent: Object.entries({ ...local, ...editions })
          .sort(([a], [b]) => b.localeCompare(a))
          .slice(0, 7),
      },
      null,
      2,
    ),
  );
} else if (now.getHours() < 8) {
  throw Error("请等到本地早上八点。");
} else if (a === "--publish") {
  if (!complete) throw Error("今天的画报还缺少短讯或插画。");
  publish();
} else if (a === "--verify") {
  if (!complete) throw Error("今天的画报还缺少短讯或插画。");
  await verifyPublication();
} else if (complete) {
  console.log(day + " 已有完整画报。");
} else {
  const item = entry(a, b, place, Number(value), text);
  const existing = editions[day] || local[day];
  if (existing && ["a", "b", "place", "delta", "text"].some((k) => existing[k] !== item[k]))
    throw Error("今天已有短讯，请沿用原文为它配图。");
  if (!picture || !fs.statSync(picture).isFile())
    throw Error("最后一个参数需要指定当天生成的插画文件。");
  fs.mkdirSync("docs/post", { recursive: true });
  const fresh = artwork + ".tmp";
  try {
    execFileSync("cwebp", [
      "-quiet",
      "-metadata",
      "none",
      "-q",
      "84",
      "-resize",
      "1280",
      "0",
      picture,
      "-o",
      fresh,
    ]);
    if (!validImage(fresh)) throw Error("插画转换失败。");
    fs.renameSync(fresh, artwork);
    write(manifest, JSON.stringify({ ...editions, [day]: item }, null, 2) + "\n");
    write(archive, "window.townNews=" + JSON.stringify({ ...local, [day]: item }));
  } finally {
    fs.rmSync(fresh, { force: true });
  }
  console.log(day + " 的画报已写入。", item);
}

async function verifyPublication() {
  const site = "https://jyideng.github.io/My-Tiny-Space-2.0/";
  const version = "?edition=" + Date.now();
  async function load(path) {
    const response = await fetch(site + path + version, {
      cache: "no-store",
      signal: AbortSignal.timeout(30000),
    });
    if (!response.ok) throw Error(path + " 没有成功返回，网页状态码为 " + response.status + "。");
    return response;
  }
  const records = await (await load("post/editions.json")).json();
  const { a, b, place, delta, text } = editions[day];
  const expected = entry(a, b, place, delta, text);
  if (!records[day] || Object.keys(expected).some((k) => records[day][k] !== expected[k]))
    throw Error("游戏网页还没有显示这篇短讯，请等网页更新后再核对。");
  const bytes = Buffer.from(await (await load(photo)).arrayBuffer());
  if (!bytes.equals(fs.readFileSync(artwork)))
    throw Error("游戏网页上的插画与本机图片不同，请核对。");
  console.log(day + " 的网页短讯和插画均与本机一致。", site + photo, bytes.length);
}

function publish() {
  const { a, b, place, delta, text } = editions[day],
    item = entry(a, b, place, delta, text);
  const git = (cwd, ...args) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
  const here = process.cwd(),
    run = (...args) => git(here, ...args);
  run("fetch", "origin", "main");
  const base = run("rev-parse", "FETCH_HEAD");
  const previous = JSON.parse(run("show", base + ":" + manifest));
  if (previous[day]) {
    if (
      Object.keys(item).some((k) => previous[day][k] !== item[k]) ||
      run("rev-parse", base + ":" + artwork) !== run("hash-object", artwork)
    )
      throw Error("线上已有另一版画报，请先核对。");
    console.log("今天的画报已经发布。");
    return;
  }
  const serialized = JSON.stringify({ ...previous, [day]: item }, null, 2) + "\n";
  // Only publish today's two files, even if the game is being developed locally.
  const direct =
    run("branch", "--show-current") === "main" &&
    run("rev-parse", "HEAD") === base &&
    fs.readFileSync(manifest, "utf8") === serialized &&
    !run("diff", "--cached", "--name-only", "--", manifest, artwork);
  const root = direct ? here : fs.mkdtempSync(join(tmpdir(), "qinghu-post-"));
  const cmd = (...args) => git(root, ...args);
  if (!direct) run("worktree", "add", "--detach", root, base);
  try {
    if (!direct) {
      fs.writeFileSync(join(root, manifest), serialized);
      fs.copyFileSync(artwork, join(root, artwork));
    }
    cmd("add", "--", manifest, artwork);
    cmd(
      "commit",
      "--only",
      "-m",
      "Publish the illustrated Qinghu journal for " + day,
      "--",
      manifest,
      artwork,
    );
    if (
      cmd("rev-parse", "HEAD^") !== base ||
      cmd("diff", "--name-only", base, "HEAD").split("\n").sort().join() !==
        [manifest, artwork].sort().join()
    )
      throw Error("待发布的内容超出了当天画报。");
    cmd("push", "origin", "HEAD:main");
    console.log(day, cmd("rev-parse", "HEAD"));
  } finally {
    if (!direct) run("worktree", "remove", root);
  }
}
