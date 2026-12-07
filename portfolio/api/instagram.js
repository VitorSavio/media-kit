// GET /api/instagram — perfil + vídeos da conta, com cache de 15 minutos.
import { getToken } from './_lib/token.js';

const API = 'https://graph.instagram.com';
const MEDIA_FIELDS = 'id,caption,media_type,media_product_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count';
const PROFILE_FIELDS = 'user_id,username,name,biography,profile_picture_url,followers_count,media_count';

export default async function handler(req, res) {
  const token = await getToken().catch(() => null);
  if (!token) return res.status(500).json({ error: 'Token do Instagram não configurado. Veja o README.' });

  try {
    const [profile, first] = await Promise.all([
      ig(`/me?fields=${PROFILE_FIELDS}&access_token=${token}`),
      ig(`/me/media?fields=${MEDIA_FIELDS}&limit=50&access_token=${token}`),
    ]);

    // Busca até 100 posts (2 páginas) para ter vídeos suficientes
    let media = first.data || [];
    if (first.paging?.next && media.length < 100) {
      const next = await fetchJson(first.paging.next).catch(() => null);
      if (next?.data) media = media.concat(next.data);
    }

    res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=3600');
    return res.status(200).json({ profile, media });
  } catch (err) {
    return res.status(502).json({ error: 'Não foi possível falar com o Instagram.', detail: String(err.message || err) });
  }
}

const ig = path => fetchJson(API + path);

async function fetchJson(url) {
  const r = await fetch(url);
  const body = await r.json();
  if (!r.ok || body.error) throw new Error(body.error?.message || `Instagram respondeu ${r.status}`);
  return body;
}
