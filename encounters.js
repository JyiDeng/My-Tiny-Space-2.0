import { region, accessible, hitsBlock } from "./world.js";

export function withinReach(a, b, limit = 3.8) {
  return (
    a !== b &&
    a.pos.distanceTo(b.pos) <= limit &&
    accessible(a, b.pos.x) &&
    accessible(b, a.pos.x) &&
    !hitsBlock(a.pos.x, a.pos.z, b.pos.x, b.pos.z)
  );
}

// Each beat assigns two actual poses and one line of dialogue. A diary entry
// is committed only after the last beat has been played.
export const scenes = [
  [
    "合影",
    "甲给乙拍了两张照片。第二张里，乙正笑着往镜头前凑。",
    [
      ["拍风景", "招手", "别动，背后那朵云像只鲸。"],
      ["放低相机", "探头", "让我看看鲸鱼！"],
      ["拍风景", "大笑", "这一张拍到你的鼻子啦。"],
    ],
  ],
  [
    "分面包",
    "甲把刚出炉的面包分给乙。两个人都挑了最脆的那一角。",
    [
      ["烤面包", "探头", "刚从炉子里拿出来，当心烫。"],
      ["递面包", "接住", "我喜欢最边上那一小块。"],
      ["点头", "吃面包", "脆不脆？下次我多留两块。"],
    ],
  ],
  [
    "教跳舞",
    "甲教乙踩舞步。乙转错了方向，甲索性也跟着倒着跳。",
    [
      ["转圈", "点头", "先往左转。"],
      ["探头", "反转", "是我的左边，还是你的？"],
      ["反转", "反转", "就照你刚才那样，再来一次！"],
    ],
  ],
  [
    "写回信",
    "乙帮甲写回信。他们在落款旁边画了两双沾泥的靴子。",
    [
      ["读信", "探头", "信上问，今天去了哪里？"],
      ["递信", "接住", "鞋底还沾着泥呢。给我笔！"],
      ["大笑", "写信", "这两双靴子画得真像。"],
    ],
  ],
  [
    "画肖像",
    "甲为乙画了一张速写，特意把被风吹歪的头发也画了进去。",
    [
      ["画画", "摆姿势", "下巴再抬一点点。"],
      ["递画", "探头", "我的头发真有这么翘？"],
      ["点头", "大笑", "刚才一阵风吹的，挺好看。"],
    ],
  ],
  [
    "交换贝壳",
    "甲把贝壳递到乙手里。乙听了一会儿，说听见了远处的汽笛。",
    [
      ["听潮", "探头", "这只壳里有声音。"],
      ["递贝壳", "接住", "借我听一听。"],
      ["远眺", "听潮", "你听，像不像邮船？", 1],
    ],
  ],
  [
    "猜哪只手",
    "甲在手心里藏了一颗榛果。乙猜中三次，最后把榛果赢走了。",
    [
      ["藏起来", "探头", "猜猜我把它藏哪儿了。"],
      ["摊手", "伸左手", "这只！指缝里露出来啦。"],
      ["鞠躬", "举榛果", "好吧，第三回又是你赢。"],
    ],
  ],
  [
    "纸条戏法",
    "乙把一封信藏到了背后。甲在乙摊手的时候偷偷指了指露出的信角。",
    [
      ["读信", "接住", "你会变魔术吗？"],
      ["探头", "藏起来", "看，信不见了。"],
      ["伸左手", "摊手", "你背后那块白的是什么？"],
    ],
  ],
  [
    "学海鸟",
    "甲模仿海鸥拍翅膀。乙跟着跳得老高，把两个人都逗乐了。",
    [
      ["拍翅", "远眺", "那只海鸥怎么能飞那么远？"],
      ["拍翅", "起跳", "起飞的时候得蹬一下！"],
      ["大笑", "大笑", "差一点就飞起来啦。"],
    ],
  ],
  [
    "小小拳赛",
    "甲和乙比划了一轮石头剪刀布。乙赢来了一枚红缎带。",
    [
      ["藏起来", "藏起来", "石头，剪刀……"],
      ["伸左手", "摊手", "布！我赢了。"],
      ["鞠躬", "举缎带", "这条缎带归你了。"],
    ],
  ],
  [
    "撑伞",
    "甲撑开一把伞。乙往伞沿下凑了凑，两人终于都躲进了阴影里。",
    [
      ["撑伞", "远眺", "借你一半阴凉。"],
      ["斜伞", "探头", "帽子还露在外面呢。"],
      ["斜伞", "点头", "这样正好。", 1],
    ],
  ],
  [
    "找脚印",
    "乙发现一串小脚印。甲蹲下来对照自己的鞋，认出那是一只松鼠留下的。",
    [
      ["探头", "指地", "等一下，脚边有东西！", 1],
      ["蹲下", "蹲下", "这么小的脚，是松鼠吧？"],
      ["远眺", "招手", "在树上呢！", 1],
    ],
  ],
  [
    "道歉",
    "甲给乙递了一封道歉信。乙看完，把信叠好收进了口袋。",
    [
      ["鞠躬", "抱臂", "上次我太着急了，对不起。"],
      ["递信", "接住", "写了好久，还是想给你。"],
      ["点头", "读信", "我看完了。陪我走一会儿吧。", 1],
    ],
    3,
  ],
  [
    "一块空地",
    "甲想在空地画画，乙已经铺开了信纸。两个人都没舍得挪开。",
    [
      ["画画", "写信", "这里的光线正好。"],
      ["指地", "探头", "你的纸挡住我的画了。"],
      ["抱臂", "抱臂", "我先来的呀。", 1],
    ],
    -1,
  ],
  [
    "合种花",
    "甲在路边挖好了一个小坑，乙浇了水，两人种下一棵野花。",
    [
      ["蹲下", "捧花", "根朝下，轻轻放进去。"],
      ["种花", "浇水", "这点水够吗？"],
      ["点头", "鞠躬", "够啦。明天再来看它。"],
    ],
  ],
  [
    "追雪球",
    "甲把一个雪球递给乙，两个人又一起给雪人安上了小鼻子。",
    [
      ["滚雪球", "蹲下", "我来做脑袋！"],
      ["递雪球", "接住", "胡萝卜给我。"],
      ["起跳", "堆雪人", "它好像一直在看着你。"],
    ],
  ],
  [
    "观星",
    "甲把望远镜借给乙。乙认出了灯塔上方的三颗小星星。",
    [
      ["观星", "远眺", "看，最亮的星星旁边。"],
      ["伸左手", "观星", "一颗，两颗……"],
      ["远眺", "起跳", "还有第三颗！", 1],
    ],
  ],
  [
    "雪夜提灯",
    "乙的灯快灭了，甲用双手挡住风，陪乙把烛芯拨正。",
    [
      ["探头", "灯笼", "小心，风好大。"],
      ["接住", "举灯", "帮我挡一下。"],
      ["点头", "举灯", "亮起来了！", 1],
    ],
  ],
  [
    "河岸钓鱼",
    "甲收起鱼线，乙接住一条蹦跳的小鱼，又蹲下把它送回了水里。",
    [
      ["钓鱼", "蹲下", "浮漂动了！"],
      ["抬竿", "捧鱼", "接住啦，好滑！"],
      ["招手", "蹲下", "还这么小，快游回去吧。"],
    ],
  ],
  [
    "苹果品尝会",
    "乙接住甲递来的苹果，咬了一口，酸得直摇头。",
    [
      ["摘苹果", "探头", "这个红得最早。"],
      ["递苹果", "吃苹果", "唔……"],
      ["大笑", "摇头", "下回等它再红一点儿吧。", 1],
    ],
  ],
  [
    "双人早操",
    "甲和乙面对面伸展胳膊，最后一起跳了三下。",
    [
      ["伸展", "伸展", "先把手举高。"],
      ["压腿", "压腿", "弯腰的时候别憋气。"],
      ["运动", "运动", "一，二，三。收工！"],
    ],
  ],
  [
    "听风铃",
    "甲举起小铜铃，乙听着铃声，给它系了一条红缎带。",
    [
      ["系风铃", "远眺", "铃声好像一直传到了岛上。"],
      ["系风铃", "举缎带", "我来系根带子。"],
      ["举铃", "招手", "现在连风往哪吹都看得见。"],
    ],
  ],
  [
    "读故事",
    "乙读到故事最紧张的地方，甲用双手扮了一只大灰狼，把乙吓了一跳。",
    [
      ["探头", "工作", "它悄悄推开了门……", 1],
      ["拍翅", "起跳", "嗷呜！"],
      ["鞠躬", "大笑", "幸好书里的狼没有你这么大声。", 1],
    ],
  ],
  [
    "抽签",
    "乙从甲手中抽到一张写着明日请早的纸条。甲把最后一块烤面包塞给了乙。",
    [
      ["递信", "接住", "试试今天的手气。"],
      ["探头", "读信", "明日请早？"],
      ["递面包", "点头", "别急，这块面包是安慰奖。"],
    ],
  ],
].map(([name, summary, beats, delta = 1], id) => ({ name, summary, beats, delta, id }));

