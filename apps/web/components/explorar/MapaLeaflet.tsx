"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useState } from "react";
import { divIcon, latLngBounds, type LeafletKeyboardEvent, type LeafletMouseEvent } from "leaflet";
import {
  AttributionControl,
  MapContainer,
  Marker,
  TileLayer,
  ZoomControl,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { CENTRO_SALVADOR } from "@/lib/lugares";
import type { Saber } from "@/lib/tipos";
import estilos from "./Mapa.module.css";

// T3 · Mapa com Leaflet. Só roda no navegador (carregado com next/dynamic e ssr: false, em Mapa.tsx).

export type Pin = { id: string; pos: [number, number]; saber: Saber; rotulo: string };

// Mesmas cores de fundo das ilustrações de cada saber (Retrato.tsx): o pin combina com o card
const COR_PIN: Record<Saber, string> = {
  culinaria: "#de8f05",
  samba: "#a12104",
  capoeira: "#094c21",
  trancas: "#0d1b22",
  artesanato: "#f8d9cc",
  historias: "#fbe3b0",
};

// Os mesmos desenhos de ICONE_SABER (lucide), escritos à mão para caber no HTML do L.divIcon
const ICONE_SVG: Record<Saber, string> = {
  culinaria:
    '<path d="M10 11v5"/><path d="M14 11v5"/><path d="M6 12.65c0-.457-.316-.844-.727-1.041A4 4 0 0 1 7.52 4.034a1.53 1.53 0 0 0 1.367-.547 4 4 0 0 1 6.225 0 1.53 1.53 0 0 0 1.367.547 4 4 0 0 1 2.248 7.575c-.411.197-.727.584-.727 1.04V19a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/><path d="M6 16h12"/>',
  samba:
    '<path d="M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19"/><circle cx="18" cy="16" r="3"/><circle cx="6" cy="19" r="3"/>',
  capoeira:
    '<path d="m2 2 8 8"/><path d="m22 2-8 8"/><ellipse cx="12" cy="9" rx="10" ry="5"/><path d="M7 13.4v7.9"/><path d="M12 14v8"/><path d="M17 13.4v7.9"/><path d="M2 9v8a10 5 0 0 0 20 0V9"/>',
  trancas:
    '<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/><path d="M20 2v4"/><path d="M22 4h-4"/><circle cx="4" cy="20" r="2"/>',
  artesanato:
    '<path d="M10.5 3 8 9l4 13 4-13-2.5-6"/><path d="M17 3a2 2 0 0 1 1.6.8l3 4a2 2 0 0 1 .013 2.382l-7.99 10.986a2 2 0 0 1-3.247 0l-7.99-10.986A2 2 0 0 1 2.4 7.8l2.998-3.997A2 2 0 0 1 7 3z"/><path d="M2 9h20"/>',
  historias:
    '<path d="M12 5v16"/><path d="M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z"/>',
};

const ESCAPE: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escapar = (s: string) => s.replace(/[&<>"']/g, (c) => ESCAPE[c]);

// Gota na cor do saber, contorno tinta (aparece sobre qualquer rua) e o ícone num círculo creme.
// O texto "Título · Saber" vai escondido dentro do pin: é o nome do botão para leitor de tela.
function criarIcone(pin: Pin, ativo: boolean) {
  return divIcon({
    className: ativo ? `${estilos.pin} ${estilos.pinAtivo}` : estilos.pin,
    iconSize: [44, 57],
    iconAnchor: [22, 56],
    html:
      `<svg viewBox="0 0 44 57" width="44" height="57" aria-hidden="true" focusable="false">` +
      `<path d="M22 1.5C10.7 1.5 1.5 10.4 1.5 21.6c0 14.2 17.3 31.7 19.3 33.7a1.7 1.7 0 0 0 2.4 0c2-2 19.3-19.5 19.3-33.7C42.5 10.4 33.3 1.5 22 1.5z" fill="${COR_PIN[pin.saber]}" stroke="#0d1b22" stroke-width="2.5"/>` +
      `<circle cx="22" cy="21.5" r="13.5" fill="#fffcf7"/>` +
      `<svg x="12" y="11.5" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0d1b22" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">${ICONE_SVG[pin.saber]}</svg>` +
      `</svg><span class="sr-only">${escapar(pin.rotulo)}</span>`,
  });
}

const reduzMovimento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Nome do mapa para quem navega pelo teclado (o Leaflet já deixa o contêiner focável)
function Rotular({ rotulo }: { rotulo: string }) {
  const mapa = useMap();
  useEffect(() => {
    const el = mapa.getContainer();
    el.setAttribute("role", "region");
    el.setAttribute("aria-label", rotulo);
  }, [mapa, rotulo]);
  return null;
}

// Enquadra os pins (ou volta ao centro de Salvador quando não tem nenhum)
function Enquadrar({ pontos }: { pontos: [number, number][] }) {
  const mapa = useMap();
  useEffect(() => {
    if (pontos.length === 0) mapa.setView(CENTRO_SALVADOR, 13, { animate: false });
    else mapa.fitBounds(latLngBounds(pontos), { padding: [56, 56], maxZoom: 15, animate: false });
  }, [mapa, pontos]);
  return null;
}

// O pin escolhido não pode ficar escondido atrás do card resumido (que ocupa o pé do mapa)
function Seguir({ pos, animar }: { pos: [number, number]; animar: boolean }) {
  const mapa = useMap();
  useEffect(() => {
    mapa.panInside(pos, { paddingTopLeft: [24, 64], paddingBottomRight: [24, 240], animate: animar });
  }, [mapa, pos, animar]);
  return null;
}

// Toque no mapa (fora dos pins) fecha o card
function CliqueNoMapa({ aoClicar }: { aoClicar: () => void }) {
  useMapEvents({ click: aoClicar });
  return null;
}

export default function MapaLeaflet({
  pins,
  pontos,
  selecionado,
  aoEscolher,
  aoClicarNoMapa,
  rotulo,
  aproximar,
  afastar,
}: {
  pins: Pin[];
  pontos: [number, number][];
  selecionado: string | null;
  aoEscolher: (id: string, el: HTMLElement | null) => void;
  aoClicarNoMapa: () => void;
  rotulo: string;
  aproximar: string;
  afastar: string;
}) {
  const [reduzir] = useState(reduzMovimento);
  const icones = useMemo(
    () => new Map(pins.map((p) => [p.id, criarIcone(p, p.id === selecionado)])),
    [pins, selecionado],
  );
  const atual = pins.find((p) => p.id === selecionado);

  return (
    <MapContainer
      center={CENTRO_SALVADOR}
      zoom={13}
      className={`h-full w-full ${estilos.mapa}`}
      zoomControl={false}
      attributionControl={false}
      // A página rola por cima do mapa; para aproximar, botões, duplo toque, pinça ou + e − no teclado
      scrollWheelZoom={false}
      zoomAnimation={!reduzir}
      fadeAnimation={!reduzir}
      markerZoomAnimation={!reduzir}
      inertia={!reduzir}
    >
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        maxZoom={19}
      />
      <ZoomControl position="topleft" zoomInTitle={aproximar} zoomOutTitle={afastar} />
      {/* No alto: o card resumido ocupa o pé do mapa e não pode cobrir a atribuição */}
      <AttributionControl position="topright" prefix={false} />
      <Rotular rotulo={rotulo} />
      <Enquadrar pontos={pontos} />
      <CliqueNoMapa aoClicar={aoClicarNoMapa} />
      {atual && <Seguir pos={atual.pos} animar={!reduzir} />}

      {pins.map((p) => (
        <Marker
          key={p.id}
          position={p.pos}
          icon={icones.get(p.id) ?? criarIcone(p, false)}
          title={p.rotulo}
          keyboard
          riseOnHover
          zIndexOffset={p.id === selecionado ? 1000 : 0}
          eventHandlers={{
            click: (e: LeafletMouseEvent) => aoEscolher(p.id, e.target.getElement() ?? null),
            // O Leaflet deixa o pin focável (role="button"), mas não abre com Enter nem Espaço
            keydown: (e: LeafletKeyboardEvent) => {
              const tecla = e.originalEvent.key;
              if (tecla !== "Enter" && tecla !== " ") return;
              e.originalEvent.preventDefault();
              aoEscolher(p.id, e.target.getElement() ?? null);
            },
          }}
        />
      ))}
    </MapContainer>
  );
}
