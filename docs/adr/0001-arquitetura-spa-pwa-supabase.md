# ADR-0001: SPA instalável (PWA) + Supabase, sem servidor próprio

- Status: Aceito
- Data: 28/11/2026

## Contexto

Usuário único (Tiago), três aparelhos (PC Windows, MacBook, Galaxy S23), custo R$ 0 e pouco tempo de manutenção antes da prova de 17/01/2027.

## Decisão

- Front-end: SPA em React + TypeScript + Vite + Tailwind, instalável como PWA (vite-plugin-pwa).
- Back-end: Supabase (Auth, Postgres com RLS, Realtime). Edge Functions só na fase 2 (API e MCP do professor).
- O app fala direto com o Supabase pelo `supabase-js`, usando a publishable key. Toda regra de acesso fica na RLS; regras de integridade que não podem depender do cliente ficam no banco (triggers e constraints).
- Estado do servidor no cliente: TanStack Query.

## Consequências

- Não há servidor para manter; tudo cabe nos planos gratuitos de Supabase e Vercel.
- O banco é a fronteira de segurança: toda tabela nova precisa de RLS e de teste pgTAP.
- Lógica que precisa ser confiável (ex.: `acertou`, trilha de status) mora em SQL, não no React.
