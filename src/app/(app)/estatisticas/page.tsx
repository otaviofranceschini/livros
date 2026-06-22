import { listarLivros } from "@/lib/data";
import EstatisticasClient from "@/components/EstatisticasClient";

export const dynamic = "force-dynamic";

export default async function EstatisticasPage() {
  const livros = await listarLivros();

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-serif text-2xl font-bold text-ink">Metas & estatísticas</h1>
      <EstatisticasClient livros={livros} />
    </div>
  );
}
