import { ErroApi, tratar } from "@/lib/api";
import { transcrever } from "@/lib/ia";

export const maxDuration = 60;

// Áudio gravado no navegador (A2, A5, T5) → texto
// Corpo: FormData com o campo "audio" (Blob, ex.: audio/webm do MediaRecorder)
export async function POST(req: Request) {
  return tratar(async () => {
    const form = await req.formData().catch(() => null);
    const audio = form?.get("audio");
    if (!(audio instanceof Blob) || audio.size === 0) throw new ErroApi(400, "Mande o áudio no campo 'audio' (FormData)");
    if (audio.size > 25 * 1024 * 1024) throw new ErroApi(413, "Áudio muito grande (máximo 25 MB)");
    const nome = audio instanceof File && audio.name ? audio.name : "audio.webm";
    return Response.json({ texto: await transcrever(audio, nome) });
  });
}
