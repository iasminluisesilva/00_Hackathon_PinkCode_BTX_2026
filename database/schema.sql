-- Conectaê · schema focado (Supabase / Postgres)
-- Rodar no SQL Editor do Supabase antes do seed.sql.
-- Pode rodar de novo sem apagar nada: só cria o que falta.

create extension if not exists "pgcrypto";

-- Mulheres (guardiãs do saber) --------------------------------------------
create table if not exists anfitrias (
  id                    uuid primary key default gen_random_uuid(),
  codigo                text unique not null,        -- ex.: '012', vai no texto do link do WhatsApp
  nome                  text not null,
  bairro                text,
  saber                 text not null,               -- ver data/categorias.json
  foto_url              text,
  foto_desc_pt          text,                        -- texto alternativo
  foto_desc_en          text,
  foto_desc_es          text,
  -- A história, na voz dela
  historia_audio_url    text,                        -- gravação da pergunta 3
  historia_pt           text,                        -- transcrição (legenda em PT)
  historia_en           text,
  historia_es           text,
  resumo_pt             text,                        -- frase curta para o card
  resumo_en             text,
  resumo_es             text,
  autorizou_publicacao  boolean not null default false,
  exemplo               boolean default true,
  criado_em             timestamptz default now()
);

-- Telefone e respostas brutas ficam fora da tabela pública: o site lê anfitrias com a chave pública.
-- Sem política de leitura: só o back (service role) acessa.
create table if not exists anfitrias_privado (
  anfitria_id         uuid primary key references anfitrias(id) on delete cascade,
  telefone            text unique not null,          -- só dígitos: 5571999999999 (identifica no WhatsApp)
  respostas_cadastro  jsonb,                         -- respostas brutas das 5 perguntas
  criado_em           timestamptz default now()
);

-- Experiências -------------------------------------------------------------
create table if not exists experiencias (
  id             uuid primary key default gen_random_uuid(),
  anfitria_id    uuid references anfitrias(id) on delete cascade,
  onde           text not null,                      -- vai_ate_voce | no_espaco_dela
  titulo_pt      text not null,
  titulo_en      text,
  titulo_es      text,
  descricao_pt   text,
  descricao_en   text,
  descricao_es   text,
  duracao_min    integer,
  preco_pessoa   numeric(10,2),
  max_pessoas    integer,
  local_desc     text,                               -- ex.: 'Curuzu, Liberdade'
  publicada      boolean default true,
  criado_em      timestamptz default now()
);

-- Pedidos e conversas (WhatsApp traduzido) --------------------------------
create table if not exists pedidos (
  id               uuid primary key default gen_random_uuid(),
  experiencia_id   uuid references experiencias(id),
  turista_nome     text,
  turista_tel      text,                             -- WhatsApp: só dígitos · chat simulado: 'demo-...'
  idioma_turista   text,                             -- pt | en | es
  pessoas          integer,
  valor_total      numeric(10,2),                    -- para o painel de impacto
  status           text default 'novo',              -- novo | aceito | recusado | realizado
  criado_em        timestamptz default now()
);

create table if not exists mensagens (
  id               uuid primary key default gen_random_uuid(),
  pedido_id        uuid references pedidos(id) on delete cascade,
  direcao          text not null,                    -- turista_para_anfitria | anfitria_para_turista
  tipo             text default 'texto',             -- texto | audio
  wa_message_id    text,                             -- id da mensagem encaminhada (mapeia a resposta marcada)
  wa_id_recebida   text unique,                      -- id da mensagem recebida (a Meta reenvia: evita processar 2x)
  idioma_original  text,
  texto_original   text,
  texto_traduzido  text,
  transcricao      text,                             -- legenda do áudio
  criado_em        timestamptz default now()
);
create index if not exists idx_mensagens_wa on mensagens (wa_message_id);

-- Para bancos criados com a versão anterior deste arquivo
alter table anfitrias drop column if exists telefone;
alter table anfitrias drop column if exists respostas_cadastro;
alter table pedidos   add column if not exists turista_nome text;
alter table mensagens add column if not exists wa_id_recebida text unique;

-- Vitrine (T1, T2): mulher + experiência publicada, numa linha só ------------
create or replace view vitrine with (security_invoker = true) as
select
  a.id as anfitria_id, a.codigo, a.nome, a.bairro, a.saber,
  a.foto_url, a.foto_desc_pt, a.foto_desc_en, a.foto_desc_es,
  a.historia_audio_url, a.historia_pt, a.historia_en, a.historia_es,
  a.resumo_pt, a.resumo_en, a.resumo_es,
  e.id as experiencia_id, e.onde,
  e.titulo_pt, e.titulo_en, e.titulo_es,
  e.descricao_pt, e.descricao_en, e.descricao_es,
  e.duracao_min, e.preco_pessoa, e.max_pessoas, e.local_desc
from anfitrias a
join experiencias e on e.anfitria_id = a.id
where a.autorizou_publicacao and e.publicada;

-- Painel de impacto (P1) ---------------------------------------------------
create or replace view impacto as
select
  (select count(*) from anfitrias where autorizou_publicacao)                    as historias_registradas,
  (select count(distinct e.anfitria_id) from experiencias e where e.publicada)   as mulheres_ativas,
  (select coalesce(sum(valor_total), 0) from pedidos where status = 'realizado') as renda_gerada;

-- Acesso (RLS) -------------------------------------------------------------
-- Leitura pública só do que a turista vê. Escrita pelo service role (rotas de API).
alter table anfitrias         enable row level security;
alter table anfitrias_privado enable row level security;
alter table experiencias      enable row level security;
alter table pedidos           enable row level security;
alter table mensagens         enable row level security;

drop policy if exists "leitura publica" on anfitrias;
drop policy if exists "leitura publica" on experiencias;
create policy "leitura publica" on anfitrias    for select using (autorizou_publicacao);
create policy "leitura publica" on experiencias for select using (publicada);

-- Storage: áudios das histórias (públicos, tocam na página dela) ------------
insert into storage.buckets (id, name, public) values ('historias', 'historias', true)
on conflict (id) do nothing;
