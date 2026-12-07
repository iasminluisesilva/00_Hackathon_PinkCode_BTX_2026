"use client";

import { CalendarCheck, Heart, MessagesSquare } from "lucide-react";
import { BarraInferior } from "./BarraInferior";
import { usePreferencias } from "./Preferencias";

// Barra inferior da turista: Contratar · Salvas · Conversas (em inglês, Book; em espanhol, Reservar)
export function NavTurista() {
  const { t } = usePreferencias();
  return (
    <BarraInferior
      rotulo={t.navegacao}
      itens={[
        { href: "/", rotulo: t.explorar, icone: CalendarCheck },
        { href: "/salvas", rotulo: t.salvas, icone: Heart },
        { href: "/conversas", rotulo: t.conversas, icone: MessagesSquare },
      ]}
    />
  );
}
