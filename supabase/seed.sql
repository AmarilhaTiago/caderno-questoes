-- Seed de DESENVOLVIMENTO (só roda no Supabase local, em `npm run db:reset`).
-- Em produção, os concursos entram pela importação de docs/exemplos/edital-ufms.json.
--
-- Usuário local:  tiago@caderno.local  /  senha-local-123
-- Pesos do ufms-506 assumidos iguais aos do ufms-319 (pendência no HANDOFF).

-- ---------------------------------------------------------------------------
-- Usuário de desenvolvimento
-- ---------------------------------------------------------------------------
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
) values (
  '00000000-0000-0000-0000-000000000000',
  '11111111-1111-1111-1111-111111111111',
  'authenticated', 'authenticated', 'tiago@caderno.local',
  extensions.crypt('senha-local-123', extensions.gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}', '{"nome":"Tiago"}', now(), now(),
  '', '', '', ''
);

insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
values (
  gen_random_uuid(),
  '11111111-1111-1111-1111-111111111111',
  '11111111-1111-1111-1111-111111111111',
  '{"sub":"11111111-1111-1111-1111-111111111111","email":"tiago@caderno.local","email_verified":true}',
  'email', now(), now(), now()
);

-- ---------------------------------------------------------------------------
-- Concursos da UFMS (edital PROGEP 152/2026, banca FAPEC, prova em 17/01/2027)
-- ---------------------------------------------------------------------------
do $$
declare
  v_user constant uuid := '11111111-1111-1111-1111-111111111111';
  v_concurso uuid;
  v_area uuid;
  v_materia uuid;
  v_topico_redes uuid;
  v_topico_osi uuid;
  v_lote uuid;
  r record;
  a record;
begin
  -- Matérias comuns às duas provas (+ Redes como exemplo de matéria de Conhecimentos Específicos)
  insert into public.materias (user_id, nome) values
    (v_user, 'Língua Portuguesa'),
    (v_user, 'Língua Inglesa'),
    (v_user, 'Raciocínio Lógico'),
    (v_user, 'Legislação'),
    (v_user, 'Redes de Computadores');

  for r in
    select * from (values
      ('ufms-319', 'UFMS 2026: Técnico de Tecnologia da Informação', 'Técnico de Tecnologia da Informação (319)'),
      ('ufms-506', 'UFMS 2026: Analista de TI, Desenvolvimento de Software', 'Analista de Tecnologia da Informação: Desenvolvimento de Software (506)')
    ) as c(slug, nome, cargo)
  loop
    insert into public.concursos (user_id, slug, nome, banca, cargo, data_prova)
    values (v_user, r.slug, r.nome, 'FAPEC', r.cargo, '2027-01-17')
    returning id into v_concurso;

    for a in
      select * from (values
        (1, 'Conhecimentos Específicos', 20, 40.0, 'Redes de Computadores'),
        (2, 'Legislação',               10, 20.0, 'Legislação'),
        (3, 'Raciocínio Lógico',        10, 20.0, 'Raciocínio Lógico'),
        (4, 'Língua Portuguesa',        15, 15.0, 'Língua Portuguesa'),
        (5, 'Língua Inglesa',            5,  5.0, 'Língua Inglesa')
      ) as x(ordem, nome, n_questoes, pontos, materia)
    loop
      insert into public.concurso_areas (user_id, concurso_id, nome, n_questoes, pontos, eliminatoria, ordem)
      values (v_user, v_concurso, a.nome, a.n_questoes, a.pontos, true, a.ordem)
      returning id into v_area;

      select id into v_materia from public.materias
      where user_id = v_user and nome_normalizado = public.normalizar(a.materia);

      insert into public.concurso_materia (user_id, concurso_id, materia_id, area_id)
      values (v_user, v_concurso, v_materia, v_area);
    end loop;
  end loop;

  -- Tópicos de exemplo: Redes de Computadores -> Modelo OSI
  select id into v_materia from public.materias where user_id = v_user and nome = 'Redes de Computadores';

  insert into public.topicos (user_id, materia_id, nome, ext_id)
  values (v_user, v_materia, 'Fundamentos de Redes', 'redes')
  returning id into v_topico_redes;

  insert into public.topicos (user_id, materia_id, parent_id, nome, ext_id)
  values (v_user, v_materia, v_topico_redes, 'Modelo OSI', 'redes.osi')
  returning id into v_topico_osi;

  insert into public.concurso_topico (user_id, concurso_id, topico_id)
  select v_user, c.id, t.id
  from public.concursos c cross join (values (v_topico_redes), (v_topico_osi)) as t(id)
  where c.user_id = v_user;

  -- Lote de exemplo (mesmo conteúdo de docs/exemplos/lote-exemplo.json)
  insert into public.lotes (user_id, ext_id, titulo, data)
  values (v_user, 'exemplo-aula1', 'Exemplo: Modelo OSI e domínios', '2026-11-28')
  returning id into v_lote;

  insert into public.questoes
    (user_id, ext_id, topico_id, lote_id, tipo, enunciado_md, alternativas, gabarito, explicacao_md, regra, fonte, banca, ano, tags)
  values
    (v_user, 'exemplo-q01', v_topico_osi, v_lote, 'multipla',
     'Uma rede usa um único **hub** de 8 portas, com um computador em cada porta. Quantos domínios de colisão e de broadcast existem?',
     '["8 domínios de colisão e 1 de broadcast", "1 domínio de colisão e 1 de broadcast", "8 domínios de colisão e 8 de broadcast", "1 domínio de colisão e 8 de broadcast"]',
     1,
     'O hub trabalha na camada física e repete o sinal para todas as portas: tudo é um único domínio de colisão e um único domínio de broadcast.',
     'Hub: 1 colisão, 1 broadcast. Switch: N colisão, 1 broadcast. Roteador: separa broadcast.',
     'professor', 'FAPEC', null, '{dominios,hub}'),
    (v_user, 'exemplo-q02', v_topico_osi, v_lote, 'multipla',
     'Em qual camada do modelo OSI atua o **roteador**?',
     '["Física", "Enlace", "Rede", "Transporte", "Aplicação"]',
     2,
     'O roteador encaminha pacotes com base no endereço IP, que é da camada 3 (rede).',
     'Roteador = camada 3 (rede); switch = camada 2 (enlace); hub = camada 1 (física).',
     'professor', 'FAPEC', null, '{camadas}'),
    (v_user, 'exemplo-q03', v_topico_osi, v_lote, 'certo_errado',
     'O switch separa domínios de broadcast por padrão, sem VLANs.',
     '["Certo", "Errado"]',
     1,
     'Sem VLANs, todas as portas de um switch estão no mesmo domínio de broadcast; ele separa apenas domínios de colisão.',
     'Switch sem VLAN: 1 domínio de broadcast.',
     'professor', null, null, '{dominios,switch}');
end;
$$;
