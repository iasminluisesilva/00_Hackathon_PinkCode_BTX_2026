import { Info } from "lucide-react";

// Aviso único das telas com dados de exemplo: só "Dados de demonstração", sem explicação.
// O texto muda só no lado da turista (inglês e espanhol); o resto do site é em português.
export function AvisoDemo({ texto = "Dados de demonstração", className = "" }: { texto?: string; className?: string }) {
  return (
    <p
      className={`flex w-fit items-center gap-2 rounded-full bg-ambar-claro px-3.5 py-1.5 text-base font-bold text-tinta ${className}`}
    >
      <Info className="size-4 shrink-0" aria-hidden />
      {texto}
    </p>
  );
}
