"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type {
  Formato,
  Livro,
  Localizacao,
  StatusLeitura,
} from "@/lib/types";
import {
  FORMATO_OPCOES,
  LOCALIZACAO_OPCOES,
  STATUS_OPCOES,
} from "@/lib/constants";
import BookCard from "./BookCard";

type Ordenacao = "recentes" | "titulo" | "autor" | "editora" | "nota";

const ORDENACOES: { value: Ordenacao; label: string }[] = [
  { value: "recentes", label: "Mais recentes" },
  { value: "titulo", label: "Título (A–Z)" },
  { value: "autor", label: "Autor (A–Z)" },
  { value: "editora", label: "Editora (A–Z)" },
  { value: "nota", label: "Maior nota" },
];

export default function EstanteClient({ livros }: { livros: Livro[] }) {
  const [busca, setBusca] = useState("");
  const [status, setStatus] = useState<StatusLeitura | "todos">("todos");
  const [local, setLocal] = useState<Localizacao | "todos">("todos");
  const [formato, setFormato] = useState<Formato | "todos">("todos");
  const [ordem, setOrdem] = useState<Ordenacao>("recentes");

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();

    const lista = livros.filter((l) => {
      if (status !== "todos" && l.status_leitura !== status) return false;
      if (local !== "todos" && l.localizacao !== local) return false;
      if (formato !== "todos" && l.formato !== formato) return false;
      if (termo) {
        const alvo = [l.titulo, l.autor, l.editora, l.serie]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!alvo.includes(termo)) return false;
      }
      return true;
    });

    const cmp = (a?: string | null, b?: string | null) =>
      (a ?? "").localeCompare(b ?? "", "pt-BR", { sensitivity: "base" });

    lista.sort((a, b) => {
      switch (ordem) {
        case "titulo":
          return cmp(a.titulo, b.titulo);
        case "autor":
          return cmp(a.autor, b.autor) || cmp(a.titulo, b.titulo);
        case "editora":
          return cmp(a.editora, b.editora) || cmp(a.titulo, b.titulo);
        case "nota":
          return (b.nota ?? -1) - (a.nota ?? -1);
        default:
          return (
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
      }
    });

    return lista;
  }, [livros, busca, status, local, formato, ordem]);

  const filtrosAtivos =
    status !== "todos" ||
    local !== "todos" ||
    formato !== "todos" ||
    busca.trim() !== "";

  return (
    <div>
      {/* Busca */}
      <div className="relative">
        <svg
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.3-4.3" strokeLinecap="round" />
        </svg>
        <input
          type="search"
          placeholder="Buscar por título, autor ou editora…"
          className="input pl-9"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
      </div>

      {/* Chips de status */}
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <Chip ativo={status === "todos"} onClick={() => setStatus("todos")}>
          Todos
        </Chip>
        {STATUS_OPCOES.map((o) => (
          <Chip
            key={o.value}
            ativo={status === o.value}
            cor={o.cor}
            onClick={() => setStatus(o.value)}
          >
            {o.label}
          </Chip>
        ))}
      </div>

      {/* Localização + formato + ordenação */}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Select
          value={local}
          onChange={(v) => setLocal(v as Localizacao | "todos")}
          options={[
            { value: "todos", label: "Qualquer local" },
            ...LOCALIZACAO_OPCOES.map((o) => ({ value: o.value, label: o.label })),
          ]}
        />
        <Select
          value={formato}
          onChange={(v) => setFormato(v as Formato | "todos")}
          options={[
            { value: "todos", label: "Qualquer formato" },
            ...FORMATO_OPCOES.map((o) => ({ value: o.value, label: o.label })),
          ]}
        />
        <Select
          value={ordem}
          onChange={(v) => setOrdem(v as Ordenacao)}
          options={ORDENACOES}
        />
        {filtrosAtivos && (
          <button
            className="btn-ghost px-2 py-1 text-xs"
            onClick={() => {
              setBusca("");
              setStatus("todos");
              setLocal("todos");
              setFormato("todos");
            }}
          >
            Limpar filtros
          </button>
        )}
      </div>

      {/* Contador */}
      <p className="mt-4 text-sm font-medium text-ink-soft">
        {filtrados.length}{" "}
        {filtrados.length === 1 ? "item encontrado" : "itens encontrados"}
      </p>

      {/* Grid */}
      {filtrados.length === 0 ? (
        <EstanteVazia temLivros={livros.length > 0} />
      ) : (
        <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 lg:gap-4 xl:grid-cols-7">
          {filtrados.map((l, i) => (
            <BookCard key={l.id} livro={l} priority={i < 6} />
          ))}
        </div>
      )}
    </div>
  );
}

function Chip({
  children,
  ativo,
  cor,
  onClick,
}: {
  children: React.ReactNode;
  ativo: boolean;
  cor?: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
        ativo
          ? "bg-ink text-paper"
          : "bg-paper-soft text-ink-soft hover:bg-clay-50"
      }`}
    >
      {cor && (
        <span
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: cor }}
        />
      )}
      {children}
    </button>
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

function EstanteVazia({ temLivros }: { temLivros: boolean }) {
  return (
    <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink-faint/30 bg-paper-soft/50 px-6 py-12 text-center">
      <p className="font-serif text-lg text-ink">
        {temLivros ? "Nenhum livro com esses filtros" : "Sua estante está vazia"}
      </p>
      <p className="mt-1 max-w-xs text-sm text-ink-faint">
        {temLivros
          ? "Tente ajustar a busca ou limpar os filtros."
          : "Que tal adicionar o primeiro livro do seu acervo?"}
      </p>
      {!temLivros && (
        <Link href="/livros/novo" className="btn-primary mt-4">
          Adicionar livro
        </Link>
      )}
    </div>
  );
}
