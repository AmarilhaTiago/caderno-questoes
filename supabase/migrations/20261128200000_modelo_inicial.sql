-- Modelo de dados inicial do Caderno de Questões (MVP).
-- Referências: docs/PRD.md (seção 5 e "Decisões"), docs/adr/0004-modelo-de-dados.md.
-- Regras gerais:
--   * toda tabela tem user_id (dono) com default auth.uid() e RLS ligada;
--   * ids UUID gerados no banco (ou no cliente, se ele mandar);
--   * ext_id/slug permitem reimportar lotes e editais sem duplicar.

create extension if not exists unaccent with schema extensions;

-- ---------------------------------------------------------------------------
-- Funções utilitárias
-- ---------------------------------------------------------------------------

-- Normaliza nomes para comparação: sem acento, minúsculo, espaços colapsados.
-- IMMUTABLE porque fixa o dicionário do unaccent; usada em colunas geradas.
create or replace function public.normalizar(texto text)
returns text
language sql
immutable
parallel safe
set search_path = ''
as $$
  select lower(trim(regexp_replace(extensions.unaccent('extensions.unaccent'::regdictionary, coalesce(texto, '')), '\s+', ' ', 'g')));
$$;

comment on function public.normalizar(text) is
  'Normaliza texto para comparação sem acento e sem caixa (ex.: "Língua  Portuguesa" -> "lingua portuguesa").';

create or replace function public.tocar_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Concursos, áreas, matérias e tópicos (E2)
-- ---------------------------------------------------------------------------

create table public.concursos (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  slug        text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  nome        text not null check (length(trim(nome)) > 0),
  banca       text not null,
  cargo       text not null,
  data_prova  date not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (user_id, slug)
);
comment on table public.concursos is 'Concurso alvo (ex.: ufms-319, ufms-506).';

-- Área do edital com peso (ex.: Conhecimentos Específicos, 20 questões, 40 pontos).
-- Zerar qualquer área eliminatória elimina o candidato.
create table public.concurso_areas (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null default auth.uid() references auth.users (id) on delete cascade,
  concurso_id       uuid not null references public.concursos (id) on delete cascade,
  nome              text not null check (length(trim(nome)) > 0),
  nome_normalizado  text generated always as (public.normalizar(nome)) stored,
  n_questoes        integer not null check (n_questoes > 0),
  pontos            numeric(6, 2) not null check (pontos >= 0),
  eliminatoria      boolean not null default true,
  ordem             integer not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  unique (concurso_id, nome_normalizado),
  unique (id, concurso_id)
);
comment on table public.concurso_areas is 'Áreas do edital de cada concurso, com nº de questões e pontos.';

create table public.materias (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nome              text not null check (length(trim(nome)) > 0),
  nome_normalizado  text generated always as (public.normalizar(nome)) stored,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  unique (user_id, nome_normalizado)
);
comment on table public.materias is 'Matéria (ex.: Redes de Computadores). Única por usuário, sem acento e sem caixa.';

-- Liga a matéria a uma área de um concurso (Redes -> Conhecimentos Específicos do ufms-319).
create table public.concurso_materia (
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  concurso_id  uuid not null references public.concursos (id) on delete cascade,
  materia_id   uuid not null references public.materias (id) on delete cascade,
  area_id      uuid not null,
  created_at   timestamptz not null default now(),
  primary key (concurso_id, materia_id),
  foreign key (area_id, concurso_id) references public.concurso_areas (id, concurso_id) on delete cascade
);
comment on table public.concurso_materia is 'Em qual área do edital a matéria cai, em cada concurso.';

