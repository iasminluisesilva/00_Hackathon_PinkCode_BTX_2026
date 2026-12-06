export const soDigitos = (t: string) => t.replace(/\D/g, "");

export function telefoneValido(t?: string | null): t is string {
  return !!t && /^[0-9]{10,15}$/.test(t);
}

// A Meta às vezes manda números do Brasil sem o 9º dígito (557199999999 em vez de 5571999999999).
// Devolve as duas formas para buscar no banco e para tentar o envio.
export function variantesTelefone(t: string): string[] {
  const d = soDigitos(t);
  const v = new Set([d]);
  if (d.startsWith("55")) {
    if (d.length === 13 && d[4] === "9") v.add(d.slice(0, 4) + d.slice(5));
    if (d.length === 12) v.add(d.slice(0, 4) + "9" + d.slice(4));
  }
  return [...v];
}
