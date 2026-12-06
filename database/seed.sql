-- PinkCode · dados de exemplo (fictícios). Modelo para o Núcleo Fuques completar
-- até 10 a 12 anfitriãs, nas duas portas e em vários temas.
-- Coordenadas aproximadas: conferir no Google Maps antes da demo.

insert into anfitrias (codigo, nome, bairro, foto_desc_pt, historia_pt, idiomas, tags) values
  ('012', 'Dona Cida', 'Curuzu',
   'Ilustração de uma mulher negra de 52 anos, de turbante, mexendo uma panela de barro com moqueca.',
   'Cozinha moqueca e vatapá desde menina, com a receita da avó. Nunca tinha vendido comida até entrar na plataforma.',
   '{pt}', '{afro,verificada}'),
  ('021', 'Mestra Dandara', 'Pelourinho',
   'Ilustração de uma capoeirista de abadá branco tocando berimbau.',
   'Capoeirista há 25 anos, ensina crianças da comunidade e agora recebe turistas na roda do Pelourinho.',
   '{pt,es}', '{afro,verificada,mulheres_seguras}'),
  ('030', 'Neide', 'Rio Vermelho',
   'Ilustração de uma baiana de acarajé atrás do tabuleiro.',
   'Baiana de acarajé no Rio Vermelho há 20 anos. Conta a história do ofício para quem passa.',
   '{pt}', '{afro,verificada}');

insert into experiencias (anfitria_id, tema, categoria_doc, porta, titulo_pt, titulo_en, titulo_es,
  descricao_pt, duracao_min, preco_pessoa, min_pessoas, max_pessoas, lat, lng, local_desc, dias_horarios)
select id, 'culinaria', 'aula_oficina', 'vem_ate_voce',
  'Aula de comida baiana na sua cozinha', 'Bahian cooking class in your kitchen', 'Clase de cocina bahiana en tu cocina',
  'A Dona Cida vai até o seu Airbnb ou hotel e ensina a fazer moqueca e vatapá, contando a história de cada prato.',
  180, 120.00, 4, 10, null, null, 'No seu Airbnb ou hotel', 'Sábados e domingos'
from anfitrias where codigo = '012';

insert into experiencias (anfitria_id, tema, categoria_doc, porta, titulo_pt, titulo_en, titulo_es,
  descricao_pt, duracao_min, preco_pessoa, min_pessoas, max_pessoas, lat, lng, local_desc, dias_horarios, acessibilidade)
select id, 'capoeira', 'aula_oficina', 'ambas',
  'Aula de capoeira com mestra', 'Capoeira class with a master', 'Clase de capoeira con maestra',
  'Primeiros passos, ginga e música da capoeira, com a história da roda como patrimônio afro-brasileiro.',
  90, 60.00, 2, 15, -12.9714, -38.5079, 'Pelourinho', 'Terça a sábado, 16h',
  '{"sem_degraus": false, "verificado": false}'
from anfitrias where codigo = '021';

insert into experiencias (anfitria_id, tema, categoria_doc, porta, titulo_pt, titulo_en, titulo_es,
  descricao_pt, duracao_min, preco_pessoa, lat, lng, local_desc, dias_horarios)
select id, 'culinaria', 'comida_venda', 'va_ate_elas',
  'Acarajé com história no Rio Vermelho', 'Acarajé and its story in Rio Vermelho', 'Acarajé con historia en Rio Vermelho',
  'Prove o acarajé e ouça a história do ofício das baianas, patrimônio cultural do Brasil.',
  30, 15.00, -13.0108, -38.4893, 'Largo de Santana, Rio Vermelho', 'Todos os dias, 16h às 22h'
from anfitrias where codigo = '030';

insert into interpretes (nome, idiomas, descricao, preco_hora) values
  ('Júlia', '{en,es}', 'Estudante de Letras na UFBA, acompanha experiências em inglês e espanhol.', 40.00);

insert into voluntarias (nome, area, especialidades, horas_mes) values
  ('Contadora Ana', 'contabilidade', '{abrir_mei,nota_fiscal}', 4),
  ('Advogada Carla', 'juridico', '{contratos}', 2);

insert into regularizacao (anfitria_id, tem_mei, tem_boas_praticas, tem_licenca, reside_salvador)
select id, false, false, false, true from anfitrias where codigo = '012';
insert into regularizacao (anfitria_id, tem_mei, tem_boas_praticas, tem_licenca, reside_salvador)
select id, true, true, true, true from anfitrias where codigo = '030';
