-- PinkCode · schema do banco (Supabase / Postgres 15+)
--
-- Como rodar: Supabase → SQL Editor → cole este arquivo inteiro → Run. Depois rode seed.sql.
-- Diagrama e decisões: database/README.md
--
-- ⚠️ O bloco 0 APAGA as tabelas e recria tudo do zero. É de propósito: dá para rodar de novo
--    sempre que o modelo mudar até o congelamento (seg, 10h). Depois disso, só ALTER TABLE.

-- 0. Reset ----------------------------------------------------------------
drop view  if exists vitrine cascade;
drop table if exists
  pedidos_ajuda, regularizacao, avaliacoes, mensagens, pedidos, experiencias,
  questionarios, eventos, parceiros, voluntarias, interpretes,
  anfitrias_privado, anfitrias, temas
  cascade;
drop sequence if exists experiencias_codigo_seq;

create extension if not exists "pgcrypto";

-- 1. Funções de apoio ------------------------------------------------------
create or replace function set_atualizado_em() returns trigger
language plpgsql as $$
begin
  new.atualizado_em := now();
  return new;
end $$;

-- Distância em metros entre dois pontos (fórmula de haversine)
create or replace function distancia_m(lat1 float8, lng1 float8, lat2 float8, lng2 float8)
returns float8 language sql immutable as $$
  select 2 * 6371000 * asin(sqrt(
    power(sin(radians(lat2 - lat1) / 2), 2) +
    cos(radians(lat1)) * cos(radians(lat2)) * power(sin(radians(lng2 - lng1) / 2), 2)
  ))
$$;

-- 2. Temas -----------------------------------------------------------------
-- Lista curada (data/categorias.json). A IA só pode sugerir estes temas: a FK garante.
create table temas (
  id     text primary key,                       -- culinaria | samba_danca | capoeira | ...
  pt     text not null,
  en     text not null,
  es     text not null,
  ordem  smallint not null default 0             -- ordem dos chips na T1/T2
);

