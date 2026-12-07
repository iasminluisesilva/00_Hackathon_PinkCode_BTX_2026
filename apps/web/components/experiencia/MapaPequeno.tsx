"use client";

import "leaflet/dist/leaflet.css";
import "./mapa-pequeno.css";
import { divIcon } from "leaflet";
import { AttributionControl, MapContainer, Marker, TileLayer } from "react-leaflet";

// Pin em SVG, nas cores do projeto (o ícone padrão do Leaflet depende de imagens que o bundler não acha)
const PIN = divIcon({
  className: "mapa-pequeno-pin",
  html:
    '<svg aria-hidden="true" width="40" height="50" viewBox="0 0 40 50">' +
    '<path d="M20 49C20 49 2 30.5 2 19a18 18 0 0 1 36 0c0 11.5-18 30-18 30z" fill="#a12104" stroke="#fffcf7" stroke-width="3"/>' +
    '<circle cx="20" cy="19" r="7" fill="#fffcf7"/></svg>',
  iconSize: [40, 50],
  iconAnchor: [20, 48],
});

// T4 · Onde: mapa pequeno com o bairro dela. Só no navegador (o Leaflet lê window ao carregar),
// por isso a PaginaDela importa com next/dynamic e ssr: false.
// Parado de propósito: sem arrastar, sem zoom (nem roda, nem toque, nem teclado). É só para situar;
// o texto ao lado diz o bairro e que o endereço exato vem pela conversa.
export default function MapaPequeno({ centro }: { centro: [number, number] }) {
  return (
    <MapContainer
      center={centro}
      zoom={15}
      className="mapa-pequeno"
      dragging={false}
      scrollWheelZoom={false}
      doubleClickZoom={false}
      touchZoom={false}
      boxZoom={false}
      keyboard={false}
      zoomControl={false}
      attributionControl={false}
    >
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>'
        maxZoom={19}
      />
      <AttributionControl position="bottomright" prefix={false} />
      <Marker position={centro} icon={PIN} interactive={false} keyboard={false} />
    </MapContainer>
  );
}
