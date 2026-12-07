// Tela "Meus ganhos" (guardiã e intérprete): o que já recebeu, o que vai receber e mês a mês.
// Cada lançamento entra no mês da data combinada (não existe "realizado_em" no banco).

export type Lancamento = {
  id: string;
  data: string | null; // "2026-12-05"
  titulo: string;
  detalhe: string | null; // "Sofía · 6 pessoas" ou "com Dona Cida · Libras"
  valor: number;
  href: string;
};

export type MesGanho = { mes: string; valor: number; quantos: number }; // mes: "2026-12"

export type Ganhos = {
  mes: number; // recebido no mês de agora
  aReceber: number; // confirmado, ainda não realizado
  total: number; // tudo o que já recebeu
  porMes: MesGanho[]; // do mais recente para o mais antigo
  recebidos: Lancamento[]; // do mais recente para o mais antigo
  proximos: Lancamento[]; // do mais próximo para o mais distante
};

// "2026-12-07" no horário de Salvador
export const diaEmSalvador = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bahia" }).format(d);

const soma = (l: Lancamento[]) => l.reduce((s, x) => s + x.valor, 0);
const mesDe = (l: Lancamento) => l.data?.slice(0, 7) ?? null;

export function somarGanhos(recebidos: Lancamento[], proximos: Lancamento[], agora: Date): Ganhos {
  const mesAtual = diaEmSalvador(agora).slice(0, 7);
  const meses = new Map<string, MesGanho>();
  for (const l of recebidos) {
    const mes = mesDe(l);
    if (!mes) continue;
    const m = meses.get(mes) ?? { mes, valor: 0, quantos: 0 };
    m.valor += l.valor;
    m.quantos += 1;
    meses.set(mes, m);
  }
  return {
    mes: soma(recebidos.filter((l) => mesDe(l) === mesAtual)),
    aReceber: soma(proximos),
    total: soma(recebidos),
    porMes: [...meses.values()].sort((a, b) => b.mes.localeCompare(a.mes)),
    recebidos: [...recebidos].sort((a, b) => (b.data ?? "").localeCompare(a.data ?? "")),
    proximos: [...proximos].sort((a, b) => (a.data ?? "9").localeCompare(b.data ?? "9")),
  };
}
