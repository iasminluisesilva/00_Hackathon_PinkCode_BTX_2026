-- PinkCode · dados de exemplo (fictícios, exemplo = true). Rodar depois do schema.sql.
-- Modelo para o Núcleo Fuques completar até 10 a 12 anfitriãs, nas duas portas e em vários temas.
-- Coordenadas aproximadas: conferir no Google Maps antes da demo. Nenhum pin colado na Fonte Nova
-- (o banco recusa pin a menos de 300 m da Arena).
--
-- Para a demo com WhatsApp real, troque o telefone da Dona Cida pelo celular da "anfitriã":
--   update anfitrias_privado set telefone = '5571XXXXXXXXX'
--   where anfitria_id = (select id from anfitrias where codigo = '012');

-- Temas (iguais a data/categorias.json) -------------------------------------------
insert into temas (id, pt, en, es, ordem) values
  ('culinaria',      'Culinária',            'Food',                'Cocina',               1),
  ('samba_danca',    'Samba e dança',        'Samba and dance',     'Samba y danza',        2),
  ('capoeira',       'Capoeira',             'Capoeira',            'Capoeira',             3),
  ('trancas_beleza', 'Tranças e beleza',     'Braids and beauty',   'Trenzas y belleza',    4),
  ('artesanato',     'Artesanato',           'Crafts',              'Artesanía',            5),
  ('historia_afro',  'História afro-baiana', 'Afro-Bahian history', 'Historia afrobahiana', 6),
  ('futebol',        'Futebol',              'Football',            'Fútbol',               7)
on conflict (id) do nothing;

-- Anfitriãs -----------------------------------------------------------------------
insert into anfitrias (codigo, nome, bairro,
  foto_desc_pt, foto_desc_en, foto_desc_es,
  historia_pt, historia_en, historia_es,
  idiomas, tags) values
  ('012', 'Dona Cida', 'Curuzu',
   'Ilustração de uma mulher negra de 52 anos, de turbante, mexendo uma panela de barro com moqueca.',
   'Illustration of a 52-year-old Black woman wearing a headwrap, stirring moqueca in a clay pot.',
   'Ilustración de una mujer negra de 52 años, con turbante, revolviendo una moqueca en una olla de barro.',
   'Cozinha moqueca e vatapá desde menina, com a receita da avó. Nunca tinha vendido comida até entrar na plataforma.',
   'She has cooked moqueca and vatapá since she was a girl, using her grandmother''s recipe. She had never sold food before joining the platform.',
   'Cocina moqueca y vatapá desde niña, con la receta de su abuela. Nunca había vendido comida antes de entrar en la plataforma.',
   '{pt}', '{afro,verificada}'),
  ('021', 'Mestra Dandara', 'Pelourinho',
   'Ilustração de uma capoeirista de abadá branco tocando berimbau.',
   'Illustration of a capoeira player in white clothes playing the berimbau.',
   'Ilustración de una capoeirista con ropa blanca tocando el berimbau.',
   'Capoeirista há 25 anos, ensina crianças da comunidade e agora recebe turistas na roda do Pelourinho.',
   'A capoeira player for 25 years, she teaches children in her community and now welcomes visitors to her circle in Pelourinho.',
   'Capoeirista desde hace 25 años, enseña a niños de su comunidad y ahora recibe turistas en su rueda del Pelourinho.',
   '{pt,es}', '{afro,verificada,mulheres_seguras}'),
  ('030', 'Neide', 'Rio Vermelho',
   'Ilustração de uma baiana de acarajé atrás do tabuleiro.',
   'Illustration of a Bahian acarajé vendor behind her food stall.',
   'Ilustración de una baiana de acarajé detrás de su puesto.',
   'Baiana de acarajé no Rio Vermelho há 20 anos. Conta a história do ofício para quem passa.',
   'An acarajé vendor in Rio Vermelho for 20 years. She tells the story of her craft to everyone who stops by.',
   'Baiana de acarajé en Rio Vermelho desde hace 20 años. Cuenta la historia de su oficio a quien pasa.',
   '{pt}', '{afro,verificada}')
on conflict (codigo) do nothing;

-- Telefones fictícios (troque pelos celulares da demo; ver o topo do arquivo)
insert into anfitrias_privado (anfitria_id, telefone, consentimento_em)
select id, '55710000' || lpad(codigo, 5, '0'), now() from anfitrias
where codigo in ('012','021','030')
on conflict (anfitria_id) do nothing;

-- Experiências ---------------------------------------------------------------------
insert into experiencias (codigo, anfitria_id, tema, categoria_doc, porta,
  titulo_pt, titulo_en, titulo_es,
  descricao_pt, descricao_en, descricao_es,
  foto_desc_pt, foto_desc_en, foto_desc_es,
  duracao_min, preco_pessoa, min_pessoas, max_pessoas, lat, lng,
  local_desc_pt, local_desc_en, local_desc_es,
  dias_horarios_pt, dias_horarios_en, dias_horarios_es,
  acessibilidade, destaque)
