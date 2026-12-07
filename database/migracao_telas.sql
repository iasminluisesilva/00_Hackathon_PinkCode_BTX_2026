-- Migração das telas novas (apps/web/TELAS.md, versão de 06/12, 22h)
-- Rodar no SQL Editor do Supabase DEPOIS do schema.sql. Pode rodar mais de uma vez.
-- Enquanto não rodar, o front funciona: completa as 3 mulheres da demo com os dados de
-- lib/demo.ts e não manda os campos novos ao publicar.

-- Experiência: lugar no mapa (T3, T4), acessibilidade (T2, T4, E3) e passos (T4)
alter table experiencias add column if not exists lat double precision;
alter table experiencias add column if not exists lng double precision;
alter table experiencias add column if not exists acessibilidade text[] not null default '{}';
  -- valores: sem_degraus | banheiro_adaptado | surdos | audiodescricao | ambiente_calmo
alter table experiencias add column if not exists passos_pt text[];

-- Pedido rápido (T5)
alter table pedidos add column if not exists data_desejada date;
alter table pedidos add column if not exists necessidades text;

-- Pergunta 6 da guardiã (E2) e perfil (E8): mede o impacto
alter table anfitrias add column if not exists se_ve_empreendedora text;  -- sim | mais_ou_menos | ainda_nao

-- Vitrine com os campos novos
create or replace view vitrine with (security_invoker = true) as
select
  a.id as anfitria_id, a.codigo, a.nome, a.bairro, a.saber,
  a.foto_url, a.foto_desc_pt, a.foto_desc_en, a.foto_desc_es,
  a.historia_audio_url, a.historia_pt, a.historia_en, a.historia_es,
  a.resumo_pt, a.resumo_en, a.resumo_es,
  e.id as experiencia_id, e.onde,
  e.titulo_pt, e.titulo_en, e.titulo_es,
  e.descricao_pt, e.descricao_en, e.descricao_es,
  e.duracao_min, e.preco_pessoa, e.max_pessoas, e.local_desc,
  e.lat, e.lng, e.acessibilidade, e.passos_pt
from anfitrias a
join experiencias e on e.anfitria_id = a.id
where a.autorizou_publicacao and e.publicada;

-- Impacto (P1) com a % de mulheres que se veem como empreendedoras
-- (drop antes: create or replace não aceita coluna nova no meio da view)
drop view if exists impacto;
create view impacto as
select
  (select count(*) from anfitrias where autorizou_publicacao)                    as historias_registradas,
  (select count(distinct e.anfitria_id) from experiencias e where e.publicada)   as mulheres_ativas,
  (select coalesce(sum(valor_total), 0) from pedidos where status = 'realizado') as renda_gerada,
  (select round(100.0 * count(*) filter (where se_ve_empreendedora = 'sim')
                / nullif(count(se_ve_empreendedora), 0))
     from anfitrias where autorizou_publicacao)                                   as empreendedoras_pct;
grant select on impacto to anon, authenticated;

-- As 3 mulheres do seed (fictícias): acessibilidade, lugar e passos
update experiencias e set
  acessibilidade = '{surdos,audiodescricao}',
  passos_pt = array[
    'Ela chega com os temperos e conta de onde vem cada um',
    'Vocês preparam juntos a moqueca e o vatapá',
    'Enquanto a panela ferve, ela conta a história de cada prato',
    'Todo mundo come junto, à moda da casa da avó']
from anfitrias a where a.id = e.anfitria_id and a.codigo = '012';

update experiencias e set
  lat = -12.9714, lng = -38.5101,
  acessibilidade = '{sem_degraus,banheiro_adaptado,surdos}',
  passos_pt = array[
    'Roda de conversa sobre a capoeira como resistência',
    'Primeiros movimentos: ginga, esquiva e meia-lua',
    'Aula de berimbau, pandeiro e atabaque',
    'Roda final com as crianças da comunidade']
from anfitrias a where a.id = e.anfitria_id and a.codigo = '021';

update experiencias e set
  lat = -12.9455, lng = -38.4985,
  acessibilidade = '{sem_degraus,ambiente_calmo}',
  passos_pt = array[
    'Você escolhe o desenho e ouve o que ele significa',
    'A Neide trança o seu cabelo enquanto conta histórias do bairro',
    'Ela ensina a amarrar um turbante']
from anfitrias a where a.id = e.anfitria_id and a.codigo = '030';
