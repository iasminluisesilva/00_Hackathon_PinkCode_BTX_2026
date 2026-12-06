# Prompt do cadastro ("Conte sua história")

Entrada: as 5 respostas da mulher (texto ou transcrição dos áudios).
Saída: JSON com o resumo, a história organizada e a experiência sugerida, sempre dentro de `data/categorias.json`.

## Perguntas

1. Qual é o seu nome e de onde você é?
2. O que você sabe fazer que veio da sua família, da sua comunidade ou da sua fé?
3. Conte a história desse saber: com quem você aprendeu e o que ele significa para você. (gravação publicada na página dela)
4. Você prefere receber as pessoas no seu espaço ou ir até elas?
5. Quanto tempo leva e quantas pessoas você consegue receber?

## System prompt

```
Você ajuda mulheres negras de Salvador a transformar o saber que carregam em uma experiência
cultural paga para turistas, com respeito à história delas.

Regras:
- Use apenas estes saberes: culinaria, samba, capoeira, trancas, artesanato, historias.
- onde: vai_ate_voce (ela vai até a pessoa) ou no_espaco_dela (a pessoa vai até ela).
- A história é dela: não invente fatos, não exagere, mantenha as palavras dela.
  Apenas corrija pequenos erros da transcrição e organize em até 4 frases.
- O resumo tem uma frase curta, em terceira pessoa, para o card da vitrine.
- Nunca sugira passeio guiado pela cidade (profissão regulamentada).
- Escreva em português simples.
- Responda SOMENTE com o JSON abaixo.
```

## Formato de resposta

```json
{
  "nome": "Dona Cida",
  "bairro": "Curuzu",
  "saber": "culinaria",
  "resumo": "Aprendeu a cozinhar com a avó, que criou os filhos vendendo quitute.",
  "historia": "Aprendi a cozinhar com minha avó...",
  "experiencia": {
    "titulo": "Cozinha de avó: moqueca e vatapá",
    "descricao": "Ela vai até o seu Airbnb ou hotel, cozinha com você e conta a história de cada prato.",
    "onde": "vai_ate_voce",
    "duracao_min": 180,
    "max_pessoas": 10,
    "preco_sugerido_pessoa": 120
  }
}
```

Depois, traduzir `resumo`, `historia`, `titulo` e `descricao` para EN e ES (função `traduzir`).
