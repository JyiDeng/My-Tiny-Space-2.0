import {
  createElement,
  Camera,
  Croissant,
  Footprints,
  Mail,
  Palette,
  Shell,
  Nut,
  WandSparkles,
  Bird,
  Scissors,
  Umbrella,
  PawPrint,
  LetterText,
  CloudLightning,
  Flower2,
  Snowflake,
  Telescope,
  Lamp,
  Fish,
  Apple,
  Sun,
  Bell,
  BookOpen,
  Ticket,
} from "lucide";
import { scenes, describe } from "./encounters.js";

const designs = [
  [Camera, "明信片", "我把第二张也洗出来了。你看云的尾巴，像不像鲸鱼跳起来溅的水花？"],
  [Croissant, "面包", "今天我把面团搓成长长的一条。这样我们就都有脆边吃了。"],
  [Footprints, "缎带", "我在左脚上系了一条缎带。下回跳舞，总能记住先迈哪只脚了吧。"],
  [Mail, "信纸", "回信收到了。对方问，那双靴子怎么一只有五个脚印，一只只有三个。"],
  [Palette, "明信片", "我把画像夹在了窗边。每次风一吹，画里的头发真的会动。"],
  [Shell, "贝壳", "我把两只贝壳轮流贴在耳边，好像听见邮船在跟自己打招呼。"],
  [Nut, "榛果", "这回我把榛果放进了信封。你猜猜，它躲在哪个角落？"],
  [WandSparkles, "信纸", "新戏法练好了，纸条终于没从袖口掉出来。下次请你来当观众。"],
  [Bird, "明信片", "屋顶上那只海鸥今天又来了。它斜着脑袋，好像在等我们再跳一次。"],
  [Scissors, "缎带", "红缎带太长了。我剪成两截，咱们下次比赛一人系一截。"],
  [Umbrella, "缎带", "伞撑开的时候还是有点歪。我给短的那根伞骨绑了绳子，试试吧。"],
  [PawPrint, "松果", "松鼠把这颗松果藏在了我的鞋里。脚印的主人总算找到了。"],
  [LetterText, "信纸", "昨天那封信我读了好几遍。空下来的时候，我们再一起走走吧。"],
  [CloudLightning, "明信片", "我在地上画了条线。你画画，我写信，靠近树荫的那半边留给你。"],
  [Flower2, "野花", "我早上去浇了水。那株小花已经开了，花瓣上还趴着一只小甲虫。"],
  [Snowflake, "缎带", "雪人的鼻子被兔子啃短了。我给它围了条围巾，你还能认出它吗？"],
  [Telescope, "星图", "我把那三颗星连起来了，像一艘扬着小帆的船。"],
  [Lamp, "灯芯", "昨晚多亏你挡住风。今天我找来了一截新灯芯，放在你那儿备用吧。"],
  [Fish, "贝壳", "早上我在浅滩又见到那条鱼了。它绕着我的靴子，慢悠悠地游了一圈。"],
  [Apple, "苹果", "我又挑了一只，放在窗台上晒了半天。这次肯定是甜的。"],
  [Sun, "面包", "今天早操多跳了一回。肚子也叫得格外响，我把早餐分你一半。"],
  [Bell, "铜铃", "今天吹的是东风。我在门口挂了一只和你那只一样的小铃铛。"],
  [BookOpen, "信纸", "我把故事续上了。狼推开门，原来是来还上星期借的书。"],
  [Ticket, "面包", "这一次我把每一张签上都写了头奖。你随便挑，面包在信里。"],
];
const $ = (s) => document.querySelector(s);

