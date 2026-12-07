"use client";

import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

// 🔊 Ouvir: lê a página em voz alta no idioma escolhido (para quem não enxerga ou prefere ouvir)
export function BotaoOuvir({ texto, locale, rotulo, rotuloParar }: { texto: string; locale: string; rotulo: string; rotuloParar: string }) {
  const [lendo, setLendo] = useState(false);
  const [suportado, setSuportado] = useState(true);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- só existe no navegador
    setSuportado("speechSynthesis" in window);
    return () => window.speechSynthesis?.cancel();
  }, []);

  // Trocou o idioma no meio da leitura: para
  useEffect(() => {
    window.speechSynthesis?.cancel();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza com a API do navegador
    setLendo(false);
  }, [locale, texto]);

  if (!suportado) return null;

  function alternar() {
    const s = window.speechSynthesis;
    if (lendo) {
      s.cancel();
      setLendo(false);
      return;
    }
    const fala = new SpeechSynthesisUtterance(texto);
    fala.lang = locale;
    const voz = s.getVoices().find((v) => v.lang.toLowerCase().startsWith(locale.toLowerCase().slice(0, 2)));
    if (voz) fala.voice = voz;
    fala.rate = 0.95;
    fala.onend = () => setLendo(false);
    fala.onerror = () => setLendo(false);
    s.cancel();
    s.speak(fala);
    setLendo(true);
  }

  return (
    <button
      type="button"
      onClick={alternar}
      aria-pressed={lendo}
      className={`botao min-h-11 px-4 text-base ${lendo ? "bg-tinta text-areia" : "botao-claro"}`}
    >
      {lendo ? <VolumeX className="size-5" aria-hidden /> : <Volume2 className="size-5" aria-hidden />}
      {lendo ? rotuloParar : rotulo}
    </button>
  );
}
