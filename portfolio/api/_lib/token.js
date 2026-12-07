// Guarda o token do Instagram.
// Com Upstash Redis configurado (grátis na Vercel), o token renovado fica salvo lá.
// Sem ele, usa a variável IG_ACCESS_TOKEN (aí a renovação precisa ser manual a cada 60 dias).
const URL = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const KEY = 'ig_access_token';

export const hasStore = () => Boolean(URL && TOKEN);

async function redis(cmd) {
  const r = await fetch(URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
  });
  if (!r.ok) throw new Error(`Redis respondeu ${r.status}`);
  return (await r.json()).result;
}

export async function getToken() {
  if (hasStore()) {
    const saved = await redis(['GET', KEY]);
    if (saved) return saved;
  }
  return process.env.IG_ACCESS_TOKEN;
}

export async function saveToken(value) {
  if (!hasStore()) return false;
  await redis(['SET', KEY, value]);
  return true;
}
