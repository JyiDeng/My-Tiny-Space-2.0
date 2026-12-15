const day = 86400000;
export function townTime(state, now) {
  if (state.real) {
    const date = new Date(now);
    return ((now - date.getTimezoneOffset() * 60000) % day) / 3600000;
  }
  // At normal speed one real second is one town minute.
  return (state.hour + (Math.max(0, now - state.at) * state.rate) / 60000) % 24;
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
    )
      return s;
  } catch {}
  return { real: false, hour: 9.35, rate: 1, at: now };
}
