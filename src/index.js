import { DurableObject } from 'cloudflare:workers';
import { clean, merge } from './merge.js';

const KINDS = ['아이폰', '아이패드', '안드로이드폰', '태블릿', '컴퓨터'];
const MAX_DEVICES = 10;
const PAIR_MS = 10 * 60 * 1000;
const DAY_MS = 864e5;
const KEEP_MS = 400 * DAY_MS;

const hex = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, '0')).join('');
const hash = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, '0')).join('');

/* 한 집 아이들의 기록과, 그 기록을 함께 쓰는 기기 목록 */
export class Book extends DurableObject {
  view(devices) { return devices.map(({ id, kind, joined, seen }) => ({ id, kind, joined, seen })); }

  touch() { return this.ctx.storage.setAlarm(Date.now() + KEEP_MS); }

  put(raw) {
    const old = this.ctx.storage.kv.get('data');
    const data = merge(clean(old), clean(raw));
    if (JSON.stringify(data) !== JSON.stringify(old)) this.ctx.storage.kv.put('data', data);
    // 아이를 나누기 전 화면이 아직 열려 있으면 그 화면이 아는 모양으로 돌려줍니다
    return raw && !raw.kids ? data.kids.first ?? Object.values(data.kids)[0] : data;
  }

  async add(create, id, tokenHash, kind, raw) {
    const devices = this.ctx.storage.kv.get('devices') ?? [];
    if (!create && !devices.length) return { error: 'gone' };
    if (devices.length >= MAX_DEVICES) return { error: 'full' };
    const now = Date.now();
    devices.push({ id, tokenHash, kind, joined: now, seen: now });
    this.ctx.storage.kv.put('devices', devices);
    const data = this.put(raw);
    await this.touch();
    return { data, devices: this.view(devices) };
  }

  async sync(id, tokenHash, raw) {
    const devices = this.ctx.storage.kv.get('devices') ?? [];
    const me = devices.find((d) => d.id === id && d.tokenHash === tokenHash);
    if (!me) return { error: 'unlinked' };
    const data = this.put(raw);
    if (Date.now() - me.seen > 36e5) {
      me.seen = Date.now();
      this.ctx.storage.kv.put('devices', devices);
      await this.touch();
    }
    return { data, devices: this.view(devices) };
  }

  async check(id, tokenHash) {
    const devices = this.ctx.storage.kv.get('devices') ?? [];
    if (!devices.some((d) => d.id === id && d.tokenHash === tokenHash)) return { error: 'unlinked' };
    return devices.length >= MAX_DEVICES ? { error: 'full' } : {};
  }

  async remove(id, tokenHash, target) {
    const devices = this.ctx.storage.kv.get('devices') ?? [];
    if (!devices.some((d) => d.id === id && d.tokenHash === tokenHash)) return { error: 'unlinked' };
    const left = devices.filter((d) => d.id !== target);
    if (left.length) this.ctx.storage.kv.put('devices', left);
    else await this.clear();
    return { devices: this.view(left) };
  }

  async clear() {
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
  }

  // 400일 동안 아무 기기도 쓰지 않으면 지웁니다
  async alarm() { await this.clear(); }
}

/* 연결 번호 하나. 10분 동안, 한 번만 쓸 수 있습니다 */
export class Pair extends DurableObject {
  async offer(book) {
    const old = this.ctx.storage.kv.get('pair');
    if (old && old.until > Date.now()) return 0;
    const until = Date.now() + PAIR_MS;
    this.ctx.storage.kv.put('pair', { book, until });
    await this.ctx.storage.setAlarm(until);
    return until;
  }

  async take() {
    const pair = this.ctx.storage.kv.get('pair');
    if (!pair) return null;
    this.ctx.storage.kv.delete('pair');
    return pair.until > Date.now() ? pair.book : null;
  }

  async alarm() { await this.ctx.storage.deleteAll(); }
}

// 아이 여섯이 여섯 해 동안 쓴 기록이 110만 자쯤입니다. 저장소는 값 하나에 8MB까지 받습니다
const MAX_TEXT = 2_000_000;
const STATUS = { big: 413, unlinked: 401, gone: 404, code: 404, full: 409, bad: 400, busy: 429 };
const reply = (body) => Response.json(body, { status: body.error ? STATUS[body.error] : 200, headers: { 'cache-control': 'no-store' } });

const api = async (request, env, action) => {
  const ip = request.headers.get('cf-connecting-ip') ?? 'local';
  if (!(await env.API_LIMIT.limit({ key: ip })).success) return { error: 'busy' };
  if (['start', 'join'].includes(action) && !(await env.JOIN_LIMIT.limit({ key: ip })).success) return { error: 'busy' };

  const text = await request.text();
  if (text.length > MAX_TEXT) return { error: 'big' };
  let body;
  try { body = JSON.parse(text); } catch { return { error: 'bad' }; }
  if (!body || typeof body !== 'object') return { error: 'bad' };

  if (action === 'start' || action === 'join') {
    let book = hex(16);
    if (action === 'join') {
      if (!/^\d{8}$/.test(body.code)) return { error: 'code' };
      book = await env.PAIR.getByName(body.code).take();
      if (!book) return { error: 'code' };
    }
    const link = { book, id: hex(8), token: hex(24) };
    const kind = KINDS.includes(body.kind) ? body.kind : '컴퓨터';
    const out = await env.BOOK.getByName(book).add(action === 'start', link.id, await hash(link.token), kind, body.data);
    return out.error ? out : { link, ...out };
  }

  const { book, id, token } = body.link ?? {};
  if (!/^[0-9a-f]{32}$/.test(book) || !/^[0-9a-f]{16}$/.test(id) || !/^[0-9a-f]{48}$/.test(token)) return { error: 'unlinked' };
  const stub = env.BOOK.getByName(book);
  const proof = await hash(token);
  if (action === 'sync') return stub.sync(id, proof, body.data);
  if (action === 'remove') return stub.remove(id, proof, String(body.target));
  const ok = await stub.check(id, proof);
  if (ok.error) return ok;
  for (let i = 0; i < 5; i++) {
    const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1e8).padStart(8, '0');
    const until = await env.PAIR.getByName(code).offer(book);
    if (until) return { code, until };
  }
  return { error: 'busy' };
};

export default {
  async fetch(request, env) {
    const action = new URL(request.url).pathname.match(/^\/api\/(start|join|code|sync|remove)$/)?.[1];
    if (!action) return new Response('Not found', { status: 404 });
    if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { allow: 'POST' } });
    return reply(await api(request, env, action));
  },
};
