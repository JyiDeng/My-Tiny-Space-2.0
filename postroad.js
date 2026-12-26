import orchard from "./art/orchard.webp?inline";
import signal from "./art/signal.webp?inline";
import observatory from "./art/observatory.webp?inline";
import lighthouse from "./art/lighthouse.webp?inline";
import pier from "./art/return.webp?inline";
import boat from "./art/mailboat.webp?inline";
import shelters from "./art/shelters.webp?inline";
import lanterns from "./art/lanterns.webp?inline";
import reply from "./art/reply.webp?inline";
import { lookup, sailed } from "./journey-data.js";
import { region } from "./world.js";

const $ = (s) => document.querySelector(s);
const images = [boat, orchard, signal, shelters, observatory, lighthouse, pier];
export const chapters = [
  [
    "没有门牌的信",
    "湖心栈桥",
    "打开红信箱",
    "栈桥尽头的旧信箱响了一声。投信口已经锈死了，怎么还会有信掉进去？",
    "阿澈翻开镇志，跟信上的邮戳比了好几遍。寄信那天，小镇还要再过一天才会成立。信封上写着「晴湖镇，六盏灯收」，右下角印着一只红苹果。",
  ],
  [
    "果园邮戳",
    "苹果村",
    "拼合邮戳",
    "小葵一按，旧印台就翘了起来。米娅从底下抽出一角地图。邮差先过果园，再穿松林，最后听见了水声。顺着他走过的路盖章。",
    "三枚邮戳拼成了一张地图。背面写着六户人家的名字，每家都来自不同的村子。最下面是邮差的叮嘱。到了雪松村，跟着灯走。",
  ],
  [
    "山里的信号",
    "雪松村",
    "试亮信号灯",
    "风雪挡住了路牌。松子找到三盏旧信号灯，玻璃罩上依次刻着一、二、三道线。松子记得旧守灯人的口诀。只留一盏灯，不能靠着柱子。",
    "一道细光划过山谷，照在枫糖岛的窗上。有人从那边打了六下手电。米娅认出那是旧邮路上报平安的信号。",
  ],
  [
    "六间避雨棚",
    "枫糖岛",
    "听栗栗讲旧事",
    "栗栗从阁楼的木箱里翻出三样东西。她请你逐件看看，猜猜第一批镇民为什么住到了湖边。",
    "三十年前，山洪冲断了六条回村的路。邮差在湖边搭了六间避雨棚，每间挂了一盏灯。失散的六家人循着灯光找到彼此，留在了湖边。今天的晴湖镇就从那六间棚子开始。",
  ],
  [
    "一颗不动的星",
    "星光岛",
    "转动望远镜",
    "星野在旧星图上画了一圈箭头。星星都在移动，只有那点金光一直停在正东。把望远镜对准它。",
    "那是雾灯台。灯室的窗后挂着一只白帆布邮袋，正面缝了六个口袋。三十年了，守灯人还在等回信。",
  ],
  [
    "第七个名字",
    "雾灯台",
    "读守灯人的信",
    "邮袋夹层里有张旧船票，背面写着第七个名字，阿岚。她就是当年的邮差。六家人决定留下的那晚，她要随船去外海接下一批人。",
    "阿岚在信里写道「那晚雨停了，我在信封上写下晴湖镇。第二天，你们把它刻上了路牌。如今我在守灯，常有人问我，那六盏灯还亮着吗？」第七夜，邮船会来取回信。",
  ],
  [
    "第七夜的邮船",
    "湖心栈桥",
    "决定回信的去向",
    "阿岚只留下了一张回执。把它钉在老信箱上，船长就会请镇民重新点灯，接引过路的人。把它寄到外海，阿岚就能拿着六家人的新地址，帮他们找回失散的亲友。",
    "邮船驶进夜雾。",
  ],
].map(([title, place, action, intro, discovery], i) => ({
  i,
  title,
  site: lookup[place],
  action,
  intro,
  discovery,
  image: images[i],
}));
const endings = {
  home: [
    "六盏灯还亮着",
    "你把回执钉在信箱上。小葵把红丝带递给桃桃，洛洛扶稳凳子，桃桃踮起脚挂上最后一盏。以后每条晚归的小船都能找到这段栈桥。",
    lanterns,
  ],
  sea: [
    "寄往外海的地址",
    "你把回执装进邮袋。天亮时，米娅在船头看见了雾灯台。阿澈拍下岸边挥手的朋友，准备把照片和六个地址一起寄给阿岚。",
    reply,
  ],
};
const followups = {
  home: [
    "栈桥的第三盏灯掉了一片纸穗。小渔用鱼线补好了，还多系了一个漂亮的结。",
    "夜里有只小船循着灯光靠了岸，船夫送来一筐带着露水的苹果。",
    "有个小孩把自己的名字写在灯罩上。第二天，旁边多了五个名字。",
  ],
  sea: [
    "阿岚的第一封回信里夹着一张船票。她用蓝铅笔圈出了回镇的那趟船。",
    "阿岚寄来一张海图。图上有一条歪歪扭扭的线，是鲸鱼陪船走过的路。",
    "一张被海水打湿的照片到了。背面写着「下一次，我带着灯回来。」",
  ],
};
const ord = "一二三四五六七";
export function postroad({
  save,
  get,
  panel,
  button,
  toast,
  persist,
  level,
  openMap,
  pack,
  travel,
  clock,
  skip,
  note,
  inside,
}) {
  const story = (save.story ??= { step: 0, lastSailing: 0, letters: 0 });
  const page = () => chapters[story.step];
  const article = () => $("article");
  const nextBoat = ({ day, hour }) => (Math.max(story.lastSailing, sailed(day, hour)) + 1) * 7;
  const arrived = (s) => !inside() && Math.hypot(get().pos.x - s.x, get().pos.z - s.z) < 5;
  function write(tag, text, cls = "", parent = article()) {
    const el = document.createElement(tag);
    el.textContent = text;
    el.className = cls;
    parent.append(el);
    return el;
  }
  function headline(title, src = boat, subtitle = "晴湖镇 · 旧邮路") {
    panel(title, '<div class="chapter-art"><img alt=""><span></span></div>');
    $(".chapter-art img").src = src;
    $(".chapter-art span").textContent = subtitle;
  }
  function awards(xp) {
    const before = level();
    save.xp += xp;
    persist();
    const next = ["", "风铃屿和枫糖岛", "月贝滩和星光岛", "雾灯台"][level() - 1];
    return "+" + xp + " 经验" + (level() > before && next ? "　雾散了，已开放" + next : "");
  }
  function finish(c) {
    if (page() !== c || !arrived(c.site)) return;
    story.step++;
    note(get().name + "在" + c.site.name + "找到了线索 · " + c.title);
    const reward = awards(20);
    headline(c.title, c.image, "第" + ord[c.i] + "章 · " + c.site.name);
    write("p", c.discovery, "revelation");
    write("div", reward, "reward");
    button("下一站 · " + page().site.name, show).className = "primary";
    button("继续逛逛", () => $("dialog").close());
  }
  function start(c) {
    if (inside() || !arrived(c.site) || page() !== c) return show();
    if (c.i === 6) return send();
    headline(c.title, c.image, "第" + ord[c.i] + "章 · " + c.site.name);
    write("p", c.intro);
    const choices = write("div", "", "puzzle");
    const hint = write("div", "", "puzzle-hint");
    const done = button("收好线索", () => finish(c));
    done.className = "primary";
    done.hidden = true;
    if (c.i === 1) {
      const solution = ["苹果", "松树", "水波"];
      let n = 0;
      for (const name of ["水波", "苹果", "松树"])
        button(
          name,
          () => {
            n = solution[n] === name ? n + 1 : 0;
            hint.textContent = n
              ? solution.slice(0, n).join("　·　")
              : "印记没接上。再看一眼路过的地方。";
            done.hidden = n !== 3;
            if (n === 3) choices.querySelectorAll("button").forEach((b) => (b.disabled = true));
          },
          choices,
        );
    } else if (c.i === 2) {
      let switches = [true, false, true];
      const sync = () => {
        [...choices.children].forEach((b, i) => {
          b.classList.toggle("lit", switches[i]);
          b.setAttribute("aria-pressed", switches[i]);
          b.textContent = ord[i] + "号灯 · " + (switches[i] ? "亮" : "灭");
        });
        done.hidden = switches.join() !== "false,true,false";
        hint.textContent = done.hidden ? "轻触灯罩可以开关。" : "枫糖岛来信号了。";
      };
      switches.forEach((_, i) =>
        button(
          "",
          () => {
            switches[i] = !switches[i];
            sync();
          },
          choices,
        ),
      );
      sync();
    } else if (c.i === 3) {
      let seen = new Set();
      for (const [k, v] of [
        ["旧船票", "票上写着六个村名，终点全是同一段木栈桥。"],
        ["一串钥匙", "六把钥匙都贴着避雨棚的号码。"],
        ["灯罩", "灯罩内侧刻着六家人的姓。"],
      ]) {
        const b = button(
          k,
          () => {
            seen.add(k);
            b.classList.add("lit");
            hint.textContent = v;
            done.hidden = seen.size < 3;
          },
          choices,
        );
      }
    } else if (c.i === 4) {
      let dir = 0;
      button("向左转", () => turn(-1), choices);
      const needle = write("span", "↑", "needle", choices);
      button("向右转", () => turn(1), choices);
      function turn(n) {
        dir += n;
        needle.style.transform = "rotate(" + dir * 45 + "deg)";
        const i = ((dir % 8) + 8) % 8;
        hint.textContent = ["北", "东北", "东 · 塔顶的灯", "东南", "南", "西南", "西", "西北"][i];
        done.hidden = i !== 2;
      }
      turn(0);
    } else {
      choices.remove();
      hint.remove();
      done.hidden = false;
      done.textContent = c.i ? "展开船票" : "拆开信封";
    }
  }
  function send() {
    if (story.pending) return show();
    headline("最后一张回执", pier, "第七章 · 湖心栈桥");
    write("p", page().intro);
    write("small", "投递后不能改寄。开船前，你仍然可以去做别的事。");
    for (const [id, label] of [
      ["home", "留下回执，点亮栈桥"],
      ["sea", "随船寄往外海"],
    ]) {
      button(label, () => {
        if (!arrived(page().site) || story.pending) return;
        const { day, hour } = clock();
        story.pending = id;
        story.departure = nextBoat({ day, hour });
        note(get().name + "选择" + label + "。");
        persist();
        show();
      }).className = id === "home" ? "primary" : "";
    }
  }
  function update() {
    const { day, hour } = clock(),
      n = sailed(day, hour);
    if (n > story.lastSailing) {
      const old = story.lastSailing;
      story.lastSailing = n;
      if (story.pending && story.departure <= n * 7) {
        story.ending = story.pending;
        delete story.pending;
        story.step = 7;
        story.letters = Math.max(0, n - story.departure / 7);
        note("邮船开走了。" + endings[story.ending][1]);
        awards(40);
        toast("邮船开走了。点左上角的信封，看看最后一页。");
      } else if (story.ending) {
        story.letters += n - old;
        note("栈桥的信箱里有了新消息。");
      } else {
        note("第 " + n * 7 + " 夜，邮船准时开走了。下次靠岸在第 " + (n + 1) * 7 + " 天。");
        toast("邮船穿过了雾。七天后，它还会回来。");
      }
      persist();
    }
    const prompt = $("#inspect"),
      c = page();
    const here = c && arrived(c.site) && !story.pending;
    prompt.hidden = !here;
    if (here && prompt.textContent !== c.action) prompt.textContent = c.action;
    const title = story.pending
      ? "等待第 " + story.departure + " 夜"
      : story.ending
        ? endings[story.ending][0]
        : c.title;
    const line = story.pending
      ? "傍晚七点发船"
      : story.ending
        ? story.letters
          ? "栈桥有新信"
          : "查看结局"
        : "第" + ord[c.i] + "章 · " + c.site.name;
    if ($("#quest b").textContent !== title || $("#quest small").textContent !== line) {
      $("#quest b").textContent = title;
      $("#quest small").textContent = line;
    }
    $("#quest").classList.toggle("ready", !!here || story.letters > 0);
    $("#quest").hidden = inside();
  }
  function show() {
    update();
    const c = page(),
      { day, hour, real } = clock(),
      depart = nextBoat({ day, hour });
    if (story.ending) {
      const [title, body, image] = endings[story.ending];
      headline(title, image, "第七夜的邮船 · 终章");
      write("p", body);
      if (story.letters) {
        const letters = followups[story.ending];
        for (let s = Math.min(letters.length, story.letters); s > 0; s--) {
          write(
            "p",
            letters[(story.lastSailing - story.departure / 7 - s) % letters.length],
            "revelation",
          );
        }
        button("收下回信", () => {
          const n = story.letters;
          story.letters = 0;
          const bag = (save.bags[get().id] ??= {});
          bag.明信片 = (bag.明信片 || 0) + n;
          note(get().name + "收到 " + n + " 张明信片。");
          persist();
          show();
        }).className = "primary";
      }
      write("p", "下一班邮船在第 " + depart + " 天傍晚七点出发。每趟船都能带来明信片。", "muted");
    } else if (story.pending) {
      headline("回信已经寄出", pier, "第 " + story.departure + " 天 · 傍晚七点发船");
      write(
        "p",
        "你选择了" +
          (story.pending === "home" ? "把六盏灯留在栈桥。" : "把六户人家的地址寄往外海。") +
          "无论你在哪里，邮船都会按时开走。",
      );
      if (!real) {
        write("small", "等待会跳过这几天的日常，委托和采集点也会更新。");
        button("等到第 " + story.departure + " 天傍晚", () => {
          const target = story.departure;
          if (target && target >= clock().day) skip(target, 19.02);
          update();
          show();
        }).className = "primary";
      } else write("p", "现在使用现实时间。切换到自定义时间后，可以直接等到开船。");
    } else {
      headline("第七夜的邮船", c.image, "第" + ord[c.i] + "章 · " + c.title);
      write(
        "p",
        c.i === 0
          ? "一封寄到晴湖镇的信，邮戳却比建镇还早一天。是谁先知道了这个名字？"
          : chapters[c.i - 1].discovery,
      );
      write("div", c.site.name + "　·　" + c.action, "objective");
      const need = region(c.site.x) + 1;
      if (need > level()) {
        write(
          "p",
          "前方有雾。再得 " +
            ((need - 1) * 60 - save.xp) +
            " 点经验就能出发。完成委托或到新地点体验当地活动都能获得经验。",
        );
        button("查看委托", pack).className = "primary";
      } else if (arrived(c.site)) button(c.action, () => start(c)).className = "primary";
      else button("在地图上找" + c.site.name, () => openMap(c.site)).className = "primary";
      write(
        "p",
        "下一班邮船在第 " + depart + " 天傍晚七点出发。错过了就等下个第七夜，收集的线索会保留。",
        "muted",
      );
    }
    const index = write("details", "", "chapters");
    write("summary", "已找到的线索　" + story.step + " / 7", "", index);
    for (const item of chapters.slice(0, story.step)) {
      write("b", item.site.name + " · " + item.title, "", index);
      const pic = document.createElement("img");
      pic.src = item.image;
      pic.alt = item.title;
      pic.loading = "lazy";
      index.append(pic);
      write("p", item.discovery, "", index);
    }
  }
  $("#inspect").onclick = () => {
    if (page()) start(page());
  };
  $("#quest").onclick = show;
  return { story, show, update, target: () => (story.pending ? null : page()?.site) };
}
