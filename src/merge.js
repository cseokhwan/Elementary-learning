// 두 기기의 기록을 합칩니다. 맞힌 것과 도장은 더하기만 하고, 껐다 켤 수 있는 표시는 나중에 누른 쪽을 따릅니다.
const DAY = /^\d{4}-\d{1,2}-\d{1,2}$/;
const WORD = /^[가-힣]{1,10}$/;
const NAME = /^[a-z][a-z-]{0,19}$/;
const MAX_LIST = 4000;

const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const strings = (v, ok) => (Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === 'string' && ok.test(x)))].slice(-MAX_LIST) : []);
const count = (v, max) => Math.min(Math.max(Math.floor(Number(v)) || 0, 0), max);
const dayOf = (v) => (typeof v === 'string' && DAY.test(v) ? v : '');
const num = (day) => { const [y, m, d] = (day || '0-0-0').split('-').map(Number); return y * 10000 + m * 100 + d; };
const marks = (v, now) => Object.fromEntries(Object.entries(obj(v))
  .filter(([k, m]) => NAME.test(k) && Array.isArray(m)).slice(0, 40)
  .map(([k, m]) => [k, [m[0] === true, count(m[1], now + 6e5)]]));

export const clean = (raw, now = Date.now()) => {
  const x = obj(raw);
  const daily = obj(x.daily);
  const habits = obj(x.habits);
  const part = (p) => ({ words: Array.isArray(obj(p).words) ? [...new Set(p.words.filter((n) => Number.isInteger(n) && n >= 0 && n < 50))] : [], sums: count(obj(p).sums, 50) });
  return {
    stamps: strings(x.stamps, DAY),
    habitDays: strings(x.habitDays, DAY),
    words: strings(x.words, WORD),
    lines: strings(x.lines, WORD),
    daily: { day: dayOf(daily.day), 1: part(daily[1]), 2: part(daily[2]) },
    habits: { day: dayOf(habits.day), of: count(habits.of, 40), marks: marks(habits.marks, now) },
    ready: marks(x.ready, now),
  };
};

const both = (a, b) => [...new Set([...a, ...b])].slice(-MAX_LIST);
const newer = (a, b) => {
  const out = { ...a };
  for (const [k, m] of Object.entries(b)) if (!out[k] || m[1] > out[k][1] || (m[1] === out[k][1] && m[0])) out[k] = m;
  return out;
};
const full = (h) => h.of > 0 && Object.values(h.marks).filter((m) => m[0]).length >= h.of;

// a, b는 clean()을 거친 값입니다
export const merge = (a, b) => {
  const day = num(a.daily.day) - num(b.daily.day);
  const part = (g) => ({ words: both(a.daily[g].words, b.daily[g].words), sums: Math.max(a.daily[g].sums, b.daily[g].sums) });
  const habit = num(a.habits.day) - num(b.habits.day);
  const past = habit > 0 ? b.habits : habit < 0 ? a.habits : null;
  return {
    stamps: both(a.stamps, b.stamps),
    // 지난 날의 습관을 모두 해냈다면 그 날짜를 남깁니다
    habitDays: both(both(a.habitDays, b.habitDays), past && past.day && full(past) ? [past.day] : []),
    words: both(a.words, b.words),
    lines: both(a.lines, b.lines),
    daily: day > 0 ? a.daily : day < 0 ? b.daily : { day: a.daily.day, 1: part(1), 2: part(2) },
    habits: habit > 0 ? a.habits : habit < 0 ? b.habits : { day: a.habits.day, of: Math.max(a.habits.of, b.habits.of), marks: newer(a.habits.marks, b.habits.marks) },
    ready: newer(a.ready, b.ready),
  };
};
