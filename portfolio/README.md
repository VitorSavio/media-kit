# Portfólio conectado ao Instagram

Site estático + duas funções na Vercel:

- `index.html`: o site
- `config.js`: **o único arquivo que você precisa editar** (nome, frase, email, media kit)
- `api/instagram.js`: busca seu perfil e seus vídeos (com cache de 15 min)
- `api/refresh-token.js`: renova o token toda segunda-feira, sozinho

O token nunca aparece no navegador do visitante: ele fica guardado na Vercel.

---

## 1. Pegar o token do Instagram (uns 15 min)

Sua conta precisa ser **Business ou Creator** (a sua já é).

1. Entre em **developers.facebook.com** com o Facebook e clique em **Meus apps → Criar app**.
2. No caso de uso, escolha **"Gerenciar mensagens e conteúdo no Instagram"** (Instagram API).
3. Dentro do app, vá em **Instagram → Configuração da API com login do Instagram**.
4. Em **"Gerar tokens de acesso"**, clique em **Adicionar conta** e entre com o seu Instagram.
5. Clique em **Gerar token** e copie. Esse token dura 60 dias (o site renova sozinho, passo 3).

O app pode ficar em modo de desenvolvimento: como ele só lê a sua própria conta, não precisa passar pela análise da Meta.

## 2. Publicar na Vercel (grátis)

1. Crie uma conta em **vercel.com**.
2. Suba esta pasta: pelo GitHub (crie um repositório e importe na Vercel) ou pelo terminal com `npx vercel`.
3. Em **Settings → Environment Variables**, adicione:
   - `IG_ACCESS_TOKEN`: o token do passo 1
   - `CRON_SECRET`: qualquer senha longa que você inventar
4. Faça **Redeploy**. Pronto, seus vídeos já aparecem.

## 3. Ligar a renovação automática do token

1. Na Vercel, abra o projeto → **Storage → Create Database → Upstash (Redis)** → plano grátis → conecte ao projeto.
2. Isso cria as variáveis do Redis sozinho. Faça **Redeploy**.

Toda segunda-feira a Vercel chama `/api/refresh-token`, que renova o token e guarda o novo no Redis.
Sem esse passo, o site funciona, mas você precisa gerar um token novo a cada 60 dias e trocar o `IG_ACCESS_TOKEN`.

## 4. Personalizar

Todo o texto vem do seu Media Kit 2026 e fica em `config.js`: sobre, missão, pilares, público, números, formatos, segmentos e contato.

- Os **seguidores** e o **engajamento** se atualizam sozinhos pelo Instagram.
- Visualizações, alcance e público vêm do painel profissional do app: atualize `numeros` e `comunidade` quando renovar o kit.
- `destaques`: cole links de Reels para fixar no topo.
- Fotos ficam em `img/` (troque mantendo o mesmo nome). O PDF do kit é `media-kit.pdf`.

## Domínio próprio

Na Vercel: **Settings → Domains** e adicione o seu (ex.: `seunome.com.br`).
