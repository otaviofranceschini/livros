import { listarLivros } from "@/lib/data";
import EstanteClient from "@/components/EstanteClient";

export const dynamic = "force-dynamic";

export default async function EstantePage() {
  const livros = await listarLivros();
  return <EstanteClient livros={livros} />;
}
