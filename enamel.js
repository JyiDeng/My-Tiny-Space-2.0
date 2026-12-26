// Original painted badges on a shared 40-unit enamel plaque.
const art = {
  door: `<rect x="6" y="3" width="24" height="33" rx="2" fill="#8e4831"/><path fill="#8dd6dd" d="M10 7h16v26H10Z"/><path d="m10 7 14 4v27l-14-5Z" fill="#e79a45"/><path d="m13 11 7 2v7l-7-2Z" fill="#fff0af"/><circle cx="20" cy="24" r="1.6" fill="#ffe68f"/><path fill="#40998a" d="M26 20h5v-4l7 7-7 7v-4h-5Z"/>`,
  map: `<path fill="#fff0bc" d="m3 8 11 3L25 6l12 4-2 24-11-4-10 5-11-4Z"/><path fill="#8fcd9b" d="M4 21l5-4 5 1 6-4 8-1 8 3-1 10-10 3-8-1-9 2-4-2Z" stroke="none"/><path stroke="#d19550" d="M14 12v22m11-27-1 22"/><path d="M8 26q3-7 8-3t9-4" stroke="#9f4534" stroke-dasharray="2,3"/><path fill="#dc5232" d="M20 13a7 7 0 1 1 14 0q0 4-7 11-7-7-7-11Z"/><circle cx="27" cy="13" r="2.5" fill="#fff2c0" stroke="none"/>`,
  pack: `<path d="M15 12V7a5 4 0 0 1 10 0v4" stroke-width="3"/><rect x="3" y="19" width="34" height="14" rx="3" fill="#458282"/><rect x="7" y="9" width="26" height="27" rx="5" fill="#be6136"/><path fill="#efa752" d="M6 13q1-5 6-5h16q5 0 6 5v6q-10 6-28 0Z"/><rect fill="#f2b25b" x="11" y="24" width="18" height="9" rx="2"/><path d="M14 11v13m12-13v13" stroke="#814324" stroke-width="3"/><path d="M12 19h4m8 0h4" stroke="#ffdf82" stroke-width="3"/><path stroke="#fff3c0" d="M10 13l2-2m6 16h7"/>`,
  diary: `<path fill="#954a2d" d="m8 7 23-3 3 28-24 4q-4 0-4-4V11Z"/><path fill="#ffdf9c" d="m11 29 22-3 2 7-23 4c-5 0-7-6-1-8Z"/><path fill="#35877e" d="m7 8 22-4q3 0 3 3l2 20-24 3q-3 0-4 3V11Z"/><path d="m11 8 1 21" stroke="#f4b54a" stroke-width="3"/><path fill="#fff3d3" d="m18 23 1-7q5-10 13-10-2 13-9 14Z"/><path d="m17 25 10-13"/><path fill="#bc3637" d="m23 30 6-1 1 9-4-3-3 3Z"/>`,
  calendar: `<path fill="#e0a44e" d="M2 9h33v24H2Z" transform="rotate(-9 20 20)"/><rect x="5" y="9" width="32" height="25" rx="2" fill="#fff1c6"/><path fill="#90d8db" d="M8 12h26v15H8Z" stroke="none"/><circle cx="26" cy="17" r="4" fill="#ffb83d" stroke="none"/><path fill="#49917c" d="m8 27 8-12 7 8 4-3 7 7Z"/><path d="M9 30h6"/><circle cx="30.5" cy="29" r="6.5" fill="#e56a43"/><path stroke="#fffbd2" d="m28 29 2 2 3-4"/>`,
  wax: `<path fill="#f9d689" d="m6 7 30 3-2 23-31-4z"/><path fill="#fdf0c1" d="m3 13 16-9 16 11-15 10Z"/><path fill="#ffe6a0" d="M3 13v19h32V15L20 26Z"/><path d="m4 31 11-9m9 0 10 9"/><path fill="#cc492f" d="M26 20l3 3 4-1 1 4 3 3-3 3-1 4-4-1-3 3-3-3-4 1-1-4-3-3 3-3 1-4 4 1Z"/><circle cx="26" cy="29" r="4.5" fill="#eb6545"/><path stroke="#ffe9ac" d="M26 26v6m-3-3h6"/>`,
};
export function enamel() {
  for (const [id, d] of Object.entries(art)) {
    const b = document.querySelector(id === "wax" ? ".wax" : "#" + id);
    const svg = `<svg viewBox="0 0 40 40" fill="none" stroke="#543825" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${d}</svg>`;
    b.insertAdjacentHTML("afterbegin", svg);
    if (b.title) b.setAttribute("aria-label", b.title);
  }
}
