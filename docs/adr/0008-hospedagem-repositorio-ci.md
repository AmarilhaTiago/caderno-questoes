# ADR-0008: Vercel, repositório público, trunk-based e GitHub Actions

- Status: Aceito
- Data: 28/11/2026

## Decisão

- **Hospedagem:** Vercel (plano Hobby), com deploy automático a cada push na `main` e diretório raiz `app`. As variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` ficam no painel da Vercel. SPA com rewrite de todas as rotas para `index.html` (`app/vercel.json`).
- **Supabase de produção:** projeto no plano gratuito, região South America (São Paulo). Migrations aplicadas com `supabase db push` pelo Tiago, ou pelo agente com o projeto já linkado. O plano gratuito pausa após 7 dias sem uso.
- **Repositório:** público no GitHub, `AmarilhaTiago/caderno-questoes`. Nenhum segredo versionado (só `.env.example`); nenhuma questão de prova real no repo (só exemplos nossos).
- **Fluxo:** trunk-based. Commits pequenos direto na `main`, um ou mais por card; nada de branch longa. O agente faz push ao fim de cada card com tudo verde localmente.
- **CI (GitHub Actions, `.github/workflows/ci.yml`)**, em todo push e PR na `main`:
  - job `app`: `npm ci`, typecheck, lint, format:check, testes (Vitest), `schemas:verificar`, build e E2E (Playwright, Chromium);
  - job `banco`: Supabase local no runner, migrations + seed, testes pgTAP (`supabase test db`), lint do banco e verificação de que `database.types.ts` está em dia.

## Consequências

- Main vermelha é prioridade zero: o próximo commit conserta.
- Repositório público dá minutos ilimitados de Actions e serve de portfólio.
