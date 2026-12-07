"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type EstadoGravador = "parado" | "pedindo" | "gravando" | "erro";

// Formato que o navegador sabe gravar (Chrome/Firefox: webm; Safari: mp4)
function formato(): { mime: string; ext: string } {
  const opcoes = [
    { mime: "audio/webm;codecs=opus", ext: "webm" },
    { mime: "audio/webm", ext: "webm" },
    { mime: "audio/mp4", ext: "m4a" },
    { mime: "audio/ogg;codecs=opus", ext: "ogg" },
  ];
  return opcoes.find((o) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(o.mime)) ?? { mime: "", ext: "webm" };
}

export type Gravacao = { blob: Blob; ext: string; url: string };

// Grava do microfone com MediaRecorder. Ao parar, entrega o áudio para quem chamou.
export function useGravador(aoTerminar: (g: Gravacao) => void) {
  const [estado, setEstado] = useState<EstadoGravador>("parado");
  const [segundos, setSegundos] = useState(0);
  const [erro, setErro] = useState<string | null>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const callback = useRef(aoTerminar);

  useEffect(() => {
    callback.current = aoTerminar;
  }, [aoTerminar]);

  const limpar = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  }, []);

  useEffect(() => limpar, [limpar]);

  const gravar = useCallback(async () => {
    setErro(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setEstado("erro");
      setErro("Este navegador não grava áudio. Escreva a sua resposta.");
      return;
    }
    setEstado("pedindo");
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setEstado("erro");
      setErro("Não conseguimos usar o microfone. Libere o microfone no navegador ou escreva a sua resposta.");
      return;
    }
    const { mime, ext } = formato();
    const r = new MediaRecorder(stream.current, mime ? { mimeType: mime } : undefined);
    const partes: Blob[] = [];
    r.ondataavailable = (e) => e.data.size > 0 && partes.push(e.data);
    r.onstop = () => {
      limpar();
      const blob = new Blob(partes, { type: r.mimeType || mime || "audio/webm" });
      setEstado("parado");
      if (blob.size > 0) callback.current({ blob, ext, url: URL.createObjectURL(blob) });
    };
    rec.current = r;
    r.start();
    setSegundos(0);
    timer.current = setInterval(() => setSegundos((s) => s + 1), 1000);
    setEstado("gravando");
  }, [limpar]);

  const parar = useCallback(() => {
    if (rec.current?.state === "recording") rec.current.stop();
  }, []);

  return { estado, segundos, erro, gravar, parar };
}
