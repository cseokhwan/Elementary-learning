// 두 기기의 기록을 합칩니다. 맞힌 것과 도장은 더하기만 하고, 껐다 켤 수 있는 표시는 나중에 누른 쪽을 따릅니다.
const DAY = /^\d{4}-\d{1,2}-\d{1,2}$/;
const WORD = /^[가-힣]{1,10}$/;
const GRADES = [1, 2, 3, 4, 5, 6];
const TERM = /^[가-힣0-9][가-힣0-9 ,.]{0,23}$/;
const NAME = /^[a-z][a-z-]{0,19}$/;
const MAX_LIST = 4000;
const MAX_MISSED = 300;
const MAX_LOG = 70;
const MAX_EVENTS = 400;

const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const strings = (v, ok) => (Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === 'string' && ok.test(x)))].slice(-MAX_LIST) : []);
const count = (v, max) => Math.min(Math.max(Math.floor(Number(v)) || 0, 0), max);
const dayOf = (v) => (typeof v === 'string' && DAY.test(v) ? v : '');
const num = (day) => { const [y, m, d] = (day || '0-0-0').split('-').map(Number); return y * 10000 + m * 100 + d; };
const marks = (v, now) => Object.fromEntries(Object.entries(obj(v))
  .filter(([k, m]) => NAME.test(k) && Array.isArray(m)).slice(0, 200)
  .map(([k, m]) => [k, [m[0] === true, count(m[1], now + 6e5)]]));

const stars = (v) => Object.fromEntries(Object.entries(obj(v)).filter(([d]) => DAY.test(d)).slice(-MAX_LIST).map(([d, n]) => [d, count(n, 60)]));
const whole = (v) => (Array.isArray(v) ? [...new Set(v.filter((n) => Number.isInteger(n) && n >= 0 && n < 10000))].slice(0, MAX_LIST) : []);

// 틀린 문제: 문제 번호마다 [몇 번째 단계, 다시 나오는 날, 고친 때]
const ASKED = /^(w:[1-6]:\d{1,4}|m:[a-z][a-z-]{0,19}:\d{1,4}|p:[1-6]:[12]-\d{1,2}|s:[1-6]:(?:\d{1,2}_)?\d{1,3}(?:[./]\d{1,2})?[-+×÷](?:\d{1,2}_)?\d{1,3}(?:[./]\d{1,2})?)$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const dateOf = (v) => (typeof v === 'string' && DATE.test(v) ? v : '');
const latest = (all, n, at) => Object.fromEntries(Object.entries(all).sort((a, b) => at(b[1]) - at(a[1])).slice(0, n));
const missed = (v, now) => latest(Object.fromEntries(Object.entries(obj(v)).filter(([k, m]) => ASKED.test(k) && Array.isArray(m)).map(([k, m]) => [k, [count(m[0], 3), dateOf(m[1]), count(m[2], now + 6e5)]])), MAX_MISSED, (m) => m[2]);
// 날마다 과목마다 [푼 문제, 한 번이라도 틀린 문제]
const log = (v) => Object.fromEntries(Object.entries(obj(v)).filter(([d]) => DAY.test(d)).sort((a, b) => num(b[0]) - num(a[0])).slice(0, MAX_LOG)
  .map(([d, all]) => [d, Object.fromEntries(Object.entries(obj(all)).filter(([k, n]) => NAME.test(k) && Array.isArray(n)).slice(0, 20).map(([k, n]) => [k, [count(n[0], 999), count(n[1], 999)]]))]));
// 달력 일정: 번호마다 [고친 때, 일정]. 지운 일정은 null로 남겨 다른 기기에서도 지웁니다
const EVENT = /^[0-9a-f]{8}$/;
const plan = (e) => {
  const x = obj(e);
  const t = typeof x.t === 'string' ? x.t.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 30) : '';
  return t && dateOf(x.d) ? { t, d: x.d, h: typeof x.h === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(x.h) ? x.h : '', r: ['w', 'y'].includes(x.r) ? x.r : '' } : null;
};
const events = (v, now) => latest(Object.fromEntries(Object.entries(obj(v)).filter(([id, m]) => EVENT.test(id) && Array.isArray(m)).map(([id, m]) => [id, [count(m[0], now + 6e5), plan(m[1])]])), MAX_EVENTS, (m) => m[0]);
const pre = (v, now) => [count(v?.[0], 2100), v?.[1] === true, count(v?.[2], now + 6e5)];
const preDates = (v, now) => Object.fromEntries(Object.entries(obj(v)).filter(([k, m]) => NAME.test(k) && Array.isArray(m)).slice(0, 30).map(([k, m]) => [k, [dateOf(m[0]), count(m[1], now + 6e5)]]));

