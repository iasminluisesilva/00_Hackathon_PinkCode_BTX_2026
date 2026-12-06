-- PinkCode · schema (Supabase / Postgres)
-- Rodar no SQL Editor do Supabase antes do seed.sql

create extension if not exists "pgcrypto";

-- Anfitriãs ---------------------------------------------------------------
create table if not exists anfitrias (
  id              uuid primary key default gen_random_uuid(),
  codigo          text unique not null,          -- ex.: '012', vai no texto do link do WhatsApp
  nome            text not null,
  bairro          text,
  telefone        text,                          -- formato 5571999999999 (login da demo e WhatsApp)
  foto_url        text,
  foto_desc_pt    text,                          -- texto alternativo
  foto_desc_en    text,
  foto_desc_es    text,
  historia_pt     text,
  historia_en     text,
  historia_es     text,
  idiomas         text[] default '{pt}',
  tags            text[] default '{}',           -- afro | pcd | mulheres_seguras | verificada
  respostas_questionario jsonb,                  -- respostas brutas do cadastro
  exemplo         boolean default true,
  criado_em       timestamptz default now()
);

-- Experiências ------------------------------------------------------------
create table if not exists experiencias (
  id              uuid primary key default gen_random_uuid(),
  anfitria_id     uuid references anfitrias(id) on delete cascade,
  tema            text not null,                 -- ver data/categorias.json
  categoria_doc   text not null,                 -- aula_oficina | comida_venda | venda_evento (data/regras.json)
  porta           text not null,                 -- vem_ate_voce | va_ate_elas | ambas
  titulo_pt       text not null,
  titulo_en       text,
  titulo_es       text,
  descricao_pt    text,
  descricao_en    text,
  descricao_es    text,
  duracao_min     integer,
  preco_pessoa    numeric(10,2),
  min_pessoas     integer default 1,
  max_pessoas     integer,
  lat             double precision,              -- obrigatório quando porta = va_ate_elas
  lng             double precision,
  local_desc      text,                          -- ex.: 'Largo de Santana, Rio Vermelho'
  acessibilidade  jsonb default '{}'::jsonb,     -- {"sem_degraus":true,"verificado":false}
  dias_horarios   text,
  publicada       boolean default true,
  criado_em       timestamptz default now()
);

-- Intérpretes e voluntárias pro bono -------------------------------------
create table if not exists interpretes (
  id          uuid primary key default gen_random_uuid(),
  nome        text not null,
  idiomas     text[] not null,                   -- en | es | fr ...
  descricao   text,
  preco_hora  numeric(10,2),
  telefone    text,
  exemplo     boolean default true
);

create table if not exists voluntarias (
  id            uuid primary key default gen_random_uuid(),
  nome          text not null,
  area          text not null,                   -- contabilidade | juridico
  especialidades text[] default '{}',            -- abrir_mei | nota_fiscal | contratos ...
  horas_mes     integer,
  contato       text,
  exemplo       boolean default true
);

-- Pedidos e conversas ----------------------------------------------------
create table if not exists pedidos (
  id                uuid primary key default gen_random_uuid(),
  experiencia_id    uuid references experiencias(id),
  turista_nome      text,
  turista_tel       text,
  idioma_turista    text,                        -- pt | en | es
  data_desejada     text,
  pessoas           integer,
  local_cliente     text,                        -- hotel ou endereço, quando vem_ate_voce
  com_interprete    boolean default false,
  interprete_id     uuid references interpretes(id),
  status            text default 'novo',         -- novo | aceito | recusado | realizado
  criado_em         timestamptz default now()
);

create table if not exists mensagens (
  id               uuid primary key default gen_random_uuid(),
  pedido_id        uuid references pedidos(id) on delete cascade,
  direcao          text not null,                -- turista_para_anfitria | anfitria_para_turista
  tipo             text default 'texto',         -- texto | audio
  wa_message_id    text,                         -- id da mensagem encaminhada (mapeia a resposta marcada)
  idioma_original  text,
  texto_original   text,
  texto_traduzido  text,
  transcricao      text,                         -- legenda do áudio
  criado_em        timestamptz default now()
);
create index if not exists idx_mensagens_wa on mensagens (wa_message_id);

create table if not exists avaliacoes (
  id          uuid primary key default gen_random_uuid(),
  pedido_id   uuid references pedidos(id) on delete cascade,
  autor       text not null,                     -- turista | anfitria
  nota        integer check (nota between 1 and 5),
  comentario  text,
  criado_em   timestamptz default now()
);

-- Documentos -------------------------------------------------------------
create table if not exists regularizacao (
  anfitria_id        uuid primary key references anfitrias(id) on delete cascade,
  tem_mei            boolean,
  tem_boas_praticas  boolean,
  tem_licenca        boolean,
  reside_salvador    boolean,
  atualizado_em      timestamptz default now()
);

create table if not exists pedidos_ajuda (
  id            uuid primary key default gen_random_uuid(),
  anfitria_id   uuid references anfitrias(id) on delete cascade,
  item          text not null,                   -- ex.: 'tem_mei'
  voluntaria_id uuid references voluntarias(id),
  status        text default 'aberto',
  criado_em     timestamptz default now()
);

-- Acesso (RLS) -----------------------------------------------------------
-- Leitura pública só do que a turista vê. Escrita pelo service role (bot e rotas de API).
alter table anfitrias      enable row level security;
alter table experiencias   enable row level security;
alter table interpretes    enable row level security;
alter table voluntarias    enable row level security;
alter table pedidos        enable row level security;
alter table mensagens      enable row level security;
alter table avaliacoes     enable row level security;
alter table regularizacao  enable row level security;
alter table pedidos_ajuda  enable row level security;

create policy "leitura publica" on anfitrias    for select using (true);
create policy "leitura publica" on experiencias for select using (publicada);
create policy "leitura publica" on interpretes  for select using (true);
create policy "leitura publica" on voluntarias  for select using (true);
create policy "leitura publica" on avaliacoes   for select using (true);
