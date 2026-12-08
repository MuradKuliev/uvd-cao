// Запасной путь до сервера экзаменов УВД (Vercel -> Cloudflare)
const TARGET = 'https://uvd-exams.murad020408.workers.dev';
const KEY = process.env.PROXY_KEY || '';
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, GET, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' };
export const config = { runtime: 'edge', regions: ['fra1'] };
export default async function handler(req) {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  const u = new URL(req.url);
  const path = u.searchParams.get('p') || '';
  if (!/^\/api\/[a-z0-9-]+$/.test(path)) return new Response('{"error":"Не найдено"}', { status: 404, headers: { ...CORS, 'Content-Type': 'application/json' } });
  const ip = (req.headers.get('x-real-ip') || (req.headers.get('x-forwarded-for') || '').split(',')[0] || '').trim();
  try {
    const r = await fetch(TARGET + path, {
      method: req.method,
      headers: { 'Content-Type': 'application/json', 'Origin': req.headers.get('origin') || '', 'X-Real-IP': ip, 'X-Proxy-Key': KEY },
      body: req.method === 'GET' ? undefined : await req.text(),
    });
    return new Response(await r.text(), { status: r.status, headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
  } catch (e) {
    return new Response('{"error":"Запасной сервер не достучался до основного"}', { status: 502, headers: { ...CORS, 'Content-Type': 'application/json' } });
  }
}