-- 3. Anfitriãs ---------------------------------------------------------------
-- Tudo aqui é público (vitrine). Telefone e consentimento ficam em anfitrias_privado.
create table anfitrias (
  id            uuid primary key default gen_random_uuid(),
  codigo        text unique not null,            -- curto e legível, ex.: '012' (login da demo)
  nome          text not null,
  bairro        text,
  foto_url      text,
  foto_desc_pt  text,                            -- texto alternativo (RA05)
  foto_desc_en  text,
  foto_desc_es  text,
  historia_pt   text,
  historia_en   text,
  historia_es   text,
  idiomas       text[] not null default '{pt}',  -- pt | en | es | ...
  tags          text[] not null default '{}'
                check (tags <@ array['afro','pcd','verificada','mulheres_seguras']),
  ativa         boolean not null default true,
  exemplo       boolean not null default true,   -- dado fictício (RNF05)
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create trigger anfitrias_atualizado before update on anfitrias
  for each row execute function set_atualizado_em();

-- Dados que não podem aparecer para a turista. Sem política de leitura: só o back (service role) lê.
create table anfitrias_privado (
  anfitria_id     uuid primary key references anfitrias(id) on delete cascade,
  telefone        text unique not null
                  check (telefone ~ '^[0-9]{10,15}$'), -- só dígitos: 55 + DDD + número
  consentimento_em timestamptz,                  -- aceite da LGPD no cadastro (RNF03)
  prefere_audio   boolean not null default false, -- bot responde também em áudio (RA15)
  criado_em       timestamptz not null default now()
);

-- 4. Questionário do cadastro (A2 → A3) --------------------------------------
-- Guarda as respostas (texto ou áudio transcrito) e as sugestões da IA.
-- No WhatsApp, "etapa" diz qual pergunta o bot manda em seguida.
create table questionarios (
  id            uuid primary key default gen_random_uuid(),
  anfitria_id   uuid references anfitrias(id) on delete set null, -- preenchido ao publicar
  telefone      text check (telefone ~ '^[0-9]{10,15}$'),
  nome          text,
  canal         text not null default 'app' check (canal in ('app','whatsapp')),
  etapa         smallint not null default 0 check (etapa between 0 and 7),
  respostas     jsonb not null default '[]'::jsonb,
                -- [{"pergunta":1,"texto":"...","audio_path":"...","transcricao":"..."}]
  resultado     jsonb,                           -- saída da IA (apps/bot/prompts/questionario.md)
  status        text not null default 'respondendo'
                check (status in ('respondendo','sugerido','publicado','abandonado')),
  consentimento_em timestamptz,
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index questionarios_telefone_idx on questionarios (telefone, criado_em desc);
create trigger questionarios_atualizado before update on questionarios
  for each row execute function set_atualizado_em();

-- 5. Experiências --------------------------------------------------------------
-- O código vai no link do WhatsApp: "Hi! I want: <título> (#101)". É da experiência, não da
-- anfitriã, porque uma mulher pode ter mais de uma experiência.
create sequence experiencias_codigo_seq start 101;

create table experiencias (
  id              uuid primary key default gen_random_uuid(),
  codigo          text unique not null default nextval('experiencias_codigo_seq')::text,
  anfitria_id     uuid not null references anfitrias(id) on delete cascade,
  questionario_id uuid references questionarios(id) on delete set null,
  tema            text not null references temas(id),
  categoria_doc   text not null
                  check (categoria_doc in ('aula_oficina','comida_venda','venda_evento')),
  porta           text not null
                  check (porta in ('vem_ate_voce','va_ate_elas','ambas')),
  titulo_pt       text not null,
  titulo_en       text,
  titulo_es       text,
  descricao_pt    text,
  descricao_en    text,
  descricao_es    text,
  foto_url        text,
  foto_desc_pt    text,
  foto_desc_en    text,
  foto_desc_es    text,
  duracao_min     integer check (duracao_min > 0),
  preco_pessoa    numeric(10,2) check (preco_pessoa >= 0),
  min_pessoas     integer not null default 1 check (min_pessoas >= 1),
  max_pessoas     integer,
  lat             double precision,              -- pin do mapa (porta va_ate_elas ou ambas)
  lng             double precision,
  local_desc_pt   text,                          -- 'Largo de Santana, Rio Vermelho' / 'No seu hotel'
  local_desc_en   text,
  local_desc_es   text,
  dias_horarios_pt text,
  dias_horarios_en text,
  dias_horarios_es text,
  acessibilidade  jsonb not null default '{}'::jsonb,
                  -- {"sem_degraus":true,"rampa":false,"banheiro_adaptado":false,"verificado":false}
  destaque        boolean not null default false, -- faixa de destaques da T1
  publicada       boolean not null default true,  -- false = pausada (A4)
  exemplo         boolean not null default true,
  criado_em       timestamptz not null default now(),
  atualizado_em   timestamptz not null default now(),

  constraint max_maior_que_min check (max_pessoas is null or max_pessoas >= min_pessoas),
  -- Publicada no mapa precisa de pin
  constraint pin_obrigatorio check (
    porta = 'vem_ate_voce' or not publicada or (lat is not null and lng is not null)),
  -- Nenhum pin colado na Arena Fonte Nova (área de restrição comercial da Copa, Lei 15.421/2026).
  -- 300 m é só uma trava contra pin "colado"; não é o raio oficial e não aparece no app.
  constraint pin_longe_da_arena check (
    lat is null or lng is null or distancia_m(lat, lng, -12.9788, -38.5044) > 300)
);
create index experiencias_anfitria_idx on experiencias (anfitria_id);
create index experiencias_tema_idx on experiencias (tema) where publicada;
create trigger experiencias_atualizado before update on experiencias
  for each row execute function set_atualizado_em();

-- 6. Rede de apoio ---------------------------------------------------------------
create table interpretes (
  id          uuid primary key default gen_random_uuid(),
  nome        text not null,
  idiomas     text[] not null,                   -- en | es | fr ...
  descricao   text,
  preco_hora  numeric(10,2) check (preco_hora >= 0),
  telefone    text,                              -- privado: a turista não vê (ver grants no fim)
  exemplo     boolean not null default true
);

create table voluntarias (
  id             uuid primary key default gen_random_uuid(),
  nome           text not null,
  area           text not null check (area in ('contabilidade','juridico')),
  especialidades text[] not null default '{}',   -- abrir_mei | nota_fiscal | contratos (regras.json → itens.*.ajuda)
  horas_mes      integer check (horas_mes >= 0),
  contato        text,                           -- privado: a turista não vê (ver grants no fim)
  exemplo        boolean not null default true
);

-- Hotéis, hostels e anfitriões de Airbnb parceiros (T6: catálogo com QR code)
create table parceiros (
  id        uuid primary key default gen_random_uuid(),
  slug      text unique not null,                -- /hotel/<slug>
  nome      text not null,
  tipo      text not null check (tipo in ('hotel','hostel','airbnb','agencia')),
  bairro    text,
  lat       double precision,
  lng       double precision,
  exemplo   boolean not null default true,
  criado_em timestamptz not null default now()
);

-- 7. Pedidos e conversa -------------------------------------------------------------
-- canal 'simulado' = plano B (T5). O back não tenta mandar WhatsApp para esses pedidos.
create table pedidos (
  id              uuid primary key default gen_random_uuid(),
  experiencia_id  uuid not null references experiencias(id) on delete cascade,
  anfitria_id     uuid not null references anfitrias(id) on delete cascade, -- preenchido pelo trigger
  parceiro_id     uuid references parceiros(id) on delete set null,        -- veio do QR de um hotel
  canal           text not null default 'whatsapp' check (canal in ('whatsapp','simulado')),
  turista_nome    text,
  turista_tel     text,                          -- WhatsApp: só dígitos. Simulado: qualquer id
  idioma_turista  text not null default 'en' check (idioma_turista in ('pt','en','es')),
  data_desejada   text,
  pessoas         integer check (pessoas > 0),
  local_cliente   text,                          -- hotel ou endereço (porta vem_ate_voce)
  com_interprete  boolean not null default false,
  interprete_id   uuid references interpretes(id) on delete set null,
  status          text not null default 'novo'
                  check (status in ('novo','aceito','recusado','realizado','cancelado')),
  valor_total     numeric(10,2),                 -- preço × pessoas, gravado ao aceitar (A7)
  criado_em       timestamptz not null default now(),
  atualizado_em   timestamptz not null default now(),

  constraint telefone_whatsapp check (canal = 'simulado' or turista_tel ~ '^[0-9]{10,15}$')
);
create index pedidos_anfitria_idx on pedidos (anfitria_id, status, criado_em desc);
create index pedidos_turista_idx on pedidos (turista_tel, criado_em desc);

-- Preenche anfitria_id a partir da experiência e calcula o valor ao aceitar
create or replace function pedidos_preencher() returns trigger
language plpgsql as $$
declare
  exp experiencias%rowtype;
begin
  select * into exp from experiencias where id = new.experiencia_id;
  new.anfitria_id := exp.anfitria_id;
  if new.status in ('aceito','realizado') and new.valor_total is null then
    new.valor_total := coalesce(new.pessoas, exp.min_pessoas, 1) * exp.preco_pessoa;
  end if;
  new.atualizado_em := now();
  return new;
end $$;
create trigger pedidos_preencher before insert or update on pedidos
  for each row execute function pedidos_preencher();

create table mensagens (
  id               uuid primary key default gen_random_uuid(),
  pedido_id        uuid not null references pedidos(id) on delete cascade,
  direcao          text not null
                   check (direcao in ('turista_para_anfitria','anfitria_para_turista')),
  tipo             text not null default 'texto' check (tipo in ('texto','audio')),
  idioma_original  text,                         -- pt | en | es | outro
  idioma_destino   text,
  texto_original   text,                         -- em áudio, é a própria transcrição
  texto_traduzido  text,
  transcricao      text,                         -- legenda do áudio (RA09)
  audio_path       text,                         -- caminho no bucket "audios"
  wa_id_recebida   text unique,                  -- id da mensagem que chegou (a Meta reenvia: evita processar 2x)
  wa_id_enviada    text,                         -- id da mensagem que a plataforma encaminhou
                                                 -- (a resposta marcada traz context.id = este id)
  criado_em        timestamptz not null default now()
);
create index mensagens_pedido_idx on mensagens (pedido_id, criado_em);
create index mensagens_wa_enviada_idx on mensagens (wa_id_enviada);

create table avaliacoes (
  id             uuid primary key default gen_random_uuid(),
  pedido_id      uuid not null references pedidos(id) on delete cascade,
  autor          text not null check (autor in ('turista','anfitria')),
  nota           integer not null check (nota between 1 and 5),
  comentario     text,                           -- no idioma de quem escreveu
  comentario_pt  text,                           -- traduzido para a anfitriã ler (A7)
  criado_em      timestamptz not null default now(),
  unique (pedido_id, autor)
);

-- 8. Documentos e apoio (P1) ------------------------------------------------------
-- Respostas de sim/não (RNF03: nada de foto de documento). null = ainda não respondeu.
-- As regras por categoria ficam em data/regras.json, com lógica fixa.
create table regularizacao (
  anfitria_id        uuid primary key references anfitrias(id) on delete cascade,
  tem_mei            boolean,
  tem_boas_praticas  boolean,
  tem_licenca        boolean,
  reside_salvador    boolean,
  atualizado_em      timestamptz not null default now()
);
create trigger regularizacao_atualizado before update on regularizacao
  for each row execute function set_atualizado_em();

create table pedidos_ajuda (
  id            uuid primary key default gen_random_uuid(),
  anfitria_id   uuid not null references anfitrias(id) on delete cascade,
  item          text not null
                check (item in ('tem_mei','tem_boas_praticas','tem_licenca','reside_salvador')),
  voluntaria_id uuid references voluntarias(id) on delete set null,
  status        text not null default 'aberto'
                check (status in ('aberto','em_atendimento','resolvido')),
  criado_em     timestamptz not null default now()
);

-- Editais e calendário (P2: alertas). Toda data precisa de link oficial (RNF04/RNF05).
create table eventos (
  id               uuid primary key default gen_random_uuid(),
  nome             text not null,
  tipo             text not null check (tipo in ('carnaval','verao','sao_joao','copa','outro')),
  categorias_doc   text[] not null default '{}',  -- quem recebe o alerta
  inscricao_inicio date,
  inscricao_fim    date,
  link_oficial     text not null,
  observacao       text
);

-- 9. Vitrine: o que a turista vê (T1–T4) ------------------------------------------
-- Uma linha por experiência publicada, já com a anfitriã e o nome do tema nos 3 idiomas.
-- security_invoker: respeita o RLS das tabelas de baixo.
create view vitrine with (security_invoker = true) as
select
  e.*,
  t.pt            as tema_pt,
  t.en            as tema_en,
  t.es            as tema_es,
  a.codigo        as anfitria_codigo,
  a.nome          as anfitria_nome,
  a.bairro        as anfitria_bairro,
  a.foto_url      as anfitria_foto_url,
  a.foto_desc_pt  as anfitria_foto_desc_pt,
  a.foto_desc_en  as anfitria_foto_desc_en,
  a.foto_desc_es  as anfitria_foto_desc_es,
  a.historia_pt   as anfitria_historia_pt,
  a.historia_en   as anfitria_historia_en,
  a.historia_es   as anfitria_historia_es,
  a.idiomas       as anfitria_idiomas,
  a.tags          as anfitria_tags
from experiencias e
join anfitrias a on a.id = e.anfitria_id
join temas t     on t.id = e.tema
where e.publicada and a.ativa;

-- 10. Acesso (RLS) ------------------------------------------------------------------
-- Front (chave anon): só lê o que a turista pode ver. Toda escrita passa pelas rotas de API
-- com a service role, que ignora o RLS.
alter table temas             enable row level security;
alter table anfitrias         enable row level security;
alter table anfitrias_privado enable row level security;
alter table questionarios     enable row level security;
alter table experiencias      enable row level security;
alter table interpretes       enable row level security;
alter table voluntarias       enable row level security;
alter table parceiros         enable row level security;
alter table pedidos           enable row level security;
alter table mensagens         enable row level security;
alter table avaliacoes        enable row level security;
alter table regularizacao     enable row level security;
alter table pedidos_ajuda     enable row level security;
alter table eventos           enable row level security;

create policy "leitura publica" on temas        for select using (true);
create policy "leitura publica" on anfitrias    for select using (ativa);
create policy "leitura publica" on experiencias for select using (publicada);
create policy "leitura publica" on interpretes  for select using (true);
create policy "leitura publica" on voluntarias  for select using (true);
create policy "leitura publica" on parceiros    for select using (true);
create policy "leitura publica" on eventos      for select using (true);
create policy "leitura publica" on avaliacoes   for select using (autor = 'turista');
-- Plano B: o chat simulado é público para a T5 ler (e ouvir em tempo real). Pedidos reais, não.
create policy "chat simulado" on pedidos   for select using (canal = 'simulado');
create policy "chat simulado" on mensagens for select using (
  exists (select 1 from pedidos p where p.id = mensagens.pedido_id and p.canal = 'simulado'));

-- Contato de intérpretes e voluntárias não sai para o front: liberar só estas colunas.
-- No front, selecione as colunas (select('*') nessas duas tabelas dá erro de permissão).
revoke select on interpretes from anon, authenticated;
grant  select (id, nome, idiomas, descricao, preco_hora, exemplo) on interpretes to anon, authenticated;
revoke select on voluntarias from anon, authenticated;
grant  select (id, nome, area, especialidades, horas_mes, exemplo) on voluntarias to anon, authenticated;

-- 11. Tempo real e arquivos ---------------------------------------------------------
-- Realtime: a T5 e a A5 recebem as mensagens novas sem recarregar.
do $$
begin
  alter publication supabase_realtime add table mensagens, pedidos;
exception when others then
  raise notice 'realtime não configurado: %', sqlerrm;
end $$;

-- Storage: fotos públicas; áudios privados (o back gera link assinado).
insert into storage.buckets (id, name, public) values
  ('fotos',  'fotos',  true),
  ('audios', 'audios', false)
on conflict (id) do nothing;
