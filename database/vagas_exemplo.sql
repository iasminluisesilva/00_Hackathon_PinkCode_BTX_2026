-- Conectaê · vagas de intérprete de exemplo (07/12): mural, agenda e ganhos da Júlia e da Rita
-- Rodar DEPOIS de migracao_interpretes.sql e povoamento.sql. Pode rodar de novo: só cria o que falta.
--
-- São as 11 vagas da demonstração de apps/web/lib/interpretes.ts (vagasDemo), com os mesmos ids:
--   · 3 abertas no mural (pedidos novos, aceitos, com data a partir de 12/12);
--   · 2 já aceitas por elas, ainda por acontecer (Júlia 15/12, Rita 17/12);
--   · 6 já realizadas: pedidos realizados que já existiam (povoamento.sql) ganham a intérprete.
--     O valor_total deles (o que a guardiã recebeu) não muda, e a renda do Impacto também não.
-- Valores pela regra de apps/web/lib/precos.ts: intérprete R$ 40/h (inglês e espanhol) ou R$ 60/h
-- (Libras), pela duração da experiência arredondada para cima; taxa de 15% sobre experiência + intérprete.

-- 1. Pedidos novos, aceitos pela guardiã, com intérprete ------------------------------------------
insert into pedidos (id, experiencia_id, turista_nome, turista_tel, idioma_turista, pessoas, data_desejada,
  necessidades, status, interprete_idioma, valor_experiencia, valor_interprete, taxa_servico, criado_em)
select v.id::uuid, e.id, v.turista, v.tel, v.idioma, v.pessoas, v.data::date, v.necessidades, 'aceito', v.interp,
  e.preco_pessoa * v.pessoas,
  (case v.interp when 'libras' then 60 else 40 end) * ceil(e.duracao_min / 60.0),
  round((e.preco_pessoa * v.pessoas + (case v.interp when 'libras' then 60 else 40 end) * ceil(e.duracao_min / 60.0)) * 0.15),
  now() - make_interval(hours => v.criado_ha_horas)
from (values
  ('7d1e5a10-0000-4000-8000-000000000201', '030', 'Sarah',    'demo-sarah-030',    'en', 2, '2026-12-12', null, 'en', 5),
  ('7d1e5a10-0000-4000-8000-000000000202', '012', 'Patrícia', 'demo-patricia-012', 'pt', 4, '2026-12-13',
   'Duas pessoas surdas no grupo. Preferem ficar de frente para a cozinha.', 'libras', 14),
  ('7d1e5a10-0000-4000-8000-000000000203', '021', 'Tomás',    'demo-tomas-021',    'es', 3, '2026-12-19', null, 'es', 24),
  ('7d1e5a10-0000-4000-8000-000000000204', '021', 'Valeria',  'demo-valeria-021',  'es', 2, '2026-12-15', null, 'es', 44),
  ('7d1e5a10-0000-4000-8000-000000000209', '012', 'Marina',   'demo-marina-012',   'pt', 5, '2026-12-17',
   'Uma pessoa surda e uma ouvinte que não fala português.', 'libras', 54)
) as v(id, codigo, turista, tel, idioma, pessoas, data, necessidades, interp, criado_ha_horas)
join anfitrias a on a.codigo = v.codigo
join experiencias e on e.anfitria_id = a.id and e.publicada
where not exists (select 1 from pedidos p where p.turista_tel = v.tel or p.id = v.id::uuid);

-- 2. Pedidos já realizados (povoamento.sql) que tiveram intérprete ------------------------------
update pedidos p set
  interprete_idioma = v.interp,
  valor_experiencia = coalesce(p.valor_experiencia, p.valor_total),
  valor_interprete  = (case v.interp when 'libras' then 60 else 40 end) * ceil(e.duracao_min / 60.0),
  taxa_servico      = round((coalesce(p.valor_experiencia, p.valor_total)
                        + (case v.interp when 'libras' then 60 else 40 end) * ceil(e.duracao_min / 60.0)) * 0.15),
  necessidades      = coalesce(p.necessidades, v.necessidades)
from (values
  ('demo-mateo-021',    'es',     null),
  ('demo-daniela-030',  'es',     null),
  ('demo-emma-021',     'en',     null),
  ('demo-james-012',    'en',     null),
  ('demo-fernanda-093', 'libras', 'Duas pessoas surdas no grupo.'),
  ('demo-juliana-066',  'libras', 'Uma pessoa surda no grupo.')
) as v(tel, interp, necessidades), experiencias e
where p.turista_tel = v.tel and e.id = p.experiencia_id and p.interprete_idioma is null;

-- 3. As vagas (uma por pedido), abertas ou já preenchidas pela Júlia ou pela Rita --------------
-- Júlia = ...0001 (inglês e espanhol) · Rita = ...0002 (Libras). Expira 48h antes do dia, às 9h.
insert into vagas_interprete (id, pedido_id, idioma, valor, status, interprete_id, aberta_em, expira_em, preenchida_em)
select v.id::uuid, p.id, p.interprete_idioma, p.valor_interprete,
  case when v.interprete is null then 'aberta' else 'preenchida' end,
  v.interprete::uuid,
  case when v.aberta_ha_horas is not null then now() - make_interval(hours => v.aberta_ha_horas)
       else p.criado_em + interval '6 hours' end,
  (p.data_desejada::text || ' 09:00-03')::timestamptz - interval '48 hours',
  case when v.interprete is null then null
       when v.aberta_ha_horas is not null then now() - make_interval(hours => v.aberta_ha_horas - 3)
       else p.criado_em + interval '9 hours' end
from (values
  -- abertas no mural
  ('7d1e5a10-0000-4000-8000-000000000101', 'demo-sarah-030',    null, 2),
  ('7d1e5a10-0000-4000-8000-000000000102', 'demo-patricia-012', null, 10),
  ('7d1e5a10-0000-4000-8000-000000000103', 'demo-tomas-021',    null, 20),
  -- da Júlia
  ('7d1e5a10-0000-4000-8000-000000000104', 'demo-valeria-021',  '7d1e5a10-0000-4000-8000-000000000001', 40),
  ('7d1e5a10-0000-4000-8000-000000000105', 'demo-mateo-021',    '7d1e5a10-0000-4000-8000-000000000001', null),
  ('7d1e5a10-0000-4000-8000-000000000106', 'demo-daniela-030',  '7d1e5a10-0000-4000-8000-000000000001', null),
  ('7d1e5a10-0000-4000-8000-000000000107', 'demo-emma-021',     '7d1e5a10-0000-4000-8000-000000000001', null),
  ('7d1e5a10-0000-4000-8000-000000000108', 'demo-james-012',    '7d1e5a10-0000-4000-8000-000000000001', null),
  -- da Rita
  ('7d1e5a10-0000-4000-8000-000000000109', 'demo-marina-012',   '7d1e5a10-0000-4000-8000-000000000002', 50),
  ('7d1e5a10-0000-4000-8000-000000000110', 'demo-fernanda-093', '7d1e5a10-0000-4000-8000-000000000002', null),
  ('7d1e5a10-0000-4000-8000-000000000111', 'demo-juliana-066',  '7d1e5a10-0000-4000-8000-000000000002', null)
) as v(id, tel, interprete, aberta_ha_horas)
join pedidos p on p.turista_tel = v.tel and p.interprete_idioma is not null
where not exists (select 1 from vagas_interprete x where x.pedido_id = p.id or x.id = v.id::uuid);
