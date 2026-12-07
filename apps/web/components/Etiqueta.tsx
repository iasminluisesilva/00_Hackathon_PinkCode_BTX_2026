import { Home, MapPin } from "lucide-react";
import type { Onde } from "@/lib/tipos";

const ESTILO = {
  saber: "bg-tinta text-areia",
  vai_ate_voce: "bg-mata-clara text-mata",
  no_espaco_dela: "bg-urucum-claro text-urucum",
  neutra: "bg-tinta/[0.07] text-tinta",
} as const;

export function Etiqueta({
  children,
  tipo = "neutra",
  className = "",
}: {
  children: React.ReactNode;
  tipo?: keyof typeof ESTILO;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-base font-bold leading-tight ${ESTILO[tipo]} ${className}`}
    >
      {children}
    </span>
  );
}

export function EtiquetaOnde({ onde, texto }: { onde: Onde; texto: string }) {
  const Icone = onde === "vai_ate_voce" ? MapPin : Home;
  return (
    <Etiqueta tipo={onde}>
      <Icone className="size-4" aria-hidden />
      {texto}
    </Etiqueta>
  );
}
