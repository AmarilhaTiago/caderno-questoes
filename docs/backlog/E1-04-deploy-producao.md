---
id: E1-04
titulo: Deploy: Supabase de produção e Vercel
epico: E1: Conta e sincronização
ordem: 4
estimativa: meio dia
depende_de: [E1-03]
status: a fazer
issue: 4
---

# E1-04: Deploy: Supabase de produção e Vercel

**Épico:** E1: Conta e sincronização · **Ordem:** 4 · **Estimativa:** meio dia · **Depende de:** E1-03

## Objetivo

O app roda numa URL https da Vercel, ligado ao Supabase de produção, e o Tiago entra pelo S23 e pelo PC e instala o PWA.

## Referências

D-11; D-15; ADR-0008; HANDOFF (pendências do Tiago)

## Critérios de aceite

- [ ] Projeto Supabase de produção (São Paulo) linkado; `supabase db push` aplica as migrations sem erro.
- [ ] Cadastro público desligado em produção e a conta do Tiago criada pelo painel.
- [ ] Vercel com diretório raiz `app`, variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` e deploy automático a cada push na `main`.
- [ ] URL de produção adicionada em Auth → URL Configuration (Site URL e Redirect URLs) no Supabase.
- [ ] Login funciona no S23 e no PC; o Chrome do S23 oferece "Instalar app".
- [ ] O edital `docs/exemplos/edital-ufms.json` fica para importar quando o E2-02 estiver pronto (anotar no HANDOFF).
- [ ] HANDOFF atualizado com a URL de produção e como aplicar migrations novas.

## Fora do escopo

Domínio próprio.

## Notas para o implementador

- Depende de passos que só o Tiago faz (criar contas e projetos): siga o passo a passo do HANDOFF e peça a ele as informações; nunca commite chaves.
