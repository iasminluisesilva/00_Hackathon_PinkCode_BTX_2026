import type { Metadata } from "next";
import { Cadastro } from "@/components/cadastro/Cadastro";

export const metadata: Metadata = { title: "Conte sua história" };

// A1 + A2 · lado da mulher
export default function Page() {
  return <Cadastro />;
}