create table public.topicos (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null default auth.uid() references auth.users (id) on delete cascade,
  materia_id        uuid not null references public.materias (id) on delete cascade,
  parent_id         uuid,
  nome              text not null check (length(trim(nome)) > 0),
  nome_normalizado  text generated always as (public.normalizar(nome)) stored,
  ext_id            text check (ext_id ~ '^[a-z0-9]+([.-][a-z0-9]+)*$'),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  unique (id, materia_id),
  unique (user_id, ext_id),
  unique nulls not distinct (materia_id, parent_id, nome_normalizado),
  check (parent_id is null or parent_id <> id),
  -- o pai precisa ser da mesma matéria
  foreign key (parent_id, materia_id) references public.topicos (id, materia_id) on delete cascade
);
comment on table public.topicos is 'Tópico em árvore dentro da matéria (Redes -> Modelo OSI -> Domínios).';

create table public.concurso_topico (
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  concurso_id  uuid not null references public.concursos (id) on delete cascade,
  topico_id    uuid not null references public.topicos (id) on delete cascade,
  created_at   timestamptz not null default now(),
  primary key (concurso_id, topico_id)
);
comment on table public.concurso_topico is 'Tópico previsto no edital do concurso.';

-- ---------------------------------------------------------------------------
-- Lotes e questões (E3)
-- ---------------------------------------------------------------------------

create table public.lotes (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  ext_id      text not null check (ext_id ~ '^[a-z0-9]+([.-][a-z0-9]+)*$'),
  titulo      text not null,
  data        date,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (user_id, ext_id)
);
comment on table public.lotes is 'Aula ou lista de questões publicada pelo professor (ex.: redes1-aula1).';

create table public.questoes (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  ext_id         text not null check (ext_id ~ '^[a-z0-9]+([.-][a-z0-9]+)*$'),
  topico_id      uuid not null references public.topicos (id) on delete restrict,
  lote_id        uuid references public.lotes (id) on delete set null,
  tipo           text not null check (tipo in ('multipla', 'certo_errado')),
  enunciado_md   text not null check (length(trim(enunciado_md)) > 0),
  alternativas   jsonb not null,
  gabarito       smallint not null check (gabarito >= 0),
  explicacao_md  text,
  regra          text,
  fonte          text not null default 'professor',
  banca          text,
  ano            smallint check (ano between 1990 and 2100),
  tags           text[] not null default '{}',
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  unique (user_id, ext_id),
  check (jsonb_typeof(alternativas) = 'array' and jsonb_array_length(alternativas) between 2 and 5),
  check (gabarito < jsonb_array_length(alternativas)),
  check (tipo <> 'certo_errado' or alternativas = '["Certo", "Errado"]'::jsonb)
);
comment on table public.questoes is 'Banco de questões. gabarito = índice (base 0) em alternativas.';
comment on column public.questoes.alternativas is 'Array JSON de 2 a 5 textos (Markdown). Certo/errado: ["Certo","Errado"].';

-- ---------------------------------------------------------------------------
-- Tentativas (E4): uma linha por resposta, nunca editada
-- ---------------------------------------------------------------------------

create table public.tentativas (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  questao_id  uuid not null references public.questoes (id) on delete restrict,
  resposta    smallint not null check (resposta >= 0),
  acertou     boolean not null,
  confianca   text not null check (confianca in ('certeza', 'duvida', 'chute')),
  tempo_s     integer check (tempo_s >= 0),
  created_at  timestamptz not null default now()
);
comment on table public.tentativas is 'Histórico de respostas. acertou é calculado pelo banco a partir do gabarito.';

-- acertou nunca vem do cliente: é sempre resposta = gabarito.
create or replace function public.calcular_acerto()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_gabarito smallint;
begin
  select q.gabarito into v_gabarito from public.questoes q where q.id = new.questao_id;
  if v_gabarito is null then
    raise exception 'Questão % não encontrada', new.questao_id using errcode = 'foreign_key_violation';
  end if;
  new.acertou := (new.resposta = v_gabarito);
  return new;
end;
$$;

create trigger tentativas_calcular_acerto
  before insert on public.tentativas
  for each row execute function public.calcular_acerto();

-- ---------------------------------------------------------------------------
-- Registros de erro (E5)
-- ---------------------------------------------------------------------------