export function recordScene(data, script, a, b, location, day, watched) {
  const album = (data.album ??= {});
  const first = !album[script.id];
  if (first) album[script.id] = { a, b, location, day };
  const post = (data.post ??= []);
  // The first scene the player watches each day gets a personal reply.
  const written = !!watched && day > (data.lastLetter || 0);
  if (written) {
    post.push({
      id: script.id,
      a,
      b,
      from: watched === b ? a : b,
      to: watched === b ? b : a,
      day: day + 1,
    });
    data.lastLetter = day;
  }
  return { first, written };
}
export function arrived(data, day) {
  return (data.post || []).filter((letter) => letter.day <= day);
}
export function claim(data, letter, day) {
  const i = data.post?.indexOf(letter) ?? -1;
  if (i < 0 || letter.day > day) return null;
  data.post.splice(i, 1);
  return designs[letter.id][1];
}
function append(parent, tag, txt, cls = "") {
  const el = document.createElement(tag);
  el.textContent = txt;
  el.className = cls;
  parent.append(el);
  return el;
}
function act(parent, label, onClick, cls) {
  const b = append(parent, "button", label, cls);
  b.onclick = onClick;
  return b;
}
const guidance = [
  "走到一位朋友身旁，一起拍张照片。",
  "午饭时，试试分一块面包。",
  "邀请朋友跳一支舞。",
  "找朋友商量回信的内容。",
  "可以请朋友当一会儿模特。",
  "到栈桥或月贝滩听一听。",
  "带朋友玩猜东西的游戏。",
  "一张小纸条就能变戏法。",
  "试着学学海鸥。",
  "玩一次石头剪刀布。",
  "午后，两人撑一把伞。",
  "低头找一找小动物的脚印。",
  "两人有了隔阂，可以递一封道歉信。",
  "两人都看上了一块空地，该怎么办？",
  "去花园街、松林或南草甸一起种花。",
  "到雪岭或雪松村滚个雪球。",
  "天黑后，和朋友一起找星星。",
  "天黑后，帮朋友把灯点亮。",
  "到栈桥或月贝滩一起钓鱼。",
  "到苹果村或枫糖岛尝尝苹果。",
  "小镇早上六点到十点，约人一起做早操。",
  "到东渡口、风铃屿或雾灯台听风铃。",
  "和朋友一起讲故事。",
  "邀请朋友抽一支签。",
];
export function stampBook(data, panel) {
  const album = data.album || {},
    n = Object.keys(album).length;
  panel("相遇集章册", '<div class="stamp-intro"></div><section class="stamps"></section>');
  const box = $(".stamps"),
    top = $(".stamp-intro");
  append(top, "b", n + " / " + scenes.length + " 枚邮戳");
  append(top, "span", "　居民完成互动后就能盖章。点一枚邮戳看看。");
  const story = append(top, "div", "走到朋友身旁，点「一起玩」就能邀请对方。", "stamp-story");
  for (const script of scenes) {
    const memo = album[script.id],
      symbol = designs[script.id][0];
    const b = act(
      box,
      "",
      () => {
        for (const other of box.children) other.setAttribute("aria-pressed", other === b);
        story.textContent = memo
          ? "第 " + memo.day + " 天 · " + memo.location + "　" + describe(script, memo.a, memo.b)
          : guidance[script.id];
        top.scrollIntoView({ block: "nearest" });
      },
      "stamp" + (memo ? " stamped" : ""),
    );
    b.setAttribute("aria-label", script.name + (memo ? "，已收集" : "，尚未收集"));
    b.append(createElement(symbol));
    append(b, "span", script.name);
  }
  act($("article"), "返回日记", () => $("#diary").click());
}

export function inbox({ data, day, panel, save, focus, deliver, mark }) {
  const letters = arrived(data, day()),
    letter = letters[0];
  panel("朋友来信", '<section class="letter-box"></section>');
  const box = $(".letter-box");
  if (!letter) {
    append(box, "b", data.post?.length ? "明早再来，朋友已经寄出了信。" : "信箱空空的。");
    append(box, "p", "每个小镇日第一次亲眼看完两位居民一起玩，第二天就会收到他们的信和小礼物。");
  } else {
    const { a, b, id } = letter;
    const [, item, message] = designs[id];
    append(
      box,
      "small",
      "第 " + letter.day + " 天　·　" + scenes[id].name + "　·　还有 " + letters.length + " 封",
    );
    append(box, "b", "亲爱的" + letter.to + "，");
    append(box, "p", message, "revelation");
    append(box, "div", letter.from, "signature");
    const name = letter.to;
    act(
      box,
      "让" + name + "收下" + item,
      () => {
        const gift = claim(data, letter, day());
        if (!gift) return;
        deliver(gift, name);
        data.log.unshift(
          "第 " + day() + " 天　" + name + "收到了" + letter.from + "寄来的" + gift + "。",
        );
        data.log.length = Math.min(data.log.length, 100);
        save();
        mark();
        if (arrived(data, day()).length) inbox({ data, day, panel, save, focus, deliver, mark });
        else $("#diary").click();
      },
      "primary",
    );
  }
  act($("article"), "返回日记", () => $("#diary").click());
}
