"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Lido direto da env (NEXT_PUBLIC_*) para não puxar os dados de demo ao client.
const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

const LINKS = [
  { href: "/", label: "Estante" },
  { href: "/sorteio", label: "Sorteio" },
  { href: "/livros/novo", label: "Adicionar" },
  { href: "/estatisticas", label: "Metas" },
];

export default function AppHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-ink-faint/10 bg-paper/90 backdrop-blur supports-[backdrop-filter]:bg-paper/75">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link
          href="/"
          className="font-serif text-xl font-bold text-clay-600 sm:text-2xl"
        >
          Jesse entre livros
        </Link>

        {/* Navegação no topo — só no desktop */}
        <nav className="hidden flex-1 items-center justify-center gap-1 lg:flex">
          {LINKS.map((l) => {
            const ativo =
              l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  ativo
                    ? "bg-ink text-paper"
                    : "text-ink-soft hover:bg-paper-soft"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        {DEMO_MODE ? (
          <span className="badge bg-clay-100 text-clay-700 ring-1 ring-clay-200">
            modo demo
          </span>
        ) : (
          <form action="/auth/signout" method="post">
            <button
              type="submit"
              className="text-xs font-medium text-ink-faint hover:text-clay-600"
            >
              Sair
            </button>
          </form>
        )}
      </div>
    </header>
  );
}
