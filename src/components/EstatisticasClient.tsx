"use client";

import { useMemo, useState } from "react";
import type { Livro } from "@/lib/types";
import { formatoInfo } from "@/lib/constants";

function brl(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/** Extrai o ano (number) de uma data ISO YYYY-MM-DD. */
function anoDe(d: string | null): number | null {
  if (!d) return null;
  const a = parseInt(d.slice(0, 4), 10);
  return Number.isFinite(a) ? a : null;
}

export default function EstatisticasClient({ livros }: { livros: Livro[] }) {
  const anoAtual = new Date().getFullYear();
  const [ano, setAno] = useState<number>(anoAtual);

  // Anos disponíveis (com base nas datas de fim) + ano atual.
  const anosDisponiveis = useMemo(() => {
    const set = new Set<number>([anoAtual]);
    for (const l of livros) {
      const a = anoDe(l.data_fim);
      if (a) set.add(a);
    }
    return Array.from(set).sort((a, b) => b - a);
  }, [livros, anoAtual]);

  const stats = useMemo(() => {
    const lidos = livros.filter((l) => l.status_leitura === "lido");
    const lidosNoAno = lidos.filter((l) => anoDe(l.data_fim) === ano);

    const paginasNoAno = lidosNoAno.reduce(
      (acc, l) => acc + (l.num_paginas ?? 0),
      0
    );

    const totalGasto = livros.reduce(
      (acc, l) => acc + (l.valor_pago ?? 0),
      0
    );

    // nota média (entre os que têm nota)
    const comNota = livros.filter((l) => l.nota !== null);
    const notaMedia = comNota.length
      ? comNota.reduce((acc, l) => acc + (l.nota ?? 0), 0) / comNota.length
      : null;

    // distribuição por gênero (todos os livros)
    const porGenero = new Map<string, number>();
    for (const l of livros) {
      const g = l.genero?.trim() || "Sem gênero";
      porGenero.set(g, (porGenero.get(g) ?? 0) + 1);
    }
    const generos = Array.from(porGenero.entries()).sort((a, b) => b[1] - a[1]);

    // distribuição por formato
    const porFormato = new Map<string, number>();
    for (const l of livros) {
      porFormato.set(l.formato, (porFormato.get(l.formato) ?? 0) + 1);
    }

    return {
      totalLivros: livros.length,
      lidosNoAno: lidosNoAno.length,
      totalLidos: lidos.length,
      paginasNoAno,
      totalGasto,
      notaMedia,
      generos,
      porFormato,
    };
  }, [livros, ano]);

  return (
    <div className="mt-4 space-y-6">
      {/* Seletor de ano */}
      <div className="flex items-center gap-2">
        <label htmlFor="ano" className="text-sm text-ink-soft">
          Ano:
        </label>
        <select
          id="ano"
          value={ano}
          onChange={(e) => setAno(Number(e.target.value))}
          className="rounded-full border border-ink-faint/25 bg-white px-3 py-1.5 text-sm font-medium text-ink shadow-sm outline-none focus:border-clay-400 focus:ring-2 focus:ring-clay-200"
        >
          {anosDisponiveis.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
      </div>

      {/* Cartões de meta do ano */}
      <div className="grid grid-cols-2 gap-3">
        <Metric
          destaque
          valor={String(stats.lidosNoAno)}
          rotulo={`livros lidos em ${ano}`}
        />
        <Metric
          destaque
          valor={stats.paginasNoAno.toLocaleString("pt-BR")}
          rotulo={`páginas lidas em ${ano}`}
        />
      </div>

      {/* Cartões gerais */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Metric valor={String(stats.totalLivros)} rotulo="livros no acervo" />
        <Metric valor={String(stats.totalLidos)} rotulo="lidos no total" />
        <Metric
          valor={stats.notaMedia !== null ? stats.notaMedia.toFixed(1) : "—"}
          rotulo="nota média"
        />
        <Metric valor={brl(stats.totalGasto)} rotulo="total gasto" />
      </div>

      {/* Distribuição por formato */}
      <section className="card p-4">
        <h2 className="mb-3 font-serif text-lg text-ink">Por formato</h2>
        <div className="space-y-2">
          {Array.from(stats.porFormato.entries()).map(([f, n]) => (
            <Barra
              key={f}
              rotulo={formatoInfo(f as "fisico" | "kindle").label}
              valor={n}
              total={stats.totalLivros}
            />
          ))}
          {stats.porFormato.size === 0 && (
            <p className="text-sm text-ink-faint">Sem dados.</p>
          )}
        </div>
      </section>

      {/* Distribuição por gênero */}
      <section className="card p-4">
        <h2 className="mb-3 font-serif text-lg text-ink">Por gênero</h2>
        <div className="space-y-2">
          {stats.generos.slice(0, 10).map(([g, n]) => (
            <Barra key={g} rotulo={g} valor={n} total={stats.totalLivros} />
          ))}
          {stats.generos.length === 0 && (
            <p className="text-sm text-ink-faint">Sem dados.</p>
          )}
        </div>
      </section>
    </div>
  );
}

function Metric({
  valor,
  rotulo,
  destaque = false,
}: {
  valor: string;
  rotulo: string;
  destaque?: boolean;
}) {
  return (
    <div
      className={`card p-4 ${
        destaque ? "bg-clay-500 text-white" : ""
      }`}
    >
      <p
        className={`font-serif text-3xl font-bold ${
          destaque ? "text-white" : "text-clay-600"
        }`}
      >
        {valor}
      </p>
      <p
        className={`mt-0.5 text-xs ${
          destaque ? "text-clay-50" : "text-ink-faint"
        }`}
      >
        {rotulo}
      </p>
    </div>
  );
}

function Barra({
  rotulo,
  valor,
  total,
}: {
  rotulo: string;
  valor: number;
  total: number;
}) {
  const pct = total > 0 ? Math.round((valor / total) * 100) : 0;
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="truncate text-ink-soft">{rotulo}</span>
        <span className="ml-2 shrink-0 font-medium text-ink-faint">
          {valor} · {pct}%
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-paper-soft">
        <div
          className="h-full rounded-full bg-clay-400"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
