"use client";

import { useRef, useState } from "react";
import { Camera, ImagePlus, LoaderCircle, X } from "lucide-react";
import type { Saber } from "@/lib/tipos";
import { Retrato } from "../Retrato";

export type Foto = { blob: Blob; url: string };

export const FOTO_MAX = 5 * 1024 * 1024;
// Os mesmos tipos que /api/publicar aceita (SVG não)
const ACEITAS = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif", "image/heic", "image/heif"];

// Foto de celular passa fácil de 5 MB: reduz para no máximo 1600 px, em JPEG.
// Se o navegador não conseguir abrir a imagem, devolve o arquivo como veio.
async function reduzirFoto(arquivo: File, lado = 1600): Promise<Blob> {
  const img = await createImageBitmap(arquivo);
  try {
    const escala = Math.min(1, lado / Math.max(img.width, img.height));
    if (escala === 1 && arquivo.size <= 1_500_000 && /^image\/(jpeg|png|webp)$/.test(arquivo.type)) return arquivo;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * escala);
    canvas.height = Math.round(img.height * escala);
    const ctx = canvas.getContext("2d");
    if (!ctx) return arquivo;
    ctx.fillStyle = "#ffffff"; // PNG transparente não fica preto no JPEG
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((ok) => canvas.toBlob((b) => ok(b ?? arquivo), "image/jpeg", 0.85));
  } finally {
    img.close();
  }
}

// E3 · Foto (opcional): escolher da galeria ou tirar agora. Sem foto, a página usa a ilustração.
export function CampoFoto({
  foto,
  setFoto,
  nome,
  saber,
}: {
  foto: Foto | null;
  setFoto: (f: Foto | null) => void;
  nome: string;
  saber: Saber;
}) {
  const galeria = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);
  const [lendo, setLendo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function aoEscolher(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    e.target.value = ""; // deixa escolher o mesmo arquivo de novo
    if (!arquivo) return;
    setErro(null);
    if (arquivo.type && (!arquivo.type.startsWith("image/") || arquivo.type === "image/svg+xml")) {
      setErro("Escolha uma foto (JPG, PNG ou WebP).");
      return;
    }
    setLendo(true);
    let blob: Blob;
    try {
      blob = await reduzirFoto(arquivo);
    } catch {
      blob = arquivo;
    }
    setLendo(false);
    if (!ACEITAS.includes(blob.type)) {
      setErro("Não conseguimos abrir essa foto. Tente outra, em JPG ou PNG.");
      return;
    }
    if (blob.size > FOTO_MAX) {
      setErro("Essa foto passa de 5 MB. Escolha outra ou tire uma nova.");
      return;
    }
    setFoto({ blob, url: URL.createObjectURL(blob) });
  }

  const nomeAlt = nome.trim() || "você";

  return (
    <section aria-labelledby="t-foto" className="cartao flex flex-col gap-5 p-5 sm:p-7">
      <div>
        <h2 id="t-foto" className="font-display text-3xl text-tinta">
          Sua foto <span className="font-sans text-xl font-bold text-tinta-suave">(opcional)</span>
        </h2>
        <p className="text-tinta-suave">
          {foto
            ? "Esta foto vai aparecer na sua página e no seu card."
            : "Não precisa ter foto. Sem foto, a sua página usa esta ilustração."}
        </p>
      </div>

      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="aspect-square w-40 shrink-0 overflow-hidden rounded-2xl">
          <Retrato
            nome={nome || "Seu nome"}
            saber={saber}
            fotoUrl={foto?.url}
            alt={foto ? `Sua foto, ${nomeAlt}` : "Ilustração que aparece no lugar da foto"}
            semIcone
          />
        </div>

        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => galeria.current?.click()}
            disabled={lendo}
            className="botao botao-claro justify-start"
          >
            <ImagePlus className="size-5" aria-hidden />
            {foto ? "Trocar a foto" : "Escolher uma foto"}
          </button>
          <button
            type="button"
            onClick={() => camera.current?.click()}
            disabled={lendo}
            className="botao botao-claro justify-start"
          >
            <Camera className="size-5" aria-hidden />
            {foto ? "Tirar outra foto" : "Tirar uma foto agora"}
          </button>
          {foto && (
            <button
              type="button"
              onClick={() => {
                setErro(null);
                setFoto(null);
              }}
              className="inline-flex min-h-11 w-fit items-center gap-1.5 rounded-full px-3 font-bold text-urucum hover:underline"
            >
              <X className="size-4" aria-hidden />
              Usar a ilustração
            </button>
          )}
        </div>
      </div>

      {lendo && (
        <p role="status" className="flex items-center gap-2 text-tinta-suave">
          <LoaderCircle className="size-5 animate-spin" aria-hidden />
          Preparando a foto...
        </p>
      )}
      {erro && (
        <p role="alert" className="rounded-2xl bg-urucum-claro px-4 py-3 text-base font-bold text-urucum">
          {erro}
        </p>
      )}

      <input ref={galeria} type="file" accept="image/*" hidden onChange={aoEscolher} />
      <input ref={camera} type="file" accept="image/*" capture="user" hidden onChange={aoEscolher} />
    </section>
  );
}
