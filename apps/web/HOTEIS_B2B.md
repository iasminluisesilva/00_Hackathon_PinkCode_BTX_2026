# Hotéis, hostels e Airbnb (B2B) · PinkCode

Versão de 07/12, 8h · complementa o `TELAS.md` e o `RESERVA_E_INTERPRETES.md`

## O problema que o B2B resolve

A guardiã não tem como chegar até a turista, e a turista não sabe que ela existe. O hotel é onde a turista está:
**o hotel é o canal de distribuição** que leva a experiência até a hóspede, sem a plataforma gastar com anúncio.

## O que cada um ganha

| Parte | Ganha |
| --- | --- |
| Hóspede | Uma experiência autêntica que vai até o hotel, no idioma dela |
| Hotel, hostel ou anfitrião de Airbnb | Diferencial para o hóspede sem custo de operação + **relatório de impacto** ("seus hóspedes geraram R$ X para mulheres negras de Salvador") para ESG e marketing |
| Guardiã | Mais pedidos, principalmente na porta "Vai até você" |
| Plataforma | Hóspedes sem custo de aquisição + assinatura do hotel (depois do piloto) |

## Como funciona no app

1. O hotel se cadastra e recebe um **código** (ex.: `pelourinho-hostel`).
2. A plataforma gera um **QR code** com o link `/?hotel=pelourinho-hostel` para a recepção, o quarto ou o guia do Airbnb.
   Material em PT, EN e ES: "Viva a cultura afro-baiana com quem a guarda. A experiência vem até você."
3. Quando a hóspede abre pelo QR:
   - Faixa no topo: **"Experiências para hóspedes do Pelourinho Hostel"**
   - O filtro já vem em **"Vai até você"** (e mostra também as experiências perto do hotel)
   - Na reserva (R1), o local já vem preenchido com o endereço do hotel
4. O pedido guarda o `hotel_id`: assim o hotel vê as reservas e o impacto dos hóspedes dele.
5. A recepção também pode **reservar pela hóspede** no painel do hotel (para quem não usa o celular para isso).

## Telas

### H0 · Página para hotéis (P1)
Link no rodapé: **"Tem um hotel, hostel ou Airbnb?"**
- O que o hotel ganha (3 pontos) · Como funciona (QR → hóspede reserva → experiência vai até o hotel)
- Formulário curto: nome, tipo (hotel · hostel · Airbnb · pousada), bairro, contato → "Quero ser parceiro"

### H1 · Faixa do hotel na vitrine (P0)
- Lê `?hotel=` da URL, busca o nome do hotel e mostra a faixa
- Filtro inicial "Vai até você" e local da reserva preenchido

### H2 · Painel do hotel (P1)
- Número de reservas dos hóspedes no mês
- **Impacto gerado pelos hóspedes:** renda para as guardiãs e intérpretes, mulheres atendidas
- Botões: **Baixar QR code** · **Baixar material da recepção (PT/EN/ES)** · **Reservar para um hóspede**
- Relatório de impacto para ESG (PDF, P2)

### H3 · Material da recepção (P0 para o pitch)
- Cartão de mesa com QR code nos 3 idiomas. Pode ser impresso e levado para a apresentação.

## Modelo de receita B2B

- **Piloto (Copa 2027):** gratuito para hotéis parceiros, para crescer rápido.
- **Depois:** assinatura mensal do hotel pelo painel, pelo material e pelo relatório de impacto.
- A comissão continua sendo cobrada da hóspede na reserva; para a guardiã, continua gratuito.
- Valores: definidos no piloto.
- Parceiros para chegar aos hotéis: associação de hotéis da Bahia, Sebrae, secretarias de turismo e o comitê da Copa.

## Banco

```sql
create table if not exists hoteis (
  id         uuid primary key default gen_random_uuid(),
  codigo     text unique not null,             -- vai no link do QR: /?hotel=pelourinho-hostel
  nome       text not null,
  tipo       text not null,                    -- hotel | hostel | airbnb | pousada
  bairro     text,
  endereco   text,
  lat        double precision,
  lng        double precision,
  ativo      boolean default true,
  exemplo    boolean default true,
  criado_em  timestamptz default now()
);

alter table pedidos add column if not exists hotel_id uuid references hoteis(id);

alter table hoteis enable row level security;
create policy "leitura publica" on hoteis for select using (ativo);

create or replace view impacto_hotel as
select h.id as hotel_id, h.nome,
       count(p.id) filter (where p.status = 'realizado') as experiencias_realizadas,
       coalesce(sum(p.valor_experiencia + p.valor_interprete) filter (where p.status = 'realizado'), 0) as renda_para_mulheres
from hoteis h left join pedidos p on p.hotel_id = h.id
group by h.id, h.nome;

insert into hoteis (codigo, nome, tipo, bairro) values
  ('pelourinho-hostel', 'Pelourinho Hostel (exemplo)', 'hostel', 'Pelourinho'),
  ('casa-rio-vermelho', 'Casa no Rio Vermelho (Airbnb de exemplo)', 'airbnb', 'Rio Vermelho')
on conflict (codigo) do nothing;
```

Use nomes de hotéis **fictícios** e marcados como exemplo: nunca o nome ou a marca de um hotel real sem parceria.

## O que entra na demo (congelar às 10h)

| Prioridade | O quê |
| --- | --- |
| **P0** | H1: link `/?hotel=pelourinho-hostel` com a faixa, filtro "Vai até você" e local preenchido |
| **P0** | H3: QR code apontando para esse link, num slide ou impresso |
| **P1** | H2 painel do hotel com reservas e impacto |
| **Pitch** | H0 e o relatório ESG como próximo passo |

Na demo: a jurada escaneia o QR do "hostel" → vê a faixa → reserva a oficina que vai até ela.

## Para o pitch

> "Como a turista encontra a Tia Mariazinha? Pelo hotel. Cada hotel, hostel ou Airbnb parceiro recebe um QR code: a hóspede escaneia,
> reserva e a experiência vai até ela. O hotel ganha um diferencial e um relatório de impacto, a guardiã ganha clientes e a gente
> não gasta com anúncio."
