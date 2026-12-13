-- Conectaê · áudio da história de 8 mulheres de exemplo (07/12)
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
  -- Mestra Dandara
  ('021',
   'A capoeira nasceu da resistência de africanos escravizados, que disfarçavam luta em dança e música. Hoje a roda de capoeira é patrimônio cultural do Brasil. Entre na roda, escute o berimbau e sinta que cada movimento tem uma história.',
   'Capoeira was born from the resistance of enslaved Africans, who disguised fighting as dance and music. Today the capoeira roda is part of Brazil''s cultural heritage. Step into the roda, listen to the berimbau and feel that every movement has a story.',
   'La capoeira nació de la resistencia de africanos esclavizados, que disfrazaban la lucha de danza y música. Hoy la roda de capoeira es patrimonio cultural de Brasil. Entra en la roda, escucha el berimbau y siente que cada movimiento tiene una historia.',
   'https://lgxgxkmbruyylmtyslyk.supabase.co/storage/v1/object/public/historias/exemplo/mestra-dandara.mp3'),
  -- Neide
  ('030',
   'Na África, o penteado dizia de onde você vinha, sua idade e sua família. Aqui, as tranças seguiram contando quem somos e viraram um jeito de resistir e de se orgulhar. Enquanto eu trançar, vou contar de quem aprendi cada desenho.',
   'In Africa, a hairstyle told where you came from, your age and your family. Here, braids kept telling who we are and became a way to resist and to be proud. While I braid, I''ll tell you who I learned each pattern from.',
   'En África, el peinado decía de dónde venías, tu edad y tu familia. Aquí, las trenzas siguieron contando quiénes somos y se volvieron una forma de resistir y de sentir orgullo. Mientras trenzo, te voy contando de quién aprendí cada diseño.',
   'https://lgxgxkmbruyylmtyslyk.supabase.co/storage/v1/object/public/historias/exemplo/neide.mp3'),
  -- Dona Nalva
  ('048',
   'O samba de roda nasceu no Recôncavo, com o povo negro cantando, batendo palma e dançando junto. É patrimônio do Brasil e reconhecido pela Unesco. Eu levo a roda até você, porque o samba só existe quando todo mundo entra.',
   'Samba de roda was born in the Recôncavo, with Black people singing, clapping and dancing together. It is part of Brazil''s heritage and recognized by UNESCO. I bring the roda to you, because samba only exists when everyone joins in.',
   'El samba de roda nació en el Recôncavo, con el pueblo negro cantando, aplaudiendo y bailando juntos. Es patrimonio de Brasil y está reconocido por la Unesco. Yo llevo la roda hasta ti, porque el samba solo existe cuando todos entran.',
   'https://lgxgxkmbruyylmtyslyk.supabase.co/storage/v1/object/public/historias/exemplo/dona-nalva.mp3'),
  -- Dona Lia
  ('066',
   'As sementes que eu uso vêm da nossa terra e a gente aprendeu a enfiá-las em fio com paciência. Aqui, o que parecia sobra da mata vira adorno e renda. Cada colar que você monta leva um pedaço da Bahia.',
   'The seeds I use come from our land, and we learned to string them on thread with patience. Here, what looked like leftovers from the forest becomes adornment and income. Every necklace you make carries a piece of Bahia.',
   'Las semillas que uso vienen de nuestra tierra, y aprendimos a ensartarlas en hilo con paciencia. Aquí, lo que parecía sobra del monte se vuelve adorno e ingreso. Cada collar que armas lleva un pedazo de Bahía.',
   'https://lgxgxkmbruyylmtyslyk.supabase.co/storage/v1/object/public/historias/exemplo/dona-lia.mp3'),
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
  -- Dona Nice
  ('093',
   'Em Salvador, as mulheres negras vendiam doces no tabuleiro desde os tempos da escravidão. Muitas juntaram moeda por moeda para comprar a própria liberdade. Quando você faz cocada comigo, aprende uma receita e também a força dessas mulheres.',
   'In Salvador, Black women sold sweets from their trays as far back as the days of slavery. Many saved coin by coin to buy their own freedom. When you make cocada with me, you learn a recipe and also the strength of these women.',
   'En Salvador, las mujeres negras vendían dulces en sus bandejas desde los tiempos de la esclavitud. Muchas juntaron moneda a moneda para comprar su propia libertad. Cuando haces cocada conmigo, aprendes una receta y también la fuerza de esas mujeres.',
   'https://lgxgxkmbruyylmtyslyk.supabase.co/storage/v1/object/public/historias/exemplo/dona-nice.mp3')
) as v(codigo, historia_pt, historia_en, historia_es, audio)
where a.codigo = v.codigo;
