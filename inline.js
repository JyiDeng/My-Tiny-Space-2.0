import fs from "node:fs";
let path = "dist/index.html";
let html = fs
  .readFileSync(path, "utf8")
  .replace(
    /<script[^>]+src="(.+?)"><\/script>/,
    (_, file) =>
      '<script type="module">' +
      fs.readFileSync("dist/" + file, "utf8").replaceAll("</script>", "<\\/script>") +
      "</script>",
  )
  .replace(
    /<link rel="stylesheet"[^>]+href="(.+?)">/,
    (_, file) => "<style>" + fs.readFileSync("dist/" + file, "utf8") + "</style>",
  );
const licenses = ["three", "lucide"]
  .map((name) => fs.readFileSync("node_modules/" + name + "/LICENSE", "utf8"))
  .join("\n");
html += "\n<!--\n" + licenses + "\n-->\n";
fs.writeFileSync(path, html);
fs.mkdirSync("docs", { recursive: true });
fs.copyFileSync(path, "docs/index.html");
console.log(html.length);
if (!fs.existsSync("docs/daily.js")) fs.writeFileSync("docs/daily.js", "window.townNews={}");
fs.copyFileSync("docs/daily.js", "dist/daily.js");

fs.cpSync("docs/post", "dist/post", { recursive: true });
