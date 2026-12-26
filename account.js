export const account = localStorageSafe("tiny-space.active") || "1";
function localStorageSafe(key) {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
export const keyFor = (name) =>
  "tiny-space." + name + ".v1" + (account === "1" ? "" : "." + account);
export function read(name) {
  try {
    return JSON.parse(localStorageSafe(keyFor(name))) || {};
  } catch {
    return {};
  }
}
export function write(name, obj) {
  try {
    localStorage.setItem(keyFor(name), JSON.stringify(obj));
    return true;
  } catch {
    return false;
  }
}
export function switchTo(number) {
  try {
    localStorage.setItem("tiny-space.active", String(number));
    location.reload();
  } catch {
    alert("浏览器禁止本地保存");
  }
}