create table public.erros (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null default auth.uid() references auth.users (id) on delete cascade,
  questao_id       uuid references public.questoes (id) on delete restrict,
  topico_id        uuid not null references public.topicos (id) on delete restrict,
  tentativa_id     uuid references public.tentativas (id) on delete set null,
  origem           text not null default 'nao_classificado'
                   check (origem in ('desconhecimento', 'confusao', 'esquecimento', 'interpretacao', 'nao_classificado')),
  status           text not null default 'ativo' check (status in ('ativo', 'atencao', 'superado')),
  entendi_errado   text,
  regra            text,
  como_evitar      text,
  frente_cartao    text,
  fonte_externa    text,
  ultimo_erro_em   timestamptz not null default now(),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  -- questão externa (registro rápido) precisa de frente e fonte
  check (questao_id is not null or (frente_cartao is not null and fonte_externa is not null))
);
comment on table public.erros is 'Registro de erro (ou acerto com dúvida/chute). Um por questão; errar de novo reabre o mesmo.';
comment on column public.erros.ultimo_erro_em is
  'Quando o erro aconteceu pela última vez (criação ou reabertura). Base da regra de superado automático.';

-- Um registro por questão do banco (D-08: errar de novo reabre o registro existente).
create unique index erros_um_por_questao on public.erros (user_id, questao_id) where questao_id is not null;

create table public.erros_historico (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  erro_id     uuid not null references public.erros (id) on delete cascade,
  campo       text not null check (campo in ('status', 'origem')),
  de          text,
  para        text not null,
  created_at  timestamptz not null default now()
);
comment on table public.erros_historico is 'Trilha das mudanças de status e origem dos registros de erro.';

-- Grava a trilha de status/origem. SECURITY DEFINER para inserir sem política de INSERT
-- (o histórico só nasce por este trigger); o user_id vem do próprio registro.
create or replace function public.registrar_historico_erro()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status is distinct from old.status then
    insert into public.erros_historico (user_id, erro_id, campo, de, para)
    values (new.user_id, new.id, 'status', old.status, new.status);
  end if;
  if new.origem is distinct from old.origem then
    insert into public.erros_historico (user_id, erro_id, campo, de, para)
    values (new.user_id, new.id, 'origem', old.origem, new.origem);
  end if;
  return new;
end;
$$;

revoke execute on function public.registrar_historico_erro() from public, anon, authenticated;

create trigger erros_historico_status_origem
  after update of status, origem on public.erros
  for each row execute function public.registrar_historico_erro();

-- ---------------------------------------------------------------------------
-- Cartões do Anki (E8): um por registro de erro e um por questão resolvida
-- ---------------------------------------------------------------------------

create table public.cartoes (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  tipo          text not null check (tipo in ('erro', 'questao')),
  erro_id       uuid references public.erros (id) on delete cascade,
  questao_id    uuid references public.questoes (id) on delete cascade,
  guid_anki     text not null default ('cq-' || replace(gen_random_uuid()::text, '-', '')),
  alterado_em   timestamptz not null default now(),
  exportado_em  timestamptz,
  anki_note_id  bigint,
  created_at    timestamptz not null default now(),
  unique (user_id, guid_anki),
  unique (erro_id),
  unique (questao_id),
  check (
    (tipo = 'erro' and erro_id is not null and questao_id is null)
    or (tipo = 'questao' and questao_id is not null and erro_id is null)
  )
);
comment on table public.cartoes is
  'Nota do Anki. O conteúdo é montado na exportação a partir do erro/questão; '
  'pendente = exportado_em is null or alterado_em > exportado_em (ADR-0007).';
comment on column public.cartoes.guid_anki is 'GUID estável enviado na coluna #guid do TSV: reimportar atualiza a nota.';
comment on column public.cartoes.anki_note_id is 'Id da nota no Anki (fase 2, AnkiConnect).';

-- ---------------------------------------------------------------------------
-- updated_at automático
-- ---------------------------------------------------------------------------

create trigger concursos_updated_at before update on public.concursos
  for each row execute function public.tocar_updated_at();
create trigger concurso_areas_updated_at before update on public.concurso_areas
  for each row execute function public.tocar_updated_at();
