---
id: E1-01
titulo: Login por e-mail e senha e rota protegida
epico: E1: Conta e sincronização
ordem: 1
estimativa: 1 dia
depende_de: []
status: a fazer
issue: 1
---

# E1-01: Login por e-mail e senha e rota protegida

**Épico:** E1: Conta e sincronização · **Ordem:** 1 · **Estimativa:** 1 dia · **Depende de:** nenhuma

## Objetivo

O Tiago entra com e-mail e senha, a sessão fica salva no aparelho e nenhuma tela do app abre sem login.

## Referências

PRD E1; D-04; ADR-0003; ADR-0001

## Critérios de aceite

- [ ] Com o Supabase local, entrar com `tiago@caderno.local` / `senha-local-123` leva à tela inicial.
- [ ] Senha errada mostra "E-mail ou senha incorretos." e não entra.
- [ ] Recarregar a página ou fechar e abrir o navegador mantém o login (sessão persistente).
- [ ] Sem sessão, qualquer rota redireciona para `/entrar`; depois de entrar, volta para a rota pedida.
- [ ] "Sair" encerra a sessão e volta para `/entrar`.
- [ ] A tela de login funciona só com teclado e em 360 px, com campos e botão de 44 px ou mais.
- [ ] Não existe tela nem link de cadastro.
- [ ] O CI sobe o Supabase local para o E2E de login (job `app` ou job próprio).

## Fora do escopo

Recuperação de senha, Google, link mágico (D-04).

## Notas para o implementador

- Criar `app/src/lib/supabase.ts` (cliente tipado com `Database`, `persistSession: true`) e um `AuthProvider`/`useSessao`.
- O roteamento completo entra no E1-02; aqui basta o necessário para `/entrar` e a rota protegida (React Router).
- Plan e spec prontos em `docs/specs/E1-01/`.
