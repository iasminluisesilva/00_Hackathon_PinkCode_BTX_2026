-- Conectaê · Intérpretes, vagas e valor dividido (apps/web/RESERVA_E_INTERPRETES.md)
-- Rodar DEPOIS de schema.sql, seed.sql e migracao_telas.sql.
-- Pode rodar de novo sem apagar nada: só cria o que falta.
--
-- Enquanto este arquivo não roda, o site continua funcionando:
--   · a turista já escolhe a intérprete e vê o valor, mas o pedido é gravado sem esses campos;
--   · a área da intérprete (/interprete) mostra a demonstração (Júlia, Rita e 3 vagas fictícias).

-- Intérpretes da comunidade (inglês, espanhol, Libras) -------------------------------------------
create table if not exists interpretes (
  id                 uuid primary key default gen_random_uuid(),
  nome               text not null,
  bairro             text,
  foto_url           text,
  sobre              text,                          -- "Estudante de Letras na UFBA"
  idiomas            text[] not null,               -- en | es | libras
  libras_certificada boolean default false,         -- Lei 12.319/2010: a equipe confere o certificado
  verificada         boolean default false,         -- só aparece e recebe vaga depois de verificada
  bairros_atende     text[],                        -- vazio: atende Salvador toda
  ativa              boolean default true,
  exemplo            boolean default true,
  criado_em          timestamptz default now()
);

-- Telefone fora da tabela pública (como anfitrias_privado): só o back lê
create table if not exists interpretes_privado (
  interprete_id uuid primary key references interpretes(id) on delete cascade,
  telefone      text unique not null
);

-- Uma vaga por pedido com intérprete. Abre quando a guardiã aceita o pedido.
create table if not exists vagas_interprete (
  id             uuid primary key default gen_random_uuid(),
  pedido_id      uuid references pedidos(id) on delete cascade,
  idioma         text not null,                     -- en | es | libras
  valor          numeric(10,2) not null,            -- 100% para a intérprete
  status         text default 'aberta',             -- aberta | preenchida | expirada
  interprete_id  uuid references interpretes(id),
  aberta_em      timestamptz default now(),
  expira_em      timestamptz,                       -- 48h antes da experiência
  preenchida_em  timestamptz
);
create index if not exists vagas_interprete_pedido on vagas_interprete (pedido_id);
create index if not exists vagas_interprete_status on vagas_interprete (status);

-- Valor dividido no pedido (calculado no servidor, lib/precos.ts) ---------------------------------
alter table pedidos add column if not exists data_hora         timestamptz;
alter table pedidos add column if not exists interprete_idioma text;           -- null | en | es | libras
alter table pedidos add column if not exists valor_experiencia numeric(10,2);  -- 100% para a guardiã
alter table pedidos add column if not exists valor_interprete  numeric(10,2) default 0;
alter table pedidos add column if not exists taxa_servico      numeric(10,2);
alter table pedidos add column if not exists pago_em           timestamptz;
-- O status do pedido continua: novo | aceito | recusado | realizado.
-- (Os status de pagamento da R4, como procurando_interprete, confirmado e pago, entram com a R4.)

-- Permissões: o site lê e grava tudo isso pelo servidor (service role). A chave pública só vê
-- intérpretes verificadas e ativas, e nunca o telefone nem as vagas.
alter table interpretes         enable row level security;
alter table interpretes_privado enable row level security;
alter table vagas_interprete    enable row level security;
drop policy if exists "leitura publica" on interpretes;
create policy "leitura publica" on interpretes for select using (verificada and ativa);

-- Seed: 2 intérpretes de exemplo (fictícias), com os mesmos ids da demonstração do site ----------
insert into interpretes (id, nome, bairro, sobre, idiomas, libras_certificada, verificada, exemplo)
values
  ('7d1e5a10-0000-4000-8000-000000000001', 'Júlia', 'Federação',
   'Estudante de Letras (inglês e espanhol) na UFBA', array['en', 'es'], false, true, true),
  ('7d1e5a10-0000-4000-8000-000000000002', 'Rita', 'Liberdade',
   'Tradutora e intérprete de Libras certificada', array['libras'], true, true, true)
on conflict (id) do nothing;
