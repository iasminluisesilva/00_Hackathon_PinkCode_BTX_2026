import type { Metadata } from "next";
import { Cadastro } from "@/components/cadastro/Cadastro";

export const metadata: Metadata = { title: "Conte sua história" };

// E1 Boas-vindas → E2 Conte sua história → E3 Sua experiência → E4 Publicada! · lado da guardiã
export default function Page() {
  return <Cadastro />;
}
