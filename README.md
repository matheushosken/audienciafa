# Painel de Audiência — Rádio Liberdade

Dashboard Next.js para audiência e música em tempo real.

## Atualização

O painel consulta as APIs automaticamente a cada 5 segundos.

## Rodar localmente

```bash
npm install
npm run dev
```

Abra http://localhost:3000

## Vercel

Importe este projeto na Vercel. Não são necessárias variáveis de ambiente nesta versão.

As APIs externas são acessadas pelo servidor Next.js através de:

- `/api/audiencia`
- `/api/musica`
