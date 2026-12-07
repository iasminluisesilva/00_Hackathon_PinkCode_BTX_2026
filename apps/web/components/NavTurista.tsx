"use client";

import { Compass, Heart, MessagesSquare } from "lucide-react";
import { BarraInferior } from "./BarraInferior";
import { usePreferencias } from "./Preferencias";

// Barra inferior da turista: Explorar · Salvas · Conversas
export function NavTurista() {
  const { t } = usePreferencias();
  return (
    <BarraInferior
      rotulo={t.navegacao}
      itens={[
        { href: "/", rotulo: t.explorar, icone: Compass },
        { href: "/salvas", rotulo: t.salvas, icone: Heart },
        { href: "/conversas", rotulo: t.conversas, icone: MessagesSquare },
      ]}
    />
  );
}
