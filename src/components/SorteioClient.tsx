"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Formato, Livro } from "@/lib/types";
import { FORMATO_OPCOES } from "@/lib/constants";
import CapaLivro from "./CapaLivro";

export default function SorteioClient({ elegiveis }: { elegiveis: Livro[] }) {
  const [sorteado, setSorteado] = useState<Livro | null>(null);
  const [girando, setGirando] = useState(false);
  const [previa, setPrevia] = useState<Livro | null>(null);

  // Filtros do pote (aplicados sobre os elegíveis: não lido + na estante).
  const [genero, setGenero] = useState<string>("todos");
  const [formato, setFormato] = useState<Formato | "todos">("todos");
  const [soFavoritos, setSoFavoritos] = useState(false);

  // Gêneros disponíveis entre os elegíveis.
  const generos = useMemo(() => {
    const set = new Set<string>();
    for (const l of elegiveis) if (l.genero?.trim()) set.add(l.genero.trim());
    return Array.from(set).sort((a, b) => a.localeCompare(b, "pt-BR"));
  }, [elegiveis]);

  const temFavoritos = useMemo(
    () => elegiveis.some((l) => l.favorito),
    [elegiveis]
  );

  const pote = useMemo(() => {
    return elegiveis.filter((l) => {
      if (genero !== "todos" && (l.genero?.trim() ?? "") !== genero)
        return false;
      if (formato !== "todos" && l.formato !== formato) return false;
      if (soFavoritos && !l.favorito) return false;
      return true;
    });
  }, [elegiveis, genero, formato, soFavoritos]);

  const total = pote.length;

  function sortear() {
    if (total === 0 || girando) return;
    setGirando(true);
    setSorteado(null);

    // Animação: troca rápida de capas e desacelera até parar.
    let passos = 0;
    const maxPassos = 16;
    const tick = () => {
      passos++;
      setPrevia(pote[Math.floor(Math.random() * total)]);
      if (passos < maxPassos) {
        setTimeout(tick, 60 + passos * 18);
      } else {
        setSorteado(pote[Math.floor(Math.random() * total)]);
        setPrevia(null);
        setGirando(false);
      }
    };
    tick();
  }

  // Sem nenhum elegível de partida (nada não-lido na estante).
  if (elegiveis.length === 0) {
    return (
      <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-ink-faint/30 bg-paper-soft/50 px-6 py-12 text-center">
        <Pote />
        <p className="mt-4 font-serif text-lg text-ink">O pote está vazio</p>
        <p className="mt-1 max-w-xs text-sm text-ink-faint">
          Você não tem livros não lidos na estante. Adicione livros ou marque
          alguns como “não lido”.
        </p>
        <Link href="/" className="btn-secondary mt-4">
          Ver estante
        </Link>
      </div>
    );
  }

  function limparFiltros() {
    setGenero("todos");
    setFormato("todos");
    setSoFavoritos(false);
  }

  const filtrosAtivos =
    genero !== "todos" || formato !== "todos" || soFavoritos;

  return (
    <div className="mt-6 flex flex-col items-center">
      {/* Filtros do sorteio */}
      <div className="flex w-full max-w-md flex-wrap items-center justify-center gap-2 rounded-2xl bg-paper-soft/60 p-3">
        <Select
          value={genero}
          onChange={(v) => {
            setGenero(v);
            setSorteado(null);
          }}
          options={[
            { value: "todos", label: "Qualquer gênero" },
            ...generos.map((g) => ({ value: g, label: g })),
          ]}
        />
        <Select
          value={formato}
          onChange={(v) => {
            setFormato(v as Formato | "todos");
            setSorteado(null);
          }}
          options={[
            { value: "todos", label: "Qualquer formato" },
            ...FORMATO_OPCOES.map((o) => ({ value: o.value, label: o.label })),
          ]}
        />
        <button
          type="button"
          onClick={() => {
            setSoFavoritos((v) => !v);
            setSorteado(null);
          }}
          disabled={!temFavoritos}
          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition disabled:opacity-40 ${
            soFavoritos
              ? "bg-clay-500 text-white"
              : "bg-white text-ink-soft ring-1 ring-ink-faint/25 hover:bg-clay-50"
          }`}
          title={temFavoritos ? "" : "Você ainda não marcou favoritos"}
        >
          <Coracao preenchido={soFavoritos} />
          Só favoritos
        </button>
        {filtrosAtivos && (
          <button
            type="button"
            onClick={limparFiltros}
            className="text-xs font-medium text-ink-faint hover:text-clay-600"
          >
            Limpar
          </button>
        )}
      </div>

      <p className="mt-4 text-sm text-ink-soft">
        <strong>{total}</strong>{" "}
        {total === 1 ? "livro" : "livros"} no pote
        {filtrosAtivos ? " (filtrado)" : ""}
      </p>

      {/* Palco do sorteio */}
      <div className="mt-4 flex min-h-[22rem] w-full max-w-xs flex-col items-center justify-center">
        {total === 0 ? (
          <p className="max-w-[15rem] text-center text-sm text-ink-faint">
            Nenhum livro com esses filtros. Ajuste os filtros acima.
          </p>
        ) : sorteado ? (
          <ResultadoSorteio livro={sorteado} />
        ) : girando && previa ? (
          <div className="relative aspect-[2/3] w-40 animate-pulse overflow-hidden rounded-xl shadow-book ring-1 ring-ink/5">
            <CapaLivro
              src={previa.capa_url}
              titulo={previa.titulo}
              autor={previa.autor}
            />
          </div>
        ) : (
          <Pote />
        )}
      </div>

      <button
        onClick={sortear}
        disabled={girando || total === 0}
        className="btn-primary mt-6 px-8 py-3 text-base"
      >
        {girando ? "Sorteando…" : sorteado ? "Sortear de novo" : "Sortear"}
      </button>
    </div>
  );
}

function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-full border border-ink-faint/25 bg-white px-3 py-1.5 text-xs font-medium text-ink-soft shadow-sm outline-none focus:border-clay-400 focus:ring-2 focus:ring-clay-200"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

function ResultadoSorteio({ livro }: { livro: Livro }) {
  return (
    <div className="flex flex-col items-center text-center">
      <span className="mb-3 text-xs font-semibold uppercase tracking-widest text-clay-500">
        Seu próximo livro
      </span>
      <Link href={`/livros/${livro.id}`} className="group">
        <div className="relative aspect-[2/3] w-44 overflow-hidden rounded-xl shadow-book ring-1 ring-ink/5 transition group-hover:-translate-y-1">
          <CapaLivro
            src={livro.capa_url}
            titulo={livro.titulo}
            autor={livro.autor}
            priority
          />
        </div>
      </Link>
      <h2 className="mt-3 font-serif text-xl font-bold leading-tight text-ink">
        {livro.titulo}
      </h2>
      {livro.autor && <p className="text-sm text-ink-faint">{livro.autor}</p>}
      <Link href={`/livros/${livro.id}`} className="btn-secondary mt-4">
        Ver detalhes →
      </Link>
    </div>
  );
}

function Coracao({ preenchido }: { preenchido: boolean }) {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill={preenchido ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={2}
    >
      <path d="M12 21s-7-4.35-9.5-8.5C1 9.5 2.5 6 6 6c2 0 3.2 1.2 4 2.3C10.8 7.2 12 6 14 6c3.5 0 5 3.5 3.5 6.5C19 16.65 12 21 12 21z" />
    </svg>
  );
}

/** Ilustração simples de um pote/jar de TBR. */
function Pote() {
  return (
    <svg
      width="150"
      height="170"
      viewBox="0 0 150 170"
      className="drop-shadow"
      aria-hidden
    >
      <rect x="38" y="6" width="74" height="14" rx="4" fill="#DE8C66" />
      <path
        d="M30 28 h90 a8 8 0 0 1 8 8 v110 a14 14 0 0 1 -14 14 H36 a14 14 0 0 1 -14 -14 V36 a8 8 0 0 1 8 -8 z"
        fill="#F6DCCF"
        stroke="#DE8C66"
        strokeWidth="3"
      />
      <rect x="44" y="70" width="22" height="58" rx="3" fill="#fff" stroke="#C2562E" strokeWidth="2" transform="rotate(-8 55 99)" />
      <rect x="66" y="64" width="22" height="64" rx="3" fill="#fff" stroke="#3B945E" strokeWidth="2" />
      <rect x="86" y="72" width="22" height="56" rx="3" fill="#fff" stroke="#E0A106" strokeWidth="2" transform="rotate(9 97 100)" />
    </svg>
  );
}
