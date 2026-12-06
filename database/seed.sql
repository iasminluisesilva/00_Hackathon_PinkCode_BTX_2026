-- PinkCode · dados de exemplo (fictícios). A equipe de dados completa até 8 a 10 mulheres.
-- Para a demo, grave a história da Dona Cida com a voz de alguém da equipe (marcada como exemplo)
-- e coloque a URL do áudio em historia_audio_url.

insert into anfitrias (codigo, nome, bairro, saber, foto_desc_pt, historia_pt, resumo_pt, autorizou_publicacao) values
  ('012', 'Dona Cida', 'Curuzu', 'culinaria',
   'Ilustração de uma mulher negra de 52 anos, de turbante, mexendo uma panela de barro.',
   'Aprendi a cozinhar com minha avó, que vendia quitute na rua para criar os filhos. Moqueca, vatapá, caruru: cada prato tem uma reza e uma história. Nunca vendi, mas tudo que eu sei veio dela.',
   'Aprendeu a cozinhar com a avó, que criou os filhos vendendo quitute.', true),
  ('021', 'Mestra Dandara', 'Pelourinho', 'capoeira',
   'Ilustração de uma capoeirista de abadá branco tocando berimbau.',
   'Comecei na roda menina, quando quase não tinha mulher jogando. Hoje ensino as crianças da comunidade e conto para elas que a capoeira foi resistência antes de ser jogo.',
   'Capoeirista há 25 anos, ensina que a capoeira foi resistência antes de ser jogo.', true),
  ('030', 'Neide', 'Liberdade', 'trancas',
   'Ilustração de uma mulher trançando o cabelo de uma menina.',
   'Trança é mapa, é história, é cuidado. Minha mãe trançava as vizinhas na porta de casa e eu ficava olhando. Cada desenho tem um nome e um significado.',
   'Trançadeira desde criança, conta o significado de cada desenho.', true);

insert into experiencias (anfitria_id, onde, titulo_pt, titulo_en, titulo_es, descricao_pt,
  duracao_min, preco_pessoa, max_pessoas, local_desc)
select id, 'vai_ate_voce',
  'Cozinha de avó: moqueca e vatapá', 'Grandma''s kitchen: moqueca and vatapá', 'Cocina de abuela: moqueca y vatapá',
  'A Dona Cida vai até o seu Airbnb ou hotel, cozinha com você e conta a história de cada prato.',
  180, 120.00, 10, 'No seu Airbnb ou hotel'
from anfitrias where codigo = '012';

insert into experiencias (anfitria_id, onde, titulo_pt, titulo_en, titulo_es, descricao_pt,
  duracao_min, preco_pessoa, max_pessoas, local_desc)
select id, 'no_espaco_dela',
  'Roda de capoeira com mestra', 'Capoeira circle with a master', 'Rueda de capoeira con maestra',
  'Primeiros passos, música e a história da capoeira como resistência.',
  90, 60.00, 15, 'Pelourinho'
from anfitrias where codigo = '021';

insert into experiencias (anfitria_id, onde, titulo_pt, titulo_en, titulo_es, descricao_pt,
  duracao_min, preco_pessoa, max_pessoas, local_desc)
select id, 'no_espaco_dela',
  'Tranças e suas histórias', 'Braids and their stories', 'Trenzas y sus historias',
  'Aprenda o nome e o significado de cada trança enquanto a Neide trança o seu cabelo.',
  120, 80.00, 3, 'Liberdade'
from anfitrias where codigo = '030';
