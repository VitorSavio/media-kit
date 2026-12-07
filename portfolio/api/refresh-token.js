// GET /api/refresh-token — chamado pela Vercel toda segunda-feira (vercel.json).
// Renova o token de longa duração (vale 60 dias) e salva o novo no Redis.
import { getToken, saveToken, hasStore } from './_lib/token.js';

export default async function handler(req, res) {
  // Só a própria Vercel (ou quem tem o CRON_SECRET) pode chamar
  if (process.env.CRON_SECRET && req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ error: 'Não autorizado' });
  }

  const token = await getToken();
  if (!token) return res.status(500).json({ error: 'Sem token para renovar.' });
  // Token do login unificado (EAA...) não expira: nada a renovar
  if (!token.startsWith('IG')) return res.status(200).json({ ok: true, aviso: 'Token do login unificado não expira. Nada a renovar.' });

  const r = await fetch(`https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${token}`);
  const body = await r.json();
  if (!r.ok || body.error) return res.status(502).json({ error: body.error?.message || 'Falha ao renovar' });

  const saved = await saveToken(body.access_token);
  return res.status(200).json({
    ok: true,
    expira_em_dias: Math.round((body.expires_in || 0) / 86400),
    salvo: saved,
    aviso: hasStore() ? undefined : 'Sem Redis: o token novo não foi guardado. Configure o Upstash (README) para a renovação automática.',
  });
}
