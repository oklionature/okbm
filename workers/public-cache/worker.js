// 공개 표만, 비회원 열쇠로만 받아 담아 둔다. 사용자 로그인 정보는 Supabase로 넘기지 않으므로
// 누가 불러도 비회원이 보는 내용과 같다(관리자는 이 Worker를 거치지 않고 Supabase를 바로 본다).
const TABLES = new Set(['lounge_guides', 'lounge_deals', 'lounge_events', 'lounge_news', 'featured_videos', 'spots', 'feeds']);
const PURGEABLE = new Set(['lounge_guides', 'lounge_deals', 'lounge_events', 'lounge_news', 'featured_videos']);
// feeds는 사진지도처럼 공개 글만 묻는 요청만 받는다(비회원 열쇠라 어차피 공개 글만 나오지만, 아무 피드 조회나 담아 두지 않게)
function allowed(table, url) {
  if (!TABLES.has(table)) return false;
  if (table === 'feeds') return url.searchParams.get('is_published') === 'eq.true';
  return true;
}

// 박지·피드·라운지는 표가 바뀔 때마다 달라지는 판 번호를 열쇠에 넣는다
// (H14 get_spots_version, I56 get_feeds_version, I57 get_lounge_versions).
// 내용이 바뀌지 않으면 오래 담아 두고, 어느 길로 고치든 바뀌면 열쇠가 달라져 새로 받는다.
// 판 번호도 1분 담아 둔다(요청마다 Supabase에 묻지 않게). 그래서 고친 내용은 1분 안에 보인다.
const GEN_HOST = 'https://gen.romantic-public-cache.internal/';
const VERSION_RPC = { spots: 'get_spots_version', feeds: 'get_feeds_version' };
// 피드는 좋아요 수가 판 번호를 바꾸지 않으므로 사진지도 좋아요 수가 너무 묵지 않게 1시간까지만 둔다.
const TTL = { spots: '86400', feeds: '3600' };
const LOUNGE_TTL = '86400';

async function cachedRpc(env, ctx, rpc) {
  const vkey = GEN_HOST + 'rpc/' + rpc;
  const hit = await caches.default.match(vkey);
  if (hit) return JSON.parse(await hit.text());
  const r = await fetch(env.SUPABASE_URL + '/rest/v1/rpc/' + rpc, {
    method: 'POST',
    headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY, Authorization: 'Bearer ' + env.SUPABASE_PUBLISHABLE_KEY, 'content-type': 'application/json' },
    body: '{}',
  });
  if (!r.ok) return null;
  const text = await r.text();
  ctx.waitUntil(caches.default.put(vkey, new Response(text, { headers: { 'Cache-Control': 'public, max-age=60' } })));
  return JSON.parse(text);
}

// 판 번호를 못 받으면 ''를 돌려주고, 그때는 담아 두지 않고 매번 Supabase에서 받는다.
async function tableVersion(env, ctx, table) {
  if (VERSION_RPC[table]) {
    const v = await cachedRpc(env, ctx, VERSION_RPC[table]);
    return typeof v === 'string' ? v : '';
  }
  const all = await cachedRpc(env, ctx, 'get_lounge_versions');
  const v = all && typeof all[table] === 'string' ? all[table] : '';
  // 관리자 화면의 /purge도 그대로 받는다(판 번호와 겹쳐도 해가 없다).
  return v && v + '-' + (await readGen(caches.default, table));
}

function cors(h) {
  h.set('Access-Control-Allow-Origin', '*');
  h.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  h.set('Access-Control-Allow-Headers', 'authorization, content-type');
  h.set('Access-Control-Max-Age', '86400');
  return h;
}
function json(body, status) {
  return new Response(JSON.stringify(body), { status, headers: cors(new Headers({ 'content-type': 'application/json' })) });
}

async function readGen(cache, table) {
  const hit = await cache.match(GEN_HOST + table);
  return hit ? await hit.text() : '0';
}

async function serveTable(req, env, ctx, table, search) {
  const cache = caches.default;
  const gen = await tableVersion(env, ctx, table);
  const ttl = TTL[table] || LOUNGE_TTL;
  const key = new Request('https://cache.romantic-public-cache.internal/' + table + search + '#g' + gen);
  const hit = gen === '' ? null : await cache.match(key);
  if (hit) {
    const h = cors(new Headers(hit.headers));
    // 담아 둔 응답의 max-age(하루)를 그대로 내보내면 브라우저가 같은 주소를 하루 쥐고 있어 판 번호가 바뀌어도 옛 목록을 본다
    h.set('Cache-Control', 'no-store');
    h.set('x-okbm-cache', 'HIT');
    return new Response(hit.body, { status: hit.status, headers: h });
  }
  const upstream = await fetch(env.SUPABASE_URL + '/rest/v1/' + table + search, {
    headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY, Authorization: 'Bearer ' + env.SUPABASE_PUBLISHABLE_KEY, Accept: 'application/json' },
  });
  const body = await upstream.arrayBuffer();
  const h = new Headers({ 'content-type': upstream.headers.get('content-type') || 'application/json' });
  if (upstream.ok && gen !== '') {
    h.set('Cache-Control', 'public, max-age=' + ttl);
    ctx.waitUntil(cache.put(key, new Response(body, { status: 200, headers: h })));
  }
  const out = cors(new Headers(h));
  out.set('Cache-Control', 'no-store');
  out.set('x-okbm-cache', 'MISS');
  return new Response(body, { status: upstream.status, headers: out });
}

// 관리자가 라운지를 고친 뒤 부른다. 판 번호만 바꾸면 이전에 담아 둔 것은 다시 쓰이지 않는다.
async function purge(req, env) {
  const auth = req.headers.get('authorization') || '';
  if (!auth) return json({ error: 'no_auth' }, 401);
  const check = await fetch(env.SUPABASE_URL + '/rest/v1/rpc/okbm_is_admin', {
    method: 'POST',
    headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY, Authorization: auth, 'content-type': 'application/json' },
    body: '{}',
  });
  if (!check.ok || (await check.json()) !== true) return json({ error: 'not_admin' }, 403);
  const { tables } = await req.json().catch(() => ({}));
  const list = (Array.isArray(tables) ? tables : []).filter((t) => PURGEABLE.has(t));
  const gen = String(Date.now());
  await Promise.all(list.map((t) => caches.default.put(GEN_HOST + t,
    new Response(gen, { headers: { 'Cache-Control': 'public, max-age=86400' } }))));
  return json({ purged: list, gen }, 200);
}

export default {
  async fetch(req, env, ctx) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(new Headers()) });
    const url = new URL(req.url);
    if (req.method === 'POST' && url.pathname === '/purge') return purge(req, env);
    const m = url.pathname.match(/^\/rest\/v1\/([a-z_]+)$/);
    if (req.method !== 'GET' || !m || !allowed(m[1], url)) return json({ error: 'not_allowed' }, 404);
    return serveTable(req, env, ctx, m[1], url.search);
  },
};