export function choices(place, hour, bond = 0) {
  const featured = [];
  if (bond < 0) featured.push(12);
  if (/雪/.test(place)) featured.push(15);
  if (/栈桥|湖岸|月贝/.test(place)) featured.push(18, 5);
  if (/苹果|枫糖/.test(place)) featured.push(19);
  if (/花园|松林|草甸/.test(place)) featured.push(14);
  if (/屿|灯台|渡口/.test(place)) featured.push(21);
  if (hour < 6 || hour >= 18) featured.push(16, 17);
  if (hour >= 6 && hour < 10) featured.push(20);
  if (hour >= 11 && hour < 15) featured.push(1, 10);
  return [...new Set([...featured, 0, 1, 2, 3, 4, 6, 7, 8, 9, 11, 13, 22, 23])].map(
    (i) => scenes[i],
  );
}

export const describe = (scene, a, b) => scene.summary.replaceAll("甲", a).replaceAll("乙", b);
export function interactions({
  people,
  record,
  score,
  place,
  focus,
  day,
  hour,
  toast,
  level = () => 4,
  recent = [],
}) {
  const playing = new Set(),
    metAt = new Map();
  const pair = (a, b) => Math.min(a.id, b.id) * 10 + Math.max(a.id, b.id);
  let time = 0,
    nextCheck = 1.7,
    notifyAt = 5;
  const ready = (p) => !p.sceneAction && !p.away && !p.trip && !(p.fall > 0) && !(p.busy > 0);
  function begin(a, b, script, manual = false) {
    if (!ready(a) || !ready(b) || !withinReach(a, b, 3.9)) return false;
    const location = place(a);
    const action = {
      a,
      b,
      script,
      manual,
      start: time,
      beat: -1,
      location,
      cancel() {
        if (!playing.delete(action)) return;
        for (const p of [a, b]) {
          p.sceneAction = null;
          p.act = "散步";
          p.greeted = time + 22;
          p.btn?.classList.remove("talking");
          p.wave = 0;
        }
      },
    };
    for (const p of [a, b]) {
      p.sceneAction = action;
      p.wave = 0;
      p.btn?.classList.add("talking");
    }
    playing.add(action);
    advance(action);
    return true;
  }
  function advance(action) {
    const { a, b, script, location } = action;
    if (a.away || b.away || a.fall > 0 || b.fall > 0 || a.pos.distanceTo(b.pos) > 4.3) {
      action.cancel();
      return;
    }
    const elapsed = time - action.start,
      beat = Math.floor(elapsed / 2.25);
    if (beat >= script.beats.length) {
      action.cancel();
      metAt.set(pair(a, b), time);
      record(a, b, script, location, day(), hour());
      return;
    }
    if (beat === action.beat) return;
    action.beat = beat;
    const [left, right, line, side = beat % 2] = script.beats[beat];
    a.act = left;
    b.act = right;
    a.root.rotation.y = Math.atan2(b.pos.x - a.pos.x, b.pos.z - a.pos.z);
    b.root.rotation.y = a.root.rotation.y + Math.PI;
    for (const p of [a, b]) {
      p.beatAt = time;
      if (p.act === "招手") p.wave = 2.2;
    }
    action.line = line;
    action.speaker = side ? b : a;
  }
  function update(t, leader, inside) {
    time = t;
    for (const action of playing) advance(action);
    if (inside || time < nextCheck) return;
    nextCheck = t + 0.6;
    const available = people.filter(
      (p) =>
        p !== leader &&
        !p.follow &&
        ready(p) &&
        (p.greeted || 0) < t &&
        !(p.pause > 0) &&
        region(p.pos.x) < level(),
    );
    for (let i = 0; i < available.length; i++)
      for (let j = i + 1; j < available.length; j++) {
        let a = available[i],
          b = available[j];
        const gap = a.pos.distanceTo(b.pos);
        if (
          gap < 1.1 ||
          gap > 3.25 ||
          a.sceneAction ||
          b.sceneAction ||
          time - (metAt.get(pair(a, b)) ?? -500) < 135
        )
          continue;
        if ((a.id + b.id + day() + Math.floor(t)) % 2) [a, b] = [b, a];
        const options = choices(place(a), hour(), score(a, b)).filter(
          (s) => !recent.includes(s.id),
        );
        const script =
          score(a, b) < 0
            ? scenes[12]
            : options[(day() + a.id * 3 + b.id + Math.floor(time / 6)) % options.length];
        if (
          begin(a, b, script) &&
          focus() !== a &&
          focus() !== b &&
          playing.size === 1 &&
          t > notifyAt &&
          !leader
        ) {
          toast(a.name + "和" + b.name + "正在一起玩，点亮起的头像去看看。");
          notifyAt = t + 42;
        }
      }
  }
  return { update, begin, playing };
}