// 아이 이름과 어른이 적은 글: [글, 고친 때]
const line = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max) : '');
const said = (v, max, now) => [line(v?.[0], max), count(v?.[1], now + 6e5)];
// 할 일 고르기: 뺀 할 일, 더한 할 일(지운 것은 null), 순서
const OWN = /^own-[a-z]{1,16}$/;
const todo = (v) => { const x = obj(v); const t = line(x.t, 20); return t ? { t, w: x.w === 'am' ? 'am' : 'pm' } : null; };
const chores = (v, now) => {
  const x = obj(v);
  return {
    hide: marks(x.hide, now),
    own: latest(Object.fromEntries(Object.entries(obj(x.own)).filter(([id, m]) => OWN.test(id) && Array.isArray(m)).map(([id, m]) => [id, [count(m[0], now + 6e5), todo(m[1])]])), 60, (m) => m[0]),
    order: [strings(x.order?.[0], NAME).slice(0, 60), count(x.order?.[1], now + 6e5)],
  };
};
// 쓴 한자: 글자마다 [단계, 마지막으로 본 날]
const hanja = (v) => Object.fromEntries(Object.entries(obj(v)).filter(([c, x]) => /^[\u3400-\u9fff\uf900-\ufaff]$/.test(c) && Array.isArray(x)).slice(0, 1200).map(([c, x]) => [c, [count(x[0], 5), count(x[1], 99999)]]));
const further = (a = {}, b = {}) => { const out = { ...a }; for (const [c, x] of Object.entries(b)) if (!out[c] || x[1] > out[c][1] || (x[1] === out[c][1] && x[0] > out[c][0])) out[c] = x; return out; };
const gift = (v, now) => [v?.[0] === true, [5, 10, 15, 20].includes(v?.[1]) ? v[1] : 10, line(v?.[2], 40), count(v?.[3], now + 6e5)];

const cleanRecord = (raw, now) => {
  const x = obj(raw);
  const daily = obj(x.daily);
  const habits = obj(x.habits);
  const part = (p) => ({ words: Array.isArray(obj(p).words) ? [...new Set(p.words.filter((n) => Number.isInteger(n) && n >= 0 && n < 50))] : [], sums: count(obj(p).sums, 50) });
  const spots = (v) => [...new Set((Array.isArray(v) ? v : []).filter((n) => Number.isInteger(n) && n >= 0 && n < 50))];
  const more = Object.fromEntries(Object.entries(obj(daily.more)).filter(([k]) => NAME.test(k)).slice(0, 40).map(([k, v]) => [k, spots(v)]));
  return {
    pic: [typeof x.pic?.[0] === 'string' && NAME.test(x.pic[0]) ? x.pic[0] : '', count(x.pic?.[1], now + 6e5)],
    grade: [count(x.grade?.[0], 6), count(x.grade?.[1], now + 6e5)],
    stamps: strings(x.stamps, DAY),
    habitDays: strings(x.habitDays, DAY),
    words: strings(x.words, WORD),
    lines: strings(x.lines, WORD),
    terms: strings(x.terms, TERM),
    daily: { day: dayOf(daily.day), ...Object.fromEntries(GRADES.map((g) => [g, part(daily[g])])), more },
    habits: { day: dayOf(habits.day), of: count(habits.of, 40), marks: marks(habits.marks, now) },
    ready: marks(x.ready, now),
    earned: stars(x.earned),
    stuck: whole(x.stuck),
    bonus: { day: dayOf(obj(x.bonus).day), marks: marks(obj(x.bonus).marks, now) },
    missed: missed(x.missed, now),
    log: log(x.log),
    events: events(x.events, now),
    pre: pre(x.pre, now),
    preDates: preDates(x.preDates, now),
    called: said(x.called, 10, now),
    chores: chores(x.chores, now),
    gift: gift(x.gift, now),
    level: said(x.level, 3, now),
    hanja: hanja(x.hanja),
    hanjaLv: said(x.hanjaLv, 3, now),
    cheer: said(x.cheer, 40, now),
  };
};