select '101', id, 'culinaria', 'aula_oficina', 'vem_ate_voce',
  'Aula de comida baiana na sua cozinha', 'Bahian cooking class in your kitchen', 'Clase de cocina bahiana en tu cocina',
  'A Dona Cida vai até o seu Airbnb ou hotel e ensina a fazer moqueca e vatapá, contando a história de cada prato.',
  'Dona Cida comes to your Airbnb or hotel and teaches you to make moqueca and vatapá, telling the story behind each dish.',
  'Dona Cida va a tu Airbnb u hotel y te enseña a preparar moqueca y vatapá, contando la historia de cada plato.',
  'Ilustração de uma panela de barro com moqueca, dendê e coentro sobre uma mesa.',
  'Illustration of a clay pot with moqueca, palm oil and coriander on a table.',
  'Ilustración de una olla de barro con moqueca, aceite de dendê y cilantro sobre una mesa.',
  180, 120.00, 4, 10, null, null,
  'No seu Airbnb ou hotel', 'At your Airbnb or hotel', 'En tu Airbnb u hotel',
  'Sábados e domingos', 'Saturdays and Sundays', 'Sábados y domingos',
  '{"verificado": false}', true
from anfitrias where codigo = '012'
on conflict (codigo) do nothing;

insert into experiencias (codigo, anfitria_id, tema, categoria_doc, porta,
  titulo_pt, titulo_en, titulo_es,
  descricao_pt, descricao_en, descricao_es,
  foto_desc_pt, foto_desc_en, foto_desc_es,
  duracao_min, preco_pessoa, min_pessoas, max_pessoas, lat, lng,
  local_desc_pt, local_desc_en, local_desc_es,
  dias_horarios_pt, dias_horarios_en, dias_horarios_es,
  acessibilidade, destaque)
select '102', id, 'capoeira', 'aula_oficina', 'ambas',
  'Aula de capoeira com mestra', 'Capoeira class with a master', 'Clase de capoeira con maestra',
  'Primeiros passos, ginga e música da capoeira, com a história da roda como patrimônio afro-brasileiro.',
  'First steps, ginga and the music of capoeira, with the story of the circle as Afro-Brazilian heritage.',
  'Primeros pasos, ginga y música de la capoeira, con la historia de la rueda como patrimonio afrobrasileño.',
  'Ilustração de uma roda de capoeira numa praça de pedra, com berimbaus e pandeiro.',
  'Illustration of a capoeira circle in a cobblestone square, with berimbaus and a tambourine.',
  'Ilustración de una rueda de capoeira en una plaza empedrada, con berimbaus y pandero.',
  90, 60.00, 2, 15, -12.9714, -38.5079,
  'Pelourinho', 'Pelourinho', 'Pelourinho',
  'Terça a sábado, 16h', 'Tuesday to Saturday, 4 pm', 'De martes a sábado, 16 h',
  '{"sem_degraus": false, "verificado": false}', true
from anfitrias where codigo = '021'
on conflict (codigo) do nothing;

insert into experiencias (codigo, anfitria_id, tema, categoria_doc, porta,
  titulo_pt, titulo_en, titulo_es,
  descricao_pt, descricao_en, descricao_es,
  foto_desc_pt, foto_desc_en, foto_desc_es,
  duracao_min, preco_pessoa, min_pessoas, max_pessoas, lat, lng,
  local_desc_pt, local_desc_en, local_desc_es,
  dias_horarios_pt, dias_horarios_en, dias_horarios_es,
  acessibilidade, destaque)
select '103', id, 'culinaria', 'comida_venda', 'va_ate_elas',
  'Acarajé com história no Rio Vermelho', 'Acarajé and its story in Rio Vermelho', 'Acarajé con historia en Rio Vermelho',
  'Prove o acarajé e ouça a história do ofício das baianas, patrimônio cultural do Brasil.',
  'Taste acarajé and hear the story of the baianas'' craft, part of Brazil''s cultural heritage.',
  'Prueba el acarajé y escucha la historia del oficio de las baianas, patrimonio cultural de Brasil.',
  'Ilustração de um tabuleiro com acarajés, vatapá e camarão seco.',
  'Illustration of a food stall tray with acarajés, vatapá and dried shrimp.',
  'Ilustración de un puesto con acarajés, vatapá y camarón seco.',
  30, 15.00, 1, null, -13.0108, -38.4893,
  'Largo de Santana, Rio Vermelho', 'Largo de Santana, Rio Vermelho', 'Largo de Santana, Rio Vermelho',
  'Todos os dias, 16h às 22h', 'Every day, 4 pm to 10 pm', 'Todos los días, de 16 h a 22 h',
  '{"sem_degraus": true, "verificado": false}', true
from anfitrias where codigo = '030'
on conflict (codigo) do nothing;

