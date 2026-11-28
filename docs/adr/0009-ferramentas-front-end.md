# ADR-0009: Ferramentas e convenções do front-end

- Status: Aceito
- Data: 28/11/2026

## Decisão

| Tema | Escolha | Observação |
| --- | --- | --- |
| Gerenciador de pacotes | npm | Já instalado; `app/` tem o próprio `package.json`; a raiz só tem o Supabase CLI e atalhos |
| TypeScript | 6.0.x (`~6.0.3`) | O TS 7 (nativo) ainda não é suportado pelo typescript-eslint (`<6.1.0`) |
| Build | Vite 8 + `@vitejs/plugin-react` | |
| CSS | Tailwind CSS 4 (`@tailwindcss/vite`) | Tema escuro por classe `.dark` no `<html>`; padrão segue o sistema, com botão para trocar |
| Testes | Vitest 5 + Testing Library (jsdom); Playwright para E2E (projetos `desktop` e `celular` 360 px) | E2E obrigatório nos fluxos do E4 e do E5 |
| Banco nos testes | Supabase local + pgTAP | |
| Validação | Zod 4 | ADR-0006 |
| Dados do servidor | TanStack Query 5 | Entra no card E1-02 |
| Rotas | React Router (modo SPA) | Entra no card E1-02 |
| Markdown | `react-markdown` sem HTML bruto (sem `rehype-raw`) | Enunciado, alternativas e explicação |
| Gráficos | Recharts | Painel (E7) |
| PWA | vite-plugin-pwa, `registerType: autoUpdate`, só o app no cache | ADR-0002 |

**Convenções de código**

- Nomes do domínio em português, iguais aos do banco e sem acento (`questoes`, `tentativas`, `confianca`); termos técnicos podem ficar em inglês quando são nomes de bibliotecas (`useQuery`).
- Estrutura em `app/src/`: `dominio/` (regras puras e formatos, sem React nem Supabase), `lib/` (cliente Supabase, datas, utilitários), `funcionalidades/<epico>/` (telas, componentes e hooks de cada funcionalidade), `componentes/` (UI compartilhada).
- Datas exibidas em DD/MM/AAAA, fuso `America/Campo_Grande` (UTC-4, sem horário de verão); semana de segunda a domingo.
- Acessibilidade: alvos de toque de 44 px ou mais, navegação completa por teclado, contraste AA (o Tiago tem dificuldade de pinçamento na mão direita).
- Frase motivacional: fora do MVP.

## Consequências

- Atualizar para TS 7 quando o typescript-eslint suportar (card técnico, fora do MVP).