const both = (a, b) => [...new Set([...a, ...b])].slice(-MAX_LIST);
const newer = (a, b) => {
  const out = { ...a };
  for (const [k, m] of Object.entries(b)) if (!out[k] || m[1] > out[k][1] || (m[1] === out[k][1] && m[0])) out[k] = m;
  return out;
};
// 두 쪽에 다 있으면 나중에 고친 쪽을 남깁니다
const recent = (a, b, at) => { const out = { ...a }; for (const [k, m] of Object.entries(b)) if (!out[k] || at(m) > at(out[k])) out[k] = m; return out; };
const mostOf = (a, b) => Object.fromEntries(both(Object.keys(a), Object.keys(b)).map((d) => [d, Object.fromEntries(both(Object.keys(a[d] ?? {}), Object.keys(b[d] ?? {})).map((k) => [k, [0, 1].map((i) => Math.max(a[d]?.[k]?.[i] ?? 0, b[d]?.[k]?.[i] ?? 0))]))]));
const full = (h) => h.of > 0 && Object.values(h.marks).filter((m) => m[0]).length >= h.of;

const last = (a, b) => (b[0] && (!a[0] || b[1] > a[1]) ? b : a);
const mergeRecord = (a, b) => {
  const day = num(a.daily.day) - num(b.daily.day);
  // 4학년부터의 칸이 없던 때에 저장한 기록도 있습니다
  const part = (g) => ({ words: both(a.daily[g]?.words ?? [], b.daily[g]?.words ?? []), sums: Math.max(a.daily[g]?.sums ?? 0, b.daily[g]?.sums ?? 0) });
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
    daily: day > 0 ? a.daily : day < 0 ? b.daily : { day: a.daily.day, ...Object.fromEntries(GRADES.map((g) => [g, part(g)])), more: Object.fromEntries(both(Object.keys(a.daily.more), Object.keys(b.daily.more)).map((k) => [k, both(a.daily.more[k] ?? [], b.daily.more[k] ?? [])])) },
    habits: habit > 0 ? a.habits : habit < 0 ? b.habits : { day: a.habits.day, of: Math.max(a.habits.of, b.habits.of), marks: newer(a.habits.marks, b.habits.marks) },
    ready: newer(a.ready, b.ready),
    // 별은 날마다 많은 쪽을, 붙인 스티커는 모두 남깁니다
    earned: Object.fromEntries(both(Object.keys(a.earned), Object.keys(b.earned)).map((d) => [d, Math.max(a.earned[d] ?? 0, b.earned[d] ?? 0)])),
    stuck: both(a.stuck, b.stuck),
    missed: latest(recent(a.missed, b.missed, (m) => m[2]), MAX_MISSED, (m) => m[2]),
    log: log(mostOf(a.log, b.log)),
    events: latest(recent(a.events, b.events, (m) => m[0]), MAX_EVENTS, (m) => m[0]),
    pre: b.pre[2] > a.pre[2] ? b.pre : a.pre,
    preDates: recent(a.preDates, b.preDates, (m) => m[1]),
    called: b.called[1] > a.called[1] ? b.called : a.called,
    chores: { hide: newer(a.chores.hide, b.chores.hide), own: latest(recent(a.chores.own, b.chores.own, (m) => m[0]), 60, (m) => m[0]), order: b.chores.order[1] > a.chores.order[1] ? b.chores.order : a.chores.order },
    gift: b.gift[3] > a.gift[3] ? b.gift : a.gift,
    hanja: further(a.hanja, b.hanja),
    hanjaLv: b.hanjaLv?.[1] > (a.hanjaLv?.[1] ?? 0) ? b.hanjaLv : a.hanjaLv ?? b.hanjaLv,
    level: b.level?.[1] > (a.level?.[1] ?? 0) ? b.level : a.level ?? b.level,
    cheer: b.cheer[1] > a.cheer[1] ? b.cheer : a.cheer,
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
