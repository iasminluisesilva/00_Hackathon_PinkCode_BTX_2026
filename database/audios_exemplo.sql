-- Conectaê · áudio da história de 4 mulheres de exemplo (07/12)
-- Voz gerada pela equipe (fish.audio), marcada como exemplo. Os arquivos estão no bucket
-- historias, pasta exemplo/ (subidos pela API em 07/12). A legenda (historia_*) é o texto que
-- o áudio fala: se trocar o áudio, troque o texto junto.
-- Rodar DEPOIS de ajuste_entregas.sql (ele reescreve as histórias). Pode rodar de novo.

update anfitrias a set
  historia_pt = v.historia_pt, historia_en = v.historia_en, historia_es = v.historia_es,
  historia_audio_url = v.audio
from (values
  -- Dona Cida
  ('012',
   'Aprendi a cozinhar ao lado da minha avó, mexendo a colher de pau. O dendê, o leite de coco e a pimenta chegaram da África com o nosso povo e viraram o sabor da Bahia. Cada panela carrega a memória de quem cozinhou antes de mim.',
   'I learned to cook beside my grandmother, stirring with a wooden spoon. Dendê oil, coconut milk and pepper came from Africa with our people and became the flavor of Bahia. Every pot carries the memory of those who cooked before me.',
   'Aprendí a cocinar al lado de mi abuela, revolviendo con la cuchara de palo. El dendê, la leche de coco y la pimienta llegaron de África con nuestro pueblo y se volvieron el sabor de Bahía. Cada olla lleva la memoria de quienes cocinaron antes que yo.',
   'https://lgxgxkmbruyylmtyslyk.supabase.co/storage/v1/object/public/historias/exemplo/dona-cida.mp3'),
  -- Dona Detinha
  ('075',
   'Aqui na porta de casa, o café sai fresquinho e a conversa também. Na minha família, a história sempre foi passada de boca em boca, na roda. Sente comigo, que eu conto como era o bairro e quem fez ele ser o que é.',
   'Here at my front door, the coffee comes out fresh and so does the conversation. In my family, history was always passed down by word of mouth, in the circle. Sit with me, and I''ll tell you what the neighborhood was like and who made it what it is.',
   'Aquí en la puerta de casa, el café sale fresquito y la conversación también. En mi familia, la historia siempre se pasó de boca en boca, en rueda. Siéntate conmigo, que te cuento cómo era el barrio y quién lo hizo ser lo que es.',
   'https://lgxgxkmbruyylmtyslyk.supabase.co/storage/v1/object/public/historias/exemplo/dona-detinha.mp3'),
  -- Dona Iraci
  ('084',
   'Minha avó dizia que quem conta um conto guarda um povo. Na minha comunidade, a palavra falada é herança, como o dinheiro e a terra. Venha ouvir as histórias que eu escutei criança, para levar para os seus filhos e netos.',
   'My grandmother used to say that whoever tells a tale keeps a people. In my community, the spoken word is an inheritance, like money and land. Come hear the stories I heard as a child, to take home to your children and grandchildren.',
   'Mi abuela decía que quien cuenta un cuento guarda un pueblo. En mi comunidad, la palabra hablada es herencia, como el dinero y la tierra. Ven a escuchar las historias que oí de niña, para llevarlas a tus hijos y nietos.',
   'https://lgxgxkmbruyylmtyslyk.supabase.co/storage/v1/object/public/historias/exemplo/dona-iraci.mp3'),
  -- Dona Lia
  ('066',
   'As sementes que eu uso vêm da nossa terra e a gente aprendeu a enfiá-las em fio com paciência. Aqui, o que parecia sobra da mata vira adorno e renda. Cada colar que você monta leva um pedaço da Bahia.',
   'The seeds I use come from our land, and we learned to string them on thread with patience. Here, what looked like leftovers from the forest becomes adornment and income. Every necklace you make carries a piece of Bahia.',
   'Las semillas que uso vienen de nuestra tierra, y aprendimos a ensartarlas en hilo con paciencia. Aquí, lo que parecía sobra del monte se vuelve adorno e ingreso. Cada collar que armas lleva un pedazo de Bahía.',
   'https://lgxgxkmbruyylmtyslyk.supabase.co/storage/v1/object/public/historias/exemplo/dona-lia.mp3')
) as v(codigo, historia_pt, historia_en, historia_es, audio)
where a.codigo = v.codigo;
