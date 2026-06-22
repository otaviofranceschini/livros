import Link from "next/link";
import { notFound } from "next/navigation";
import { obterLivro } from "@/lib/data";
import CapaLivro from "@/components/CapaLivro";
import StatusBadge from "@/components/StatusBadge";
import StarRating from "@/components/StarRating";
import DeleteBookButton from "@/components/DeleteBookButton";
import { formatoInfo, localizacaoInfo } from "@/lib/constants";

export const dynamic = "force-dynamic";

function brl(v: number | null) {
  if (v === null) return "—";
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function dataBr(v: string | null) {
  if (!v) return "—";
  // v vem como YYYY-MM-DD; evita fuso construindo manualmente.
  const [a, m, d] = v.split("-");
  return `${d}/${m}/${a}`;
}

export default async function DetalheLivroPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const l = await obterLivro(id);
  if (!l) notFound();

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/" className="text-sm text-ink-faint hover:text-clay-600">
        ← Voltar para a estante
      </Link>

      <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:gap-6">
        {/* Capa */}
        <div className="mx-auto w-40 shrink-0 sm:mx-0 sm:w-48">
          <div className="relative aspect-[2/3] overflow-hidden rounded-2xl bg-paper-soft shadow-book ring-1 ring-ink/5">
            <CapaLivro
              src={l.capa_url}
              titulo={l.titulo}
              autor={l.autor}
              priority
              sizes="200px"
            />
          </div>
        </div>

        {/* Cabeçalho */}
        <div className="flex-1">
          <h1 className="font-serif text-2xl font-bold leading-tight text-ink">
            {l.titulo}
          </h1>
          {l.autor && <p className="mt-1 text-ink-soft">{l.autor}</p>}
          {l.editora && (
            <p className="text-sm text-ink-faint">{l.editora}</p>
          )}

          {l.serie && (
            <p className="mt-2 text-sm text-ink-soft">
              Série: <span className="font-medium">{l.serie}</span>
              {l.ordem_serie !== null && ` · vol. ${l.ordem_serie}`}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <StatusBadge status={l.status_leitura} />
            <span className={`badge ${localizacaoInfo(l.localizacao).badge}`}>
              {localizacaoInfo(l.localizacao).label}
            </span>
            <span className={`badge ${formatoInfo(l.formato).badge}`}>
              {formatoInfo(l.formato).label}
            </span>
            {l.favorito && (
              <span className="badge bg-clay-100 text-clay-700 ring-1 ring-clay-200">
                <svg
                  width="11"
                  height="11"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="mr-1"
                >
                  <path d="M12 21s-7-4.35-9.5-8.5C1 9.5 2.5 6 6 6c2 0 3.2 1.2 4 2.3C10.8 7.2 12 6 14 6c3.5 0 5 3.5 3.5 6.5C19 16.65 12 21 12 21z" />
                </svg>
                Favorito
              </span>
            )}
          </div>

          <div className="mt-3">
            <StarRating nota={l.nota} size={20} />
          </div>
        </div>
      </div>

      {/* Detalhes */}
      <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3">
        <Detalhe rotulo="Gênero" valor={l.genero ?? "—"} />
        <Detalhe
          rotulo="Páginas"
          valor={l.num_paginas !== null ? String(l.num_paginas) : "—"}
        />
        <Detalhe rotulo="Ano" valor={l.ano !== null ? String(l.ano) : "—"} />
        <Detalhe rotulo="Início da leitura" valor={dataBr(l.data_inicio)} />
        <Detalhe rotulo="Fim da leitura" valor={dataBr(l.data_fim)} />
        <Detalhe rotulo="Valor original" valor={brl(l.valor_original)} />
        <Detalhe rotulo="Valor pago" valor={brl(l.valor_pago)} />
      </dl>

      {/* Ações */}
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Link href={`/livros/${l.id}/editar`} className="btn-primary">
          Editar
        </Link>
        <DeleteBookButton id={l.id} />
      </div>
    </div>
  );
}

function Detalhe({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="card p-3">
      <dt className="text-xs uppercase tracking-wide text-ink-faint">
        {rotulo}
      </dt>
      <dd className="mt-0.5 text-sm font-medium text-ink">{valor}</dd>
    </div>
  );
}
