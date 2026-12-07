-- Conectaê · traduções EN/ES das 3 mulheres de exemplo do seed.sql
-- Sem isto, a página dela em inglês ou espanhol mostra a história em português.
-- Rodar uma vez no Supabase: SQL Editor → colar → Run. Pode rodar de novo sem problema.

update anfitrias set
  resumo_en   = 'Learned to cook from her grandmother, who raised her children selling street food.',
  resumo_es   = 'Aprendió a cocinar con su abuela, que crió a sus hijos vendiendo comida en la calle.',
  historia_en = 'I learned to cook from my grandmother, who sold street snacks to raise her children. Moqueca, vatapá, caruru: every dish has a prayer and a story. I never sold food, but everything I know came from her.',
  historia_es = 'Aprendí a cocinar con mi abuela, que vendía bocadillos en la calle para criar a sus hijos. Moqueca, vatapá, caruru: cada plato tiene un rezo y una historia. Nunca vendí, pero todo lo que sé vino de ella.',
  foto_desc_en = 'Illustration of a 52-year-old Black woman in a head wrap, stirring a clay pot.',
  foto_desc_es = 'Ilustración de una mujer negra de 52 años, con turbante, revolviendo una olla de barro.'
where codigo = '012';

update anfitrias set
  resumo_en   = 'A capoeirista for 25 years, she teaches that capoeira was resistance before it was a game.',
  resumo_es   = 'Capoeirista desde hace 25 años, enseña que la capoeira fue resistencia antes de ser juego.',
  historia_en = 'I joined the roda as a girl, when almost no women played. Today I teach the children in my community and tell them that capoeira was resistance before it was a game.',
  historia_es = 'Entré en la rueda de niña, cuando casi no había mujeres jugando. Hoy enseño a los niños de la comunidad y les cuento que la capoeira fue resistencia antes de ser juego.',
  foto_desc_en = 'Illustration of a capoeirista in a white abadá playing the berimbau.',
  foto_desc_es = 'Ilustración de una capoeirista con abadá blanco tocando el berimbau.'
where codigo = '021';

update anfitrias set
  resumo_en   = 'A braider since childhood, she shares the meaning of every pattern.',
  resumo_es   = 'Trenzadora desde niña, cuenta el significado de cada diseño.',
  historia_en = 'A braid is a map, a story, an act of care. My mother braided the neighbors'' hair at our front door while I watched. Every pattern has a name and a meaning.',
  historia_es = 'La trenza es mapa, es historia, es cuidado. Mi madre trenzaba a las vecinas en la puerta de casa y yo la miraba. Cada diseño tiene un nombre y un significado.',
  foto_desc_en = 'Illustration of a woman braiding a girl''s hair.',
  foto_desc_es = 'Ilustración de una mujer trenzando el cabello de una niña.'
where codigo = '030';

update experiencias e set
  descricao_en = 'Dona Cida comes to your Airbnb or hotel, cooks with you and tells the story of each dish.',
  descricao_es = 'Dona Cida va a tu Airbnb u hotel, cocina contigo y cuenta la historia de cada plato.'
from anfitrias a where a.id = e.anfitria_id and a.codigo = '012';

update experiencias e set
  descricao_en = 'First moves, music and the history of capoeira as resistance.',
  descricao_es = 'Primeros pasos, música y la historia de la capoeira como resistencia.'
from anfitrias a where a.id = e.anfitria_id and a.codigo = '021';

update experiencias e set
  descricao_en = 'Learn the name and meaning of each braid while Neide braids your hair.',
  descricao_es = 'Aprende el nombre y el significado de cada trenza mientras Neide te trenza el cabello.'
from anfitrias a where a.id = e.anfitria_id and a.codigo = '030';
