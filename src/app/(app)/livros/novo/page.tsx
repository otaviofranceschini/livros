import Link from "next/link";
import { criarLivro } from "@/actions/livros";
import BookForm from "@/components/BookForm";

export default function NovoLivroPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4">
        <Link
          href="/"
          className="text-sm text-ink-faint hover:text-clay-600"
        >
          ← Voltar para a estante
        </Link>
        <h1 className="mt-1 font-serif text-2xl font-bold text-ink">
          Adicionar livro
        </h1>
      </div>
      <BookForm action={criarLivro} cancelHref="/" />
    </div>
  );
}
