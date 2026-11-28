# ADR-0002: MVP sem offline; sincronização por recarga e Realtime

- Status: Aceito
- Data: 28/11/2026

## Contexto

O PRD pedia que o app funcionasse sem internet, com fila de envio. No grilling, o Tiago disse que sempre tem 5G ou Wi-Fi. O offline era a parte mais arriscada do E1 (fila, retentativa, conflitos).

## Decisão

- **Sem offline de dados no MVP.** O service worker do PWA só guarda o "casco" do app (HTML, JS, CSS) para abrir rápido e ser instalável.
- Sem conexão, o app mostra um aviso claro ("sem conexão") e desabilita ações de gravação; nada fica em fila.
- Sincronização entre aparelhos:
  - TanStack Query com `refetchOnWindowFocus` e `refetchOnReconnect` (abrir o app no PC traz o que foi feito no celular);
  - Supabase Realtime na tabela `tentativas` (já na publicação `supabase_realtime`) para invalidar as consultas quando chega tentativa nova, cumprindo "ver no PC em até 10 s".
- O indicador do cabeçalho fica com dois estados: "online" e "sem conexão".
- Ids continuam UUID, o que permite gerar o id no cliente se o offline voltar na fase 2.

## Consequências

- O E1 perde 2 a 3 cards; o aceite fica "responder no celular e ver no PC em até 10 s".
- Se o offline voltar a ser necessário, entra como card da fase 2 (persistência do cache do TanStack Query em IndexedDB e fila de mutações), sem mudar o modelo de dados.
