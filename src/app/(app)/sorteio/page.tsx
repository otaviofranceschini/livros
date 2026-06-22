import { livrosParaSorteio } from "@/lib/data";
import SorteioClient from "@/components/SorteioClient";

export const dynamic = "force-dynamic";

export default async function SorteioPage() {
  // Regra do sorteio: apenas NÃO LIDOS que estão NA ESTANTE.
  // Nunca traz livro emprestado nem já lido/abandonado/lendo.
  const elegiveis = await livrosParaSorteio();

  return (
    <div>
      <h1 className="font-serif text-2xl font-bold text-ink">Sorteio</h1>
      <p className="mt-1 text-sm text-ink-faint">
        Não sabe o que ler? Deixe o pote decidir. Só entram livros{" "}
        <strong className="text-ink-soft">não lidos</strong> e que estão{" "}
        <strong className="text-ink-soft">na estante</strong>.
      </p>
      <SorteioClient elegiveis={elegiveis} />
    </div>
  );
}
