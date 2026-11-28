# ADR-0003: Login por e-mail e senha, usuário único

- Status: Aceito
- Data: 28/11/2026

## Contexto

O PRD sugeria link mágico ou Google. Num PWA instalado, o link mágico abre no navegador e não no app instalado, e o SMTP gratuito do Supabase manda poucos e-mails por hora. O Google exige configurar um cliente OAuth no Google Cloud e o redirecionamento dentro do PWA é frágil.

## Decisão

- Supabase Auth com **e-mail e senha**, sessão persistente (`persistSession: true`, renovação automática do token).
- **Cadastro público desligado** (`enable_signup: false`). A conta do Tiago é criada uma vez no painel do Supabase (produção) ou pelo seed (local: `tiago@caderno.local` / `senha-local-123`).
- Senha mínima de 8 caracteres.
- Sem tela de cadastro e sem "esqueci a senha" no MVP; a redefinição, se precisar, é feita pelo painel do Supabase.

## Consequências

- Login uma vez por aparelho; nada para configurar fora do Supabase.
- Google pode entrar depois sem mudar o modelo de dados (todas as tabelas usam `auth.uid()`).
