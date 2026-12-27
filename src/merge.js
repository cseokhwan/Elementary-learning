// 두 기기의 기록을 합칩니다. 맞힌 것과 도장은 더하기만 하고, 껐다 켤 수 있는 표시는 나중에 누른 쪽을 따릅니다.
const DAY = /^\d{4}-\d{1,2}-\d{1,2}$/;
const WORD = /^[가-힣]{1,10}$/;
const TERM = /^[가-힣][가-힣 ]{0,13}$/;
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

const stars = (v) => Object.fromEntries(Object.entries(obj(v)).filter(([d]) => DAY.test(d)).slice(-MAX_LIST).map(([d, n]) => [d, count(n, 60)]));
const whole = (v) => (Array.isArray(v) ? [...new Set(v.filter((n) => Number.isInteger(n) && n >= 0 && n < 10000))].slice(0, MAX_LIST) : []);

const cleanRecord = (raw, now) => {
  const x = obj(raw);
  const daily = obj(x.daily);
  const habits = obj(x.habits);
  const part = (p) => ({ words: Array.isArray(obj(p).words) ? [...new Set(p.words.filter((n) => Number.isInteger(n) && n >= 0 && n < 50))] : [], sums: count(obj(p).sums, 50) });
  const spots = (v) => [...new Set((Array.isArray(v) ? v : []).filter((n) => Number.isInteger(n) && n >= 0 && n < 50))];
  const more = Object.fromEntries(Object.entries(obj(daily.more)).filter(([k]) => NAME.test(k)).slice(0, 40).map(([k, v]) => [k, spots(v)]));
  return {
    pic: [typeof x.pic?.[0] === 'string' && NAME.test(x.pic[0]) ? x.pic[0] : '', count(x.pic?.[1], now + 6e5)],
    grade: [count(x.grade?.[0], 3), count(x.grade?.[1], now + 6e5)],
    stamps: strings(x.stamps, DAY),
    habitDays: strings(x.habitDays, DAY),
    words: strings(x.words, WORD),
    lines: strings(x.lines, WORD),
    terms: strings(x.terms, TERM),
    daily: { day: dayOf(daily.day), 1: part(daily[1]), 2: part(daily[2]), 3: part(daily[3]), more },
    habits: { day: dayOf(habits.day), of: count(habits.of, 40), marks: marks(habits.marks, now) },
    ready: marks(x.ready, now),
    earned: stars(x.earned),
    stuck: whole(x.stuck),
    bonus: { day: dayOf(obj(x.bonus).day), marks: marks(obj(x.bonus).marks, now) },
  };
};

const both = (a, b) => [...new Set([...a, ...b])].slice(-MAX_LIST);
const newer = (a, b) => {
  const out = { ...a };
  for (const [k, m] of Object.entries(b)) if (!out[k] || m[1] > out[k][1] || (m[1] === out[k][1] && m[0])) out[k] = m;
  return out;
};
const full = (h) => h.of > 0 && Object.values(h.marks).filter((m) => m[0]).length >= h.of;

const last = (a, b) => (b[0] && (!a[0] || b[1] > a[1]) ? b : a);
const mergeRecord = (a, b) => {
  const day = num(a.daily.day) - num(b.daily.day);
  const part = (g) => ({ words: both(a.daily[g].words, b.daily[g].words), sums: Math.max(a.daily[g].sums, b.daily[g].sums) });
  const habit = num(a.habits.day) - num(b.habits.day);
  const extra = num(a.bonus.day) - num(b.bonus.day);
  const past = habit > 0 ? b.habits : habit < 0 ? a.habits : null;
  return {
    pic: last(a.pic, b.pic),
    grade: last(a.grade, b.grade),
    stamps: both(a.stamps, b.stamps),
    // 지난 날의 습관을 모두 해냈다면 그 날짜를 남깁니다
    habitDays: both(both(a.habitDays, b.habitDays), past && past.day && full(past) ? [past.day] : []),
    words: both(a.words, b.words),
    lines: both(a.lines, b.lines),
    terms: both(a.terms, b.terms),
    daily: day > 0 ? a.daily : day < 0 ? b.daily : { day: a.daily.day, 1: part(1), 2: part(2), 3: part(3), more: Object.fromEntries(both(Object.keys(a.daily.more), Object.keys(b.daily.more)).map((k) => [k, both(a.daily.more[k] ?? [], b.daily.more[k] ?? [])])) },
    habits: habit > 0 ? a.habits : habit < 0 ? b.habits : { day: a.habits.day, of: Math.max(a.habits.of, b.habits.of), marks: newer(a.habits.marks, b.habits.marks) },
    ready: newer(a.ready, b.ready),
    // 별은 날마다 많은 쪽을, 붙인 스티커는 모두 남깁니다
    earned: Object.fromEntries(both(Object.keys(a.earned), Object.keys(b.earned)).map((d) => [d, Math.max(a.earned[d] ?? 0, b.earned[d] ?? 0)])),
    stuck: both(a.stuck, b.stuck),
    bonus: extra > 0 ? a.bonus : extra < 0 ? b.bonus : { day: a.bonus.day, marks: newer(a.bonus.marks, b.bonus.marks) },
  };
};

/* 한 집의 기록: 아이마다 하나씩, 그리고 지운 아이의 번호 */
const KID = /^(first|[0-9a-f]{8})$/;
const MAX_KIDS = 12;
// 아이를 나누기 전에 저장한 기록은 첫째 아이('first')의 것으로 봅니다
const family = (raw) => { const x = obj(raw); return x.kids ? x : Object.keys(x).length ? { kids: { first: x } } : {}; };

export const clean = (raw, now = Date.now()) => {
  const x = family(raw);
  return {
    kids: Object.fromEntries(Object.entries(obj(x.kids)).filter(([id]) => KID.test(id)).slice(0, MAX_KIDS).map(([id, rec]) => [id, cleanRecord(rec, now)])),
    removed: strings(x.removed, KID).slice(-200),
  };
};

// a, b는 clean()을 거친 값입니다
export const merge = (a, b) => {
  const removed = both(a.removed, b.removed).slice(-200);
  const ids = both(Object.keys(a.kids), Object.keys(b.kids)).filter((id) => !removed.includes(id)).slice(0, MAX_KIDS);
  return { kids: Object.fromEntries(ids.map((id) => [id, a.kids[id] && b.kids[id] ? mergeRecord(a.kids[id], b.kids[id]) : a.kids[id] ?? b.kids[id]])), removed };
};
