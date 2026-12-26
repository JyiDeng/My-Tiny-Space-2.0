import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  mkdtempSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  copyFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

// Nothing in this test touches the player's archive, credentials or GitHub.
const temp = mkdtempSync(join(tmpdir(), "qinghu-news-test-"));
const project = join(temp, "game"),
  remote = join(temp, "sample.git");
const picture = resolve("docs/post/2026-12-26.webp");
const file = (f) => join(project, f);
const command = (cwd, name, args, env = {}) =>
  execFileSync(name, args, {
    cwd,
    env: { ...process.env, ...env },
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
const git = (...args) => command(project, "git", args);
const daily = (d, ...args) =>
  command(project, process.execPath, ["--import", "./date.mjs", "morning.mjs", ...args], {
    TEST_DATE: d,
  });
const day1 = "2027-01-03",
  day2 = "2027-01-04";
const first = [
  "松子",
  "小葵",
  "雪松村",
  "4",
  "雪松村的松子和小葵找到了雪地里的小脚印。",
  picture,
];
const second = [
  "桃桃",
  "米娅",
  "苹果村",
  "-3",
  "桃桃和米娅在苹果村争着盖章，印台掉进了草里。",
  picture,
];
const archive = "docs/daily.js",
  manifest = "docs/post/editions.json";
try {
  mkdirSync(file("docs/post"), { recursive: true });
  copyFileSync("morning.mjs", file("morning.mjs"));
  writeFileSync(
    file("date.mjs"),
    `import {readFileSync} from "node:fs";
     globalThis.Date=class extends Date{constructor(...args){super(...(args.length?args:[process.env.TEST_DATE+"T08:15:00"]))}};
     globalThis.fetch=async url=>{
       const name=new URL(url).pathname.split("/").at(-1);
       try{return new Response(readFileSync("public-"+name))}
       catch{return new Response("missing",{status:404})}
     };`,
  );
  writeFileSync(file(archive), 'window.townNews={"2026-01-03":{"text":"PRIVATE_ARCHIVE"}}');
  writeFileSync(file(manifest), "{}\n");
  writeFileSync(file("notes"), "unrelated");
  command(temp, "git", ["init", "--bare", "-b", "main", remote]);
  git("init", "-b", "main");
  git("config", "user.name", "Journal Test");
  git("config", "user.email", "test@example.invalid");
  git("config", "commit.gpgsign", "false");
  git("add", manifest, "morning.mjs");
  git("commit", "-m", "Start with no published editions");
  git("remote", "add", "origin", remote);
  git("push", "-u", "origin", "main");
  git("add", "notes");
  assert(!JSON.parse(daily(day1, "--status")).complete);
  assert.throws(() => daily(day1, "--publish"));
  assert.throws(() => daily(day1, "松子", ...first.slice(0, 5)));
  daily(day1, ...first);
  assert(JSON.parse(daily(day1, "--status")).complete);
  daily(day1, "--publish");
  assert.equal(git("diff", "--cached", "--name-only"), "notes");
  const original = git("rev-parse", "HEAD");
  assert.match(daily(day1, "--publish"), /已经发布/);
  assert.equal(git("rev-parse", "HEAD"), original);
  const published = () => JSON.parse(git("show", "origin/main:" + manifest));
  assert.deepEqual(Object.keys(published()), [day1]);
  assert.equal(published()[day1].text, first[4]);
  assert.throws(() => daily(day1, "--verify"));
  writeFileSync(file("public-editions.json"), JSON.stringify(published()));
  writeFileSync(file("public-" + day1 + ".webp"), "stale");
  assert.throws(() => daily(day1, "--verify"));
  copyFileSync(file("docs/post/" + day1 + ".webp"), file("public-" + day1 + ".webp"));
  assert.match(daily(day1, "--verify"), /均与本机一致/);
  assert(readFileSync(file(archive), "utf8").includes("PRIVATE_ARCHIVE"));
  assert(!git("ls-tree", "-r", "--name-only", "origin/main").includes(archive));
  assert(!git("show", "origin/main:" + manifest).includes("PRIVATE_ARCHIVE"));
  // The developer might be on another branch, with an extra draft in the local index.
  git("switch", "-c", "pending-edits");
  git("commit", "-m", "Private development work");
  const unrelated = git("rev-parse", "HEAD");
  writeFileSync(
    file(manifest),
    JSON.stringify({ ...published(), "2020-02-01": { text: "PRIVATE_DRAFT" } }),
  );
  daily(day2, ...second);
  daily(day2, "--publish");
  git("fetch", "origin", "main");
  assert.deepEqual(Object.keys(published()), [day1, day2]);
  assert.equal(published()[day2].text, second[4]);
  assert.equal(git("rev-parse", "HEAD"), unrelated);
  assert.equal(git("rev-parse", "origin/main^"), original);
  assert.equal(
    git("diff", "--name-only", original, "origin/main"),
    "docs/post/" + day2 + ".webp\n" + manifest,
  );
  assert(!git("ls-tree", "-r", "--name-only", "origin/main").includes("notes"));
  assert(readFileSync(file(manifest), "utf8").includes("PRIVATE_DRAFT"));
  const altered = JSON.parse(readFileSync(file(manifest), "utf8"));
  altered[day2].delta = 4;
  writeFileSync(file(manifest), JSON.stringify(altered));
  assert.throws(() => daily(day2, "--publish"));
  writeFileSync(file("docs/post/" + day2 + ".webp"), "truncated");
  assert(!JSON.parse(daily(day2, "--status")).complete);
  assert.throws(() => daily(day2, "--publish"));
  console.log(
    "Local test remote verified daily-only publishing, retries, conflicting versions, incomplete images and private-file isolation",
  );
} finally {
  rmSync(temp, { recursive: true, force: true });
}
