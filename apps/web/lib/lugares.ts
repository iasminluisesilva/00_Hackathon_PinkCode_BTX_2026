import type { ItemVitrine } from "./tipos";

// Centro aproximado de bairros de Salvador. Serve de reserva para o pin do mapa (T3) e o mapa
// pequeno da T4 quando a experiência é "no espaço dela" e ainda não tem lat/lng no banco.
// É aproximado de propósito: o endereço exato ela combina na conversa.
const BAIRROS: Record<string, [number, number]> = {
  pelourinho: [-12.9714, -38.5101],
  "santo antonio": [-12.966, -38.509],
  "centro historico": [-12.9725, -38.5105],
  liberdade: [-12.9455, -38.4985],
  curuzu: [-12.9419, -38.493],
  lapinha: [-12.956, -38.504],
  "sao caetano": [-12.945, -38.474],
  ribeira: [-12.917, -38.501],
  itapagipe: [-12.923, -38.501],
  plataforma: [-12.897, -38.488],
  periperi: [-12.865, -38.475],
  paripe: [-12.82, -38.48],
  "rio vermelho": [-13.011, -38.49],
  "engenho velho da federacao": [-12.999, -38.497],
  federacao: [-13.003, -38.507],
  garcia: [-12.993, -38.514],
  barra: [-13.01, -38.532],
  brotas: [-12.988, -38.495],
  candeal: [-12.993, -38.48],
  "nordeste de amaralina": [-13.005, -38.472],
  itapua: [-12.948, -38.358],
  cajazeiras: [-12.89, -38.41],
  "sete portas": [-12.962, -38.495],
  "bairro da paz": [-12.935, -38.383],
};

export const CENTRO_SALVADOR: [number, number] = [-12.9714, -38.5014];

const chave = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/,.*$/, "")
    .trim();

// Onde pôr o pin: lat/lng do banco, senão o centro do bairro. Só para "no espaço dela".
export function coordenadas(item: ItemVitrine): [number, number] | null {
  if (item.onde !== "no_espaco_dela") return null;
  if (item.lat != null && item.lng != null) return [item.lat, item.lng];
  for (const nome of [item.local_desc, item.bairro]) {
    if (nome && BAIRROS[chave(nome)]) return BAIRROS[chave(nome)];
  }
  return null;
}
