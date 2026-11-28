---
id: E1-02
titulo: Casco do app: rotas, TanStack Query, layout, tema e indicador de conexão
epico: E1: Conta e sincronização
ordem: 2
estimativa: 1 dia
depende_de: [E1-01]
status: a fazer
issue: 2
---

# E1-02: Casco do app: rotas, TanStack Query, layout, tema e indicador de conexão

**Épico:** E1: Conta e sincronização · **Ordem:** 2 · **Estimativa:** 1 dia · **Depende de:** E1-01

## Objetivo

Ter a estrutura onde todas as telas vão morar: navegação por rotas, cache de dados, layout mobile-first com cabeçalho, tema claro/escuro e o indicador "online" / "sem conexão".

## Referências

PRD E1, seção 9; D-03; ADR-0002; ADR-0009

## Critérios de aceite

- [ ] Rotas com React Router: `/` (início, que será o painel no E7), `/resolver`, `/erros`, `/importar`, `/anki`, `/configuracoes` e `/mais` (telas ainda vazias, com título) e página 404 em português.
- [ ] Navegação principal: no celular, barra inferior com 5 itens (Início, Resolver, Erros, Importar, Mais; `/mais` lista Anki, Configurações e Sair); no PC (≥ 1024 px), barra lateral com todos os itens; alvos de 44 px ou mais; a rota atual fica destacada (`aria-current="page"`).
- [ ] `QueryClientProvider` com `refetchOnWindowFocus` e `refetchOnReconnect` ligados.
- [ ] O cabeçalho mostra "online" ou "sem conexão", mudando sozinho com os eventos `online`/`offline` do navegador.
- [ ] Sem conexão, aparece um aviso visível de que nada será salvo até a conexão voltar (componente reutilizável para desabilitar ações de gravação).
- [ ] Tema segue o sistema por padrão; botão alterna claro/escuro e a escolha fica salva no aparelho.
- [ ] Navegação completa por teclado, com foco visível.

## Fora do escopo

Conteúdo das telas (cada épico preenche a sua).

## Notas para o implementador

- Plan e spec prontos em `docs/specs/E1-02/`.
