import Link from "next/link";
import { notFound } from "next/navigation";
import { atualizarLivro } from "@/actions/livros";
import BookForm from "@/components/BookForm";
import { obterLivro } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function EditarLivroPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const livro = await obterLivro(id);
  if (!livro) notFound();

  const action = atualizarLivro.bind(null, livro.id);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4">
        <Link
          href={`/livros/${livro.id}`}
          className="text-sm text-ink-faint hover:text-clay-600"
        >
          ← Voltar para o livro
        </Link>
        <h1 className="mt-1 font-serif text-2xl font-bold text-ink">
          Editar livro
        </h1>
      </div>
      <BookForm
        action={action}
        livro={livro}
        cancelHref={`/livros/${livro.id}`}
      />
    </div>
  );
}
