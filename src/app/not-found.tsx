import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-4 text-center">
      <p className="font-serif text-5xl font-bold text-clay-500">404</p>
      <p className="mt-2 text-ink-soft">Não encontramos esta página.</p>
      <Link href="/" className="btn-primary mt-6">
        Voltar para a estante
      </Link>
    </main>
  );
}
