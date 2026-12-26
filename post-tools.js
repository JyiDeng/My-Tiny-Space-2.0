import "./post-tools.css";
// Small, original props for the postal route. The clickable object and its
// caption share a real button, so every puzzle also works from a keyboard.
const svg = (body, size = 80) =>
  `<svg aria-hidden="true" viewBox="0 0 ${size} ${size}" fill="none" stroke="#562d20" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const marks = {
  苹果: [
    "#b74528",
    `<path d="M40 27c-15-11-27 4-21 20 4 11 10 19 21 14 11 5 17-3 21-14 6-16-6-31-21-20Z" fill="currentColor"/><path d="M40 29q-1-13 7-17m-7 10q-14 2-15-10 11 0 15 10Z"/><path d="M25 42q-1-9 7-10" stroke="#fff1c8" stroke-width="4"/>`,
  ],
  松树: [
    "#206654",
    `<path fill="currentColor" d="M40 11 23 34h8L19 47h9L15 60h50L52 47h9L49 34h8Z"/><path stroke-width="6" d="M40 60v7"/><path stroke="#fff1c8" d="m33 33 7-3 7 3m-15 12 8-3 8 3"/>`,
  ],
  水波: [
    "#2e6681",
    `<circle cx="48" cy="26" r="9" fill="currentColor"/><path d="m15 35 15-14 10 11" /><path stroke-width="5" d="M14 40q7-6 14 0t14 0 14 0 10 0M16 50q7-6 14 0t14 0 14 0 6 0M23 60q6-5 12 0t12 0 10 0"/>`,
  ],
};
function emblem(name) {
  return `<g stroke="currentColor" stroke-width="2.7">${marks[name][1]}</g>`;
}
const seal = (name) =>
  svg(`
  <g color="${marks[name][0]}">
  <path fill="#7d3923" d="M27 41V27C16 23 13 4 40 4s24 19 13 23v14"/>
  <path fill="#c06731" stroke="none" d="M29 39V24C9 10 47 1 54 14c0 8-8 8-8 11v14"/>
  <path stroke="#ffbc62" stroke-width="4" d="M26 15q2-5 10-5"/>
  <path fill="#ffc563" d="M22 30q18-3 36 0v12H22Z"/>
  <path fill="currentColor" d="M9 40h62v26q0 6-6 6H15q-6 0-6-6Z"/>
  <rect x="8" y="34" width="64" height="28" rx="5" fill="#ac5329"/>
  <path d="M12 38h56v15H12Z" fill="#e49143" stroke="none"/>
  <path d="M11 39h58" stroke="#ffcf75" stroke-width="3"/>
  <circle cx="40" cy="48" r="19" fill="#ffda83"/><circle cx="40" cy="48" r="16" fill="#fff1c8" stroke="#b47939"/>
  <path d="M15 47h4m42 0h4" stroke="#763e23" stroke-width="3"/>
  <g transform="translate(21 29) scale(.475)">${emblem(name)}</g></g>`);
const imprint = (name) =>
  svg(`<g color="${marks[name][0]}" stroke="currentColor">
  <circle cx="40" cy="40" r="36" stroke-width="4"/><circle cx="40" cy="40" r="31" stroke-dasharray="2 5"/>
  <g transform="translate(7 7) scale(.83)">${emblem(name)}</g></g>`);
const lantern = (n) =>
  svg(`
  <path d="M33 21Q25 3 40 3t7 18" stroke="#462423" stroke-width="5"/>
  <path d="M33 19Q25 3 40 3t7 16" stroke="#eabe78"/>
  <path fill="#884228" d="m26 23-1-8h30l-1 8Z"/>
  <path class="glass" d="M20 28q-9 20 2 37h36q11-17 2-37Z"/>
  <path class="fire" fill="#fff8bd" stroke="#ffac49" d="M42 57c12-4 1-18-2-22 1 10-15 16-2 22Z"/>
  <path d="M26 28q-6 20 1 35m27-35q6 20-1 35m-37-7q24 6 48 0m-47-20q24-6 46 0" stroke="#6d3b26"/>
  <path d="M23 41v8" stroke="#fffce2" stroke-width="3" opacity=".8"/>
  <path fill="#ae6334" d="M12 29q8-1 17-9h22q9 8 17 9v4H12ZM20 64h40l3 8H17Z"/>
  <path d="M13 28h54M22 64h36m-30-47h24" stroke="#ffcd74" stroke-width="2"/>
  <path d="M22 74h36" stroke="#5b3829" stroke-width="4"/>
  <path d="M27 74h26" stroke="#ffca77"/>
  <g stroke="#4d382c" stroke-width="2.8">${Array.from({ length: n }, (_, i) => `<path d="M${40 + (i - (n - 1) / 2) * 5} 43v6"/>`).join("")}</g>`);
const objects = {
  旧船票: svg(`<g transform="rotate(-14 40 40)">
  <path fill="#dfab59" d="M4 19h72v16c-7 0-7 10 0 10v16H4V45c7 0 7-10 0-10Z"/>
  <path fill="#fff2c5" d="M10 24h60v7q-9 9 0 18v7H10v-7q9-9 0-18Z" stroke="#aa5628"/>
  <path d="M56 20v40" stroke-dasharray="2 4"/>
  <path fill="#d25f2c" d="M20 43h29l-6 7H26Z"/><path d="M35 27v13H23Zm3 3v10h8Z" fill="#6eaaa0"/>
  <path d="M23 52h23m16-22v11m0 6v2" stroke="#ae6136"/></g>`),
  一串钥匙:
    svg(`<g transform="rotate(21 40 40)"><path stroke="#ffc665" stroke-width="6" d="M24 28C0 20 15-5 39 13"/>
  <path d="M29 37v31h13v-8h-5v-6h7v-6h-8V37" fill="#b68445"/>
  <circle cx="32" cy="29" r="11" fill="#d89d4b"/><circle cx="32" cy="29" r="5" fill="#fff1c8"/>
  <g transform="rotate(-33 40 20)"><path fill="#ffbd4d" fill-rule="evenodd" d="M37 33a13 13 0 1 1 8 0v22h12v7h-7v5h5v6H37ZM36 21a5 5 0 1 0 10 0 5 5 0 1 0-10 0Z"/><path d="M40 37v32m0-57a8 8 0 0 0-8 6" stroke="#fff198" stroke-width="3"/></g>
  <path stroke="#853126" stroke-width="6" d="M18 13q12-12 20 3"/><path d="M6 8q10 5 9 11L4 27l14-1 6-15Z" fill="#d7472d"/></g>`),
  灯罩: svg(`<path d="M28 26Q17 6 40 6t12 20" stroke-width="3"/>
  <path fill="#cf7030" d="M25 23Q19 42 8 57q32 24 64 0-11-15-17-34Z"/>
  <path fill="#f59d36" d="M31 23q-2 19-9 41 18 7 36 0-7-22-9-41Z"/>
  <ellipse cx="40" cy="57" rx="32" ry="11" fill="#ffda7e"/>
  <ellipse cx="40" cy="57" rx="24" ry="6" fill="#fff1b8" stroke="#be6739"/>
  <path fill="#268079" d="M22 19q18-7 36 0v8q-18 6-36 0Z"/>
  <path d="m33 40 7-8 7 8-7 5Z" fill="#fff3bd"/>`),
};
const compass = svg(
  `
  <circle cx="80" cy="80" r="78" fill="#b06c37"/>
  <circle cx="80" cy="80" r="75" fill="#175253" stroke="#ffd784" stroke-width="4"/>
  <circle cx="80" cy="80" r="67" stroke="#c99b54" stroke-width="1"/>
  ${Array.from({ length: 48 }, (_, i) => `<path d="M80 8v${i % 6 ? 3 : 8}" transform="rotate(${i * 7.5} 80 80)" stroke="#ffe6a0" stroke-width="${i % 6 ? 1 : 2}"/>`).join("")}
  <path d="M80 15v130M15 80h130M35 35l90 90M35 125l90-90" stroke-width=".8" stroke="#a9c8a9" opacity=".64"/>
  <circle cx="80" cy="80" r="46" fill="#133444" stroke="#cfb776" stroke-width="1.2"/>
  <path d="M46 67l16-6 12 8 24-20 9 20 9 6M56 102l15-10 21 19 12-16" stroke="#649093" stroke-width="1.2"/>
  <g fill="#ffedb7" stroke="none">
  ${[
    [46, 67],
    [62, 61],
    [74, 69],
    [98, 49],
    [107, 69],
    [116, 75],
    [56, 102],
    [71, 92],
    [92, 111],
    [104, 95],
    [52, 82],
    [89, 60],
    [116, 88],
    [79, 118],
  ]
    .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.4 : 2.4}"/>`)
    .join("")}
  </g>
  <g stroke="none" font-size="14" font-weight="bold" fill="#ffebaf" text-anchor="middle">
  <text x="80" y="30">北</text><text x="80" y="141">南</text><text x="24" y="85">西</text></g>
  <path class="beacon" fill="#ffca49" stroke="#fff9c7" stroke-width="1.2" d="m138 66 3 10 10 4-10 3-3 11-3-11-10-3 10-4Z"/>
  <g class="scope"><g transform="translate(10 10) scale(.875)">
  <path d="M74 90h12v21H74Z" fill="#b5722f"/>
  <rect x="71" y="107" width="18" height="9" rx="2" fill="#ffc866"/>
  <path d="M68 35h24l-4 62H72Z" fill="#e69739"/>
  <path d="M73 37h6v51h-4Z" fill="#ffea90" stroke="none"/>
  <path d="M87 37h5l-4 52h-4Z" fill="#9e512d" stroke="none"/>
  <rect x="64" y="28" width="32" height="12" rx="4" fill="#ffca64"/>
  <path d="M67 32h26M71 46h18m-17 9h16" stroke="#fff2b1" stroke-width="3"/>
  <path d="M71 60h18v8H71Z" fill="#bd602d"/>
  <circle cx="80" cy="80" r="15" fill="#ffc060"/>
  <circle cx="80" cy="80" r="10" fill="#914121"/>
  <path fill="#ffde81" d="m80 73 5 7-5 7-5-7Z"/>
  </g></g>`,
  160,
);

function rotaryDial(dial, turn) {
  const point = (e) => {
    const { x, y, width, height } = dial.getBoundingClientRect();
    const u = e.clientX - x - width * 0.5,
      v = e.clientY - y - height * 0.5;
    if (Math.hypot(u, v) < width * 0.09) return;
    turn(Math.round((Math.atan2(u, -v) * 4) / Math.PI), true);
  };
  dial.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    dial.setPointerCapture(e.pointerId);
    point(e);
  };
  dial.onpointermove = (e) => {
    if (dial.hasPointerCapture(e.pointerId)) point(e);
  };
  dial.onkeydown = (e) => {
    if (["ArrowRight", "ArrowUp", "ArrowLeft", "ArrowDown", "Home", "End"].includes(e.key)) {
      e.preventDefault();
      if (e.key === "Home" || e.key === "End") turn(e.key === "Home" ? 0 : 7, true);
      else turn(e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : -1);
    }
  };
}

// Four compact values are sufficient for a half-solved chapter. They belong
// to the town rather than the resident currently holding the clue.
export function setupPuzzle({ index, board, hint, done, button, stored, save }) {
  board.classList.add(["", "seal-board", "lamp-board", "attic-board", "star-board"][index]);
  hint.setAttribute("role", "status");
  const tool = (name, picture, activate) => {
    const control = button(name, activate, board);
    control.className = "tool";
    control.insertAdjacentHTML("afterbegin", picture);
    return control;
  };
  function result(solved, text) {
    done.hidden = !solved;
    board.classList.toggle("solved", solved);
    hint.textContent = text;
  }
  if (index === 1) {
    const solution = ["苹果", "松树", "水波"];
    let progress = Number.isInteger(stored) && stored >= 0 && stored <= 3 ? stored : 0;
    const strip = document.createElement("div");
    strip.className = "stamp-strip";
    strip.setAttribute("aria-hidden", "true");
    const impressions = solution.map((name) => {
      const slot = document.createElement("span");
      slot.innerHTML = imprint(name);
      strip.append(slot);
      return slot;
    });
    board.append(strip);
    const stamps = ["水波", "苹果", "松树"].map((name) =>
      tool(name, seal(name), () => {
        if (progress === 3) return;
        const fits = name === solution[progress];
        progress = fits ? progress + 1 : 0;
        save(progress);
        sync(!fits);
      }),
    );
    function sync(missed = false) {
      impressions.forEach((el, i) => el.classList.toggle("pressed", i < progress));
      for (const b of stamps) b.disabled = progress === 3;
      result(
        progress === 3,
        missed
          ? "印记没接上。再看一眼邮差走过的路。"
          : progress === 3
            ? "三枚邮戳正好连成一条路。"
            : progress
              ? solution.slice(0, progress).join("　·　") + "　" + progress + " / 3"
              : "拿起一枚印章，印在信纸上。",
      );
    }
    sync();
  } else if (index === 2) {
    const lamps =
      Array.isArray(stored) && stored.length === 3 ? stored.map(Boolean) : [true, false, true];
    const controls = lamps.map((v, i) =>
      tool("", lantern(i + 1), () => {
        lamps[i] = !lamps[i];
        save(lamps);
        sync();
      }),
    );
    function sync() {
      controls.forEach((b, i) => {
        b.classList.toggle("lit", lamps[i]);
        b.setAttribute("aria-pressed", String(lamps[i]));
        const name = "一二三"[i] + "号灯 · " + (lamps[i] ? "亮" : "灭");
        if (b.lastChild.nodeType === 3) b.lastChild.nodeValue = name;
        else b.append(name);
      });
      const correct = lamps.join() === "false,true,false";
      result(correct, correct ? "枫糖岛来信号了。" : "碰一下灯罩，就能点灯或熄灯。");
    }
    sync();
  } else if (index === 3) {
    const notes = [
      ["旧船票", "六张票，六个村名。终点都是湖边那段小木桥。"],
      ["一串钥匙", "六把钥匙都挂着一块小木牌，上面刻着避雨棚的号码。"],
      ["灯罩", "灯罩里写着六户人家的姓。字迹被雨水洇开了一半。"],
    ];
    const seen = new Set(
      (Array.isArray(stored) ? stored : []).filter((i) => Number.isInteger(i) && notes[i]),
    );
    const controls = notes.map(([label], j) =>
      tool(label, objects[label], () => {
        seen.delete(j);
        seen.add(j);
        save([...seen]);
        sync();
      }),
    );
    function sync() {
      const latest = [...seen].at(-1);
      controls.forEach((b, i) => {
        b.classList.toggle("seen", seen.has(i));
        b.setAttribute("aria-pressed", String(latest === i));
      });
      result(seen.size === notes.length, notes[latest]?.[1] || "选一件阁楼里的旧物，仔细看看。");
    }
    sync();
  } else if (index === 4) {
    let dir = Number.isInteger(stored) ? stored % 8 : 0;
    button("向左转", () => turn(-1), board);
    const dial = document.createElement("div");
    dial.className = "dial";
    dial.setAttribute("role", "slider");
    dial.setAttribute("aria-label", "望远镜朝向");
    dial.setAttribute("aria-valuemin", "0");
    dial.setAttribute("aria-valuemax", "7");
    dial.tabIndex = 0;
    dial.innerHTML = compass;
    board.append(dial);
    button("向右转", () => turn(1), board);
    function turn(n, absolute = false) {
      const delta = absolute ? n - dir : n;
      const amount = ((((delta + 4) % 8) + 8) % 8) - 4;
      dir += amount;
      const i = ((dir % 8) + 8) % 8;
      const heading = ["北", "东北", "东", "东南", "南", "西南", "西", "西北"][i];
      if (amount) save(i);
      dial.setAttribute("aria-valuenow", i);
      dial.setAttribute("aria-valuetext", heading);
      dial.querySelector(".scope").style.transform = `rotate(${dir * 45}deg)`;
      result(i === 2, i === 2 ? "正东 · 是塔顶的灯！" : heading + "　·　可以直接拨动镜筒");
    }
    rotaryDial(dial, turn);
    turn(0);
  }
}