create trigger materias_updated_at before update on public.materias
  for each row execute function public.tocar_updated_at();
create trigger topicos_updated_at before update on public.topicos
  for each row execute function public.tocar_updated_at();
create trigger lotes_updated_at before update on public.lotes
  for each row execute function public.tocar_updated_at();
create trigger questoes_updated_at before update on public.questoes
  for each row execute function public.tocar_updated_at();
create trigger erros_updated_at before update on public.erros
  for each row execute function public.tocar_updated_at();

-- ---------------------------------------------------------------------------
-- Índices (chaves estrangeiras e consultas do painel)
-- ---------------------------------------------------------------------------

create index concursos_user_idx on public.concursos (user_id);
create index concurso_areas_user_idx on public.concurso_areas (user_id);
create index concurso_materia_user_idx on public.concurso_materia (user_id);
create index concurso_materia_materia_idx on public.concurso_materia (materia_id);
create index concurso_materia_area_idx on public.concurso_materia (area_id, concurso_id);
create index topicos_materia_idx on public.topicos (materia_id);
create index topicos_parent_idx on public.topicos (parent_id, materia_id);
create index concurso_topico_user_idx on public.concurso_topico (user_id);
create index concurso_topico_topico_idx on public.concurso_topico (topico_id);
create index lotes_user_idx on public.lotes (user_id);
create index questoes_topico_idx on public.questoes (topico_id);
create index questoes_lote_idx on public.questoes (lote_id);
create index tentativas_user_created_idx on public.tentativas (user_id, created_at desc);
create index tentativas_questao_idx on public.tentativas (questao_id, created_at desc);
create index erros_user_status_idx on public.erros (user_id, status);
create index erros_topico_idx on public.erros (topico_id);
create index erros_tentativa_idx on public.erros (tentativa_id);
create index erros_historico_erro_idx on public.erros_historico (erro_id);
create index erros_historico_user_idx on public.erros_historico (user_id);
create index cartoes_pendentes_idx on public.cartoes (user_id, exportado_em, alterado_em);

-- ---------------------------------------------------------------------------
-- RLS: cada linha só é vista e alterada pelo dono
-- ---------------------------------------------------------------------------

revoke all on all tables in schema public from anon;

alter table public.concursos        enable row level security;
alter table public.concurso_areas   enable row level security;
alter table public.materias         enable row level security;
alter table public.concurso_materia enable row level security;
alter table public.topicos          enable row level security;
alter table public.concurso_topico  enable row level security;
alter table public.lotes            enable row level security;
alter table public.questoes         enable row level security;
alter table public.tentativas       enable row level security;
alter table public.erros            enable row level security;
alter table public.erros_historico  enable row level security;
alter table public.cartoes          enable row level security;

-- Tabelas com CRUD completo pelo dono
do $$
declare
  t text;
begin
  foreach t in array array[
    'concursos', 'concurso_areas', 'materias', 'concurso_materia', 'topicos',
    'concurso_topico', 'lotes', 'questoes', 'erros', 'cartoes'
  ] loop
    execute format(
      'create policy "dono pode tudo" on public.%I for all to authenticated '
      'using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
  end loop;
end;
$$;

-- tentativas: só ler e inserir (nunca editada nem apagada pelo app)
create policy "dono le" on public.tentativas for select to authenticated
  using (user_id = (select auth.uid()));
create policy "dono insere" on public.tentativas for insert to authenticated
  with check (user_id = (select auth.uid()));
revoke update, delete on public.tentativas from authenticated;

-- erros_historico: só ler (escrito pelo trigger)
create policy "dono le" on public.erros_historico for select to authenticated
  using (user_id = (select auth.uid()));
revoke insert, update, delete on public.erros_historico from authenticated;

-- ---------------------------------------------------------------------------
-- Realtime: o outro aparelho vê a tentativa nova em segundos (E1, ADR-0002)
-- ---------------------------------------------------------------------------

alter publication supabase_realtime add table public.tentativas;
