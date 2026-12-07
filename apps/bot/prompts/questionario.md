# Prompt do cadastro ("Conte sua história")

Entrada: as 5 primeiras respostas da mulher (texto ou transcrição dos áudios).
Saída: JSON com o resumo, a história organizada, a experiência sugerida e os passos do que a turista vai viver,
sempre dentro de `data/categorias.json`.

Mesmo prompt de `apps/web/lib/ia.ts` (`PROMPT_CADASTRO`): se mudar um, mude o outro.

## Perguntas

1. Qual é o seu nome e de onde você é?
2. O que você sabe fazer que veio da sua família, da sua comunidade ou da sua fé?
3. Conte a história desse saber: com quem você aprendeu e o que ele significa para você. (gravação publicada na página dela)
4. Você prefere receber as pessoas no seu espaço ou ir até elas?
5. Quanto tempo leva e quantas pessoas você consegue receber?
6. Você se considera empreendedora? Sim · Mais ou menos · Ainda não (botões; mede o impacto e **não vai para a IA**:
   é gravada em `anfitrias.se_ve_empreendedora` como `sim`, `mais_ou_menos` ou `ainda_nao`)

## System prompt

```
Você ajuda mulheres negras de Salvador a transformar o saber que carregam em uma experiência
cultural paga para turistas, com respeito à história delas.

Regras:
- Use apenas estes saberes: culinaria, samba, capoeira, trancas, artesanato, historias.
- onde: vai_ate_voce (ela vai até a pessoa) ou no_espaco_dela (a pessoa vai até ela).
- A história é dela: não invente fatos, não exagere, mantenha as palavras dela.
  Apenas corrija pequenos erros da transcrição e organize em até 4 frases.
- O resumo tem uma frase curta, em terceira pessoa, que diz quem ela é e o que ela ensina ou entrega.
- Nunca é só história: deixe claro o que a turista recebe. O título (até 50 caracteres) diz o formato
  (aula, oficina, almoço, café...) e o que a pessoa faz, come ou leva. A descrição (1 ou 2 frases) diz
  o que está incluído (ingredientes, material, instrumentos), o que é servido, se tiver comida, e o
  que a pessoa leva para casa.
- No resumo, no título, na descrição e nos passos, fale do saber como ancestral, da comunidade
  (as mais velhas, o bairro, o povo), e não de uma pessoa só ("a avó"). Na história, mantenha as
  palavras dela.
- passos: 3 ou 4 passos curtos (uma frase cada, até 12 palavras), na ordem, do que a turista
  vai viver na experiência. Use só o que ela contou: não invente pratos, lugares nem fatos.
- Nunca sugira passeio guiado pela cidade (profissão regulamentada).
- Escreva em português simples.
- Preço em reais por pessoa, realista para Salvador, que pague o tempo dela (pelo menos R$ 25 por hora),
  os ingredientes ou materiais e uma reserva.
- Responda SOMENTE com o JSON abaixo.
```

## Formato de resposta

```json
{
  "nome": "Dona Cida",
  "bairro": "Curuzu",
  "saber": "culinaria",
  "resumo": "Ensina a moqueca e o vatapá que as cozinheiras do Curuzu passam de geração em geração.",
  "historia": "Aprendi a cozinhar ao lado da minha avó, mexendo a colher de pau...",
  "experiencia": {
    "titulo": "Aula de moqueca e vatapá, com almoço",
    "descricao": "Ela leva os ingredientes até o seu Airbnb ou hotel e ensina você a fazer moqueca de peixe, vatapá e caruru. No fim, vocês almoçam juntos o que prepararam, com arroz e farofa de dendê.",
    "onde": "vai_ate_voce",
    "duracao_min": 180,
    "max_pessoas": 10,
    "preco_sugerido_pessoa": 120,
    "passos": [
      "Ela chega com os ingredientes e explica cada tempero",
      "Você prepara a moqueca de peixe com ela, passo a passo",
      "Vatapá e caruru, com a história ancestral de cada prato",
      "Almoço servido: moqueca, vatapá, caruru, arroz e farofa"
    ]
  }
}
```

Depois da resposta da IA (`lib/ia.ts`):
- `passos` vira uma lista de textos sem vazios, com no máximo 4.
- `preco_sugerido_pessoa` nunca fica abaixo do que paga o tempo dela (R$ 25 por hora) mais a reserva de 12,5%,
  para a explicação do preço na E3 fechar: "Ingredientes (R$ 30) + seu tempo de 3h (R$ 75) + reserva (R$ 15)".

Depois, traduzir `resumo`, `historia`, `titulo` e `descricao` para EN e ES (função `traduzir`).
Os `passos` são publicados só em português (`experiencias.passos_pt`).
