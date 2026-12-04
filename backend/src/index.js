// Noor backend: Cloudflare Worker + D1. Serves reciters, adhkar, stories and the OTA update check.
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept',
};
const json = (data, status = 200, cache = 300) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': `public, max-age=${cache}`, ...cors },
  });

async function config(env) {
  const { results } = await env.DB.prepare('SELECT k, v FROM config').all();
  return Object.fromEntries(results.map((r) => [r.k, r.v]));
}

async function latestOta(env) {
  const res = await fetch(`https://api.github.com/repos/${env.GITHUB_REPO}/releases/tags/${env.OTA_TAG}`, {
    headers: { 'User-Agent': 'noor-api', Accept: 'application/vnd.github+json' },
    cf: { cacheTtl: 120, cacheEverything: true },
  });
  if (!res.ok) return null;
  const rel = await res.json();
  const meta = rel.assets?.find((a) => a.name === 'ota.json');
  if (!meta) return null;
  const info = await (await fetch(meta.browser_download_url, { cf: { cacheTtl: 120, cacheEverything: true } })).json();
  return info; // { version, checksum, url }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '');
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    try {
      if (path === '' || path === '/api/health') {
        const n = await env.DB.prepare('SELECT (SELECT COUNT(*) FROM reciters) r, (SELECT COUNT(*) FROM adhkar) a, (SELECT COUNT(*) FROM stories) s').first();
        return json({ ok: true, reciters: n.r, adhkar: n.a, stories: n.s }, 200, 0);
      }
      if (path === '/api/version') {
        const c = await config(env);
        return json({ code: Number(c.latest_code || 0), name: c.latest_name || '', apkUrl: c.apk_url || '', notes: c.notes || '' }, 200, 60);
      }
      if (path === '/api/reciters') {
        const { results } = await env.DB.prepare('SELECT id, name, source, key FROM reciters ORDER BY ord').all();
        return json({ data: results });
      }
      const ad = path.match(/^\/api\/adhkar\/(morning|evening|after_prayer)$/);
      if (ad) {
        const { results } = await env.DB.prepare('SELECT id, category, text, count, virtue, source FROM adhkar WHERE category = ? ORDER BY ord').bind(ad[1]).all();
        return json({ data: results });
      }
      if (path === '/api/stories') {
        const { results } = await env.DB.prepare('SELECT id, title, sub, icon, paragraphs FROM stories ORDER BY ord').all();
        return json({ data: results });
      }
      const st = path.match(/^\/api\/stories\/([a-z0-9-]+)$/);
      if (st) {
        const head = await env.DB.prepare('SELECT id, title, sub, icon, refs FROM stories WHERE id = ?').bind(st[1]).first();
        if (!head) return json({ error: 'not_found' }, 404, 0);
        const { results } = await env.DB.prepare('SELECT kind, body FROM story_text WHERE story_id = ? ORDER BY seq').bind(st[1]).all();
        const cfg = await config(env);
        const out = { ...head, paragraphs: results };
        if (cfg.show_credit === '1' && cfg.credit_text) out.credit = cfg.credit_text;
        return json({ data: out }, 200, 3600);
      }
      if (path === '/ota/updates' && request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const latest = await latestOta(env);
        if (!latest || !latest.version || !latest.url || !latest.checksum) return json({ error: 'no_new_version_available', message: 'No new version available' }, 200, 0);
        if (body.version_name === latest.version) return json({ error: 'no_new_version_available', message: 'No new version available' }, 200, 0);
        return json({ version: latest.version, url: latest.url, checksum: latest.checksum }, 200, 0);
      }
      return json({ error: 'not_found' }, 404, 0);
    } catch (e) {
      return json({ error: 'server_error' }, 500, 0);
    }
  },
};
