-- Conectaê · Parceiros que divulgam: hotel, hostel e anfitrião de Airbnb (docs/PARCEIROS.md)
-- Rodar DEPOIS de schema.sql. Não depende da migracao_interpretes.sql.
-- Pode rodar de novo sem apagar nada: só cria o que falta.
--
-- Regra do dinheiro: quem compra paga 15% de taxa; a guardiã recebe 100% do preço dela. Se a turista veio
-- pelo link ou QR de um parceiro (/?p=<slug>), 5% (sobre experiência + intérprete) saem da taxa para ele.
--
-- Enquanto este arquivo não roda, o site continua funcionando: quem chega pelo QR vê a faixa do parceiro
-- e, na reserva, a parte dele na taxa; só o pedido é gravado sem a indicação.
-- A lista de parceiros (fictícios, de exemplo) fica em apps/web/lib/parceiros.ts até virar a tabela `parceiros`.

alter table pedidos add column if not exists parceiro          text;           -- slug do link ?p= (lib/parceiros.ts)
alter table pedidos add column if not exists comissao_parceiro numeric(10,2);  -- 5% de experiência + intérprete; paga só se realizado
