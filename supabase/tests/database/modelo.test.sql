-- Testes do modelo de dados (pgTAP). Rodar com: npm run db:test
-- Depende do seed (usuário 1111... com os concursos ufms-319 e ufms-506).
begin;
create extension if not exists pgtap with schema extensions;
select plan(18);

-- Helpers: agir como um usuário autenticado
create or replace function pg_temp.entrar_como(uid uuid) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  set local role authenticated;
$$;

-- ---------------------------------------------------------------------------
-- Estrutura: RLS em todas as tabelas do schema public
-- ---------------------------------------------------------------------------
select is(
  (select count(*)::int from pg_tables where schemaname = 'public' and not rowsecurity),
  0,
  'todas as tabelas de public têm RLS ligada'
);

select is(
  (select count(*)::int from pg_tables t
   where t.schemaname = 'public'
     and not exists (select 1 from pg_policies p where p.schemaname = 'public' and p.tablename = t.tablename)),
  0,
  'todas as tabelas de public têm pelo menos uma política'
);

select is(
  (select count(*)::int from information_schema.columns c
   join pg_tables t on t.schemaname = c.table_schema and t.tablename = c.table_name
   where c.table_schema = 'public' and c.column_name = 'user_id'),
  (select count(*)::int from pg_tables where schemaname = 'public'),
  'todas as tabelas de public têm user_id'
);

-- ---------------------------------------------------------------------------
-- Normalização e unicidade sem acento/caixa
-- ---------------------------------------------------------------------------
select is(public.normalizar('  Língua   PORTUGUESA '), 'lingua portuguesa', 'normalizar tira acento, caixa e espaços extras');

-- Usuário B (outro dono) para testar isolamento
insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
values ('00000000-0000-0000-0000-000000000000', '22222222-2222-2222-2222-222222222222',
        'authenticated', 'authenticated', 'outro@caderno.local', '', now(), now(), now());

-- ---------------------------------------------------------------------------
-- Usuário A (seed)
-- ---------------------------------------------------------------------------
select pg_temp.entrar_como('11111111-1111-1111-1111-111111111111');

select is((select count(*)::int from public.concursos), 2, 'dono vê os 2 concursos do seed');
select is((select count(*)::int from public.concurso_areas), 10, 'dono vê as 10 áreas (5 por concurso)');
select is(
  (select sum(pontos)::int from public.concurso_areas a join public.concursos c on c.id = a.concurso_id where c.slug = 'ufms-319'),
  100,
  'ufms-319 soma 100 pontos'
);

select throws_ok(
  $$ insert into public.materias (nome) values ('LINGUA portuguesa') $$,
  '23505', null,
  'matéria repetida com outra caixa/acento é rejeitada'
);

-- acertou é calculado pelo banco, ignorando o que o cliente manda
-- (confere só a tentativa inserida aqui: o E2E de sincronização deixa outras no banco local)
with nova as (
  insert into public.tentativas (questao_id, resposta, acertou, confianca)
  select id, 1, false, 'certeza' from public.questoes where ext_id = 'exemplo-q01'
  returning acertou
)
select is(
  (select acertou from nova),
  true,
  'acertou = (resposta = gabarito), calculado pelo trigger'
);

select throws_ok(
  $$ update public.tentativas set resposta = 0 $$,
  '42501', null,
  'tentativa não pode ser editada'
);

-- certo/errado exige alternativas fixas
select throws_ok(
  $$ insert into public.questoes (ext_id, topico_id, tipo, enunciado_md, alternativas, gabarito)
     select 'teste-ce', id, 'certo_errado', 'x', '["Sim", "Não"]', 0 from public.topicos where ext_id = 'redes.osi' $$,
  '23514', null,
  'certo_errado só aceita ["Certo", "Errado"]'
);

-- gabarito dentro das alternativas
select throws_ok(
  $$ insert into public.questoes (ext_id, topico_id, tipo, enunciado_md, alternativas, gabarito)
     select 'teste-gab', id, 'multipla', 'x', '["a", "b"]', 2 from public.topicos where ext_id = 'redes.osi' $$,
  '23514', null,
  'gabarito fora das alternativas é rejeitado'
);

-- registro de erro: um por questão e histórico de status
insert into public.erros (questao_id, topico_id, origem)
select q.id, q.topico_id, 'confusao' from public.questoes q where q.ext_id = 'exemplo-q02';

select throws_ok(
  $$ insert into public.erros (questao_id, topico_id) select q.id, q.topico_id from public.questoes q where q.ext_id = 'exemplo-q02' $$,
  '23505', null,
  'só existe um registro de erro por questão'
);

update public.erros set status = 'superado' where questao_id = (select id from public.questoes where ext_id = 'exemplo-q02');
select is(
  (select count(*)::int from public.erros_historico where campo = 'status' and de = 'ativo' and para = 'superado'),
  1,
  'mudança de status vai para erros_historico'
);

-- cartão: GUID gerado e estável
insert into public.cartoes (tipo, erro_id) select 'erro', id from public.erros limit 1;
select matches((select guid_anki from public.cartoes limit 1), '^cq-[0-9a-f]{32}$', 'cartão nasce com GUID cq-<32 hex>');

-- ---------------------------------------------------------------------------
-- Usuário B não vê nada do A
-- ---------------------------------------------------------------------------
reset role;
select pg_temp.entrar_como('22222222-2222-2222-2222-222222222222');

select is((select count(*)::int from public.concursos), 0, 'outro usuário não vê concursos alheios');
select is((select count(*)::int from public.questoes), 0, 'outro usuário não vê questões alheias');

-- ---------------------------------------------------------------------------
-- Anônimo não lê nada
-- ---------------------------------------------------------------------------
reset role;
set local role anon;
select throws_ok($$ select count(*) from public.concursos $$, '42501', null, 'anônimo não tem acesso às tabelas');

select * from finish();
rollback;