-- Os próximos códigos automáticos continuam depois do maior já usado
select setval('experiencias_codigo_seq',
  greatest(100, (select max(codigo::int) from experiencias where codigo ~ '^[0-9]+$')));

-- Rede de apoio ------------------------------------------------------------------------
insert into interpretes (nome, idiomas, descricao, preco_hora)
select 'Júlia', '{en,es}', 'Estudante de Letras na UFBA, acompanha experiências em inglês e espanhol.', 40.00
where not exists (select 1 from interpretes where nome = 'Júlia');

insert into voluntarias (nome, area, especialidades, horas_mes)
select v.* from (values
  ('Contadora Ana',  'contabilidade', '{abrir_mei,nota_fiscal}'::text[], 4),
  ('Advogada Carla', 'juridico',      '{contratos}'::text[],             2)
) as v(nome, area, especialidades, horas_mes)
where not exists (select 1 from voluntarias x where x.nome = v.nome);

insert into parceiros (slug, nome, tipo, bairro, lat, lng) values
  ('hostel-mare-mansa', 'Hostel Maré Mansa', 'hostel', 'Rio Vermelho', -13.0115, -38.4925)
on conflict (slug) do nothing;

insert into regularizacao (anfitria_id, tem_mei, tem_boas_praticas, tem_licenca, reside_salvador)
select id, false, false, false, true from anfitrias where codigo = '012'
on conflict (anfitria_id) do nothing;
insert into regularizacao (anfitria_id, tem_mei, tem_boas_praticas, tem_licenca, reside_salvador)
select id, true, true, true, true from anfitrias where codigo = '030'
on conflict (anfitria_id) do nothing;

-- Demo: pedidos da Dona Cida (A5, A7 e T5 já abrem com conteúdo) ------------------------
-- 1) Torcedoras argentinas, chat simulado (plano B), com uma mensagem e uma resposta em áudio
insert into pedidos (experiencia_id, canal, turista_nome, turista_tel, idioma_turista,
  data_desejada, pessoas, local_cliente, status)
select e.id, 'simulado', 'Sofía', 'demo-sofia', 'es', 'Sábado', 6, 'Airbnb no Rio Vermelho', 'novo'
from experiencias e where e.codigo = '101'
  and not exists (select 1 from pedidos where turista_tel = 'demo-sofia');

insert into mensagens (pedido_id, direcao, tipo, idioma_original, idioma_destino,
  texto_original, texto_traduzido, transcricao, criado_em)
select p.id, m.direcao, m.tipo, m.idioma_original, m.idioma_destino,
  m.texto_original, m.texto_traduzido, m.transcricao, now() + m.atraso
from pedidos p,
(values
  ('turista_para_anfitria', 'texto', 'es', 'pt',
   '¡Hola! Somos 6 amigas de Argentina, estamos en un Airbnb en Rio Vermelho para la Copa. ¿Nos podés dar la clase de cocina el sábado? (#101)',
   'Olá! Somos 6 amigas da Argentina, estamos num Airbnb no Rio Vermelho para a Copa. Você pode dar a aula de culinária no sábado? (#101)',
   null, interval '0 minutes'),
  ('anfitria_para_turista', 'audio', 'pt', 'es',
   'Oi, minhas filhas! Posso sim. Sábado às 10h eu chego aí com o dendê e o leite de coco. Vocês só precisam ter panela e fogão.',
   '¡Hola, queridas! Sí, puedo. El sábado a las 10 llego con el aceite de dendê y la leche de coco. Ustedes solo necesitan tener olla y cocina.',
   'Oi, minhas filhas! Posso sim. Sábado às 10h eu chego aí com o dendê e o leite de coco. Vocês só precisam ter panela e fogão.',
   interval '2 minutes')
) as m(direcao, tipo, idioma_original, idioma_destino, texto_original, texto_traduzido, transcricao, atraso)
where p.turista_tel = 'demo-sofia'
  and not exists (select 1 from mensagens x where x.pedido_id = p.id);

-- 2) Experiência já feita, com avaliação (A7: ganhos e avaliações)
insert into pedidos (experiencia_id, canal, turista_nome, turista_tel, idioma_turista,
  data_desejada, pessoas, local_cliente, status, criado_em)
select e.id, 'simulado', 'Emily', 'demo-emily', 'en', 'Domingo passado', 4,
  'Hotel na Barra', 'realizado', now() - interval '6 days'
from experiencias e where e.codigo = '101'
  and not exists (select 1 from pedidos where turista_tel = 'demo-emily');

insert into avaliacoes (pedido_id, autor, nota, comentario, comentario_pt)
select id, 'turista', 5,
  'Best day of our trip! Dona Cida taught us moqueca and told us stories about her grandmother.',
  'O melhor dia da nossa viagem! A Dona Cida ensinou a fazer moqueca e contou histórias da avó dela.'
from pedidos where turista_tel = 'demo-emily'
on conflict (pedido_id, autor) do nothing;
