const dayMs = 86400000;
const localTime = (ms) => ms - new Date(ms).getTimezoneOffset() * 60000;
function elapsed(state, now) {
  return state.hour + (Math.max(0, now - state.at) * state.rate) / 60000;
}
export function townTime(state, now) {
  return state.real ? (localTime(now) % dayMs) / 3600000 : elapsed(state, now) % 24;
}
// Count crossings since the current clock mode was selected. Changing the
// slider never grants a fresh harvest. Local midnights account for DST.
export function townDay(state, now) {
  const base = state.dayAt ?? state.at;
  const count = state.real
    ? Math.floor(localTime(now) / dayMs) - Math.floor(localTime(base) / dayMs)
    : Math.floor(elapsed(state, now) / 24) - Math.floor(elapsed(state, base) / 24);
  return (state.day ?? 1) + Math.max(0, count);
}
export function setMode(state, now, real) {
  return { ...state, day: townDay(state, now), dayAt: now, real };
}
export function setTownClock(state, now, hour, rate = state.rate, day = townDay(state, now)) {
  return { day, at: now, dayAt: now, hour, rate, real: false };
}
export function loadClock(raw, now) {
  try {
    const s = JSON.parse(raw);
    if (
      typeof s.real === "boolean" &&
      [0, 1, 8].includes(s.rate) &&
      Number.isFinite(s.at) &&
      Number.isFinite(s.hour) &&
      s.hour >= 0 &&
      s.hour < 24
    ) {
      // Old saves only have a time of day. Start their adventure today.
      if (!Number.isSafeInteger(s.day) || s.day < 1 || !Number.isFinite(s.dayAt)) {
        s.day = 1;
        s.dayAt = now;
      }
      return s;
    }
  } catch {}
  return { real: false, hour: 9.35, rate: 1, at: now, day: 1, dayAt: now };
}
