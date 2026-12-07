import { Info } from "lucide-react";

// Faixas de aviso das telas da guardiã (fundo tonal, sem contorno)
export function Nota({ children, tom = "neutro" }: { children: React.ReactNode; tom?: "neutro" | "ambar" }) {
  return (
    <p
      className={`flex items-start gap-3 rounded-2xl px-4 py-3 text-tinta ${
        tom === "ambar" ? "bg-ambar-claro" : "bg-tinta/[0.07]"
      }`}
    >
      <Info className="mt-1 size-5 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

// Supabase não configurado: as telas mostram a reserva da demo (lib/demo.ts), sem pedidos
export function AvisoDemo() {
  return (
    <Nota tom="ambar">
      Modo de demonstração sem banco de dados: os pedidos não aparecem e nada do que você mudar fica salvo.
    </Nota>
  );
}
