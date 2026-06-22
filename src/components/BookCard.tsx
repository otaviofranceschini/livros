import Link from "next/link";
import type { Livro } from "@/lib/types";
import CapaLivro from "./CapaLivro";
import { StatusTag } from "./StatusBadge";
import StarRating from "./StarRating";
import { localizacaoInfo } from "@/lib/constants";

export default function BookCard({
  livro,
  priority = false,
}: {
  livro: Livro;
  priority?: boolean;
}) {
  const emprestado = livro.localizacao === "emprestado";

  return (
    <Link
      href={`/livros/${livro.id}`}
      className="group block focus:outline-none"
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-paper-soft shadow-book ring-1 ring-ink/5 transition group-hover:-translate-y-0.5 group-hover:shadow-lg group-focus-visible:ring-2 group-focus-visible:ring-clay-400">
        <CapaLivro
          src={livro.capa_url}
          titulo={livro.titulo}
          autor={livro.autor}
          priority={priority}
        />
        <StatusTag status={livro.status_leitura} />
        {emprestado && (
          <span className="absolute right-1.5 top-1.5 rounded-md bg-clay-600/90 px-1.5 py-0.5 text-[10px] font-semibold text-white shadow">
            {localizacaoInfo("emprestado").label}
          </span>
        )}
        {livro.favorito && (
          <span
            aria-label="Favorito"
            title="Favorito"
            className="absolute bottom-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-clay-500 shadow"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 21s-7-4.35-9.5-8.5C1 9.5 2.5 6 6 6c2 0 3.2 1.2 4 2.3C10.8 7.2 12 6 14 6c3.5 0 5 3.5 3.5 6.5C19 16.65 12 21 12 21z" />
            </svg>
          </span>
        )}
      </div>

      <div className="mt-2 px-0.5">
        <p className="line-clamp-2 text-sm font-medium leading-snug text-ink">
          {livro.titulo}
        </p>
        {livro.autor && (
          <p className="mt-0.5 line-clamp-1 text-xs text-ink-faint">
            {livro.autor}
          </p>
        )}
        {livro.nota !== null && (
          <div className="mt-1">
            <StarRating nota={livro.nota} size={13} />
          </div>
        )}
      </div>
    </Link>
  );
}
