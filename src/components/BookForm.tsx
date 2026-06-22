"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import type { FormState } from "@/actions/livros";
import type { Livro } from "@/lib/types";
import {
  FORMATO_OPCOES,
  LOCALIZACAO_OPCOES,
  STATUS_OPCOES,
} from "@/lib/constants";
import type { SugestaoLivro } from "@/lib/google-books";
import CapaLivro from "./CapaLivro";

const ESTADO_INICIAL: FormState = {};

export default function BookForm({
  action,
  livro,
  cancelHref,
}: {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  livro?: Livro;
  cancelHref: string;
}) {
  const [state, formAction] = useActionState(action, ESTADO_INICIAL);

  // Campos controlados que podem ser preenchidos pela busca / upload.
  const [titulo, setTitulo] = useState(livro?.titulo ?? "");
  const [autor, setAutor] = useState(livro?.autor ?? "");
  const [editora, setEditora] = useState(livro?.editora ?? "");
  const [ano, setAno] = useState(livro?.ano?.toString() ?? "");
  const [numPaginas, setNumPaginas] = useState(
    livro?.num_paginas?.toString() ?? ""
  );
  const [genero, setGenero] = useState(livro?.genero ?? "");
  const [capaUrl, setCapaUrl] = useState(livro?.capa_url ?? "");
  const [previewArquivo, setPreviewArquivo] = useState<string | null>(null);

  function aplicarSugestao(s: SugestaoLivro) {
    setTitulo(s.titulo);
    if (s.autor) setAutor(s.autor);
    if (s.editora) setEditora(s.editora);
    if (s.ano) setAno(String(s.ano));
    if (s.num_paginas) setNumPaginas(String(s.num_paginas));
    if (s.genero) setGenero(s.genero);
    if (s.capa_url) {
      setCapaUrl(s.capa_url);
      setPreviewArquivo(null);
    }
  }

  const previewCapa = previewArquivo ?? (capaUrl.trim() || null);

  return (
    <form action={formAction} className="space-y-6">
      <BuscaGoogleBooks onSelecionar={aplicarSugestao} />

      {/* Capa: preview + upload + URL */}
      <section className="card p-4">
        <h2 className="mb-3 font-serif text-lg text-ink">Capa</h2>
        <div className="flex gap-4">
          <div className="relative aspect-[2/3] w-24 shrink-0 overflow-hidden rounded-lg bg-paper-soft ring-1 ring-ink/5">
            <CapaLivro src={previewCapa} titulo={titulo || "Livro"} autor={autor} />
          </div>
          <div className="flex-1 space-y-3">
            <div>
              <label className="label" htmlFor="capa_arquivo">
                Enviar imagem
              </label>
              <input
                id="capa_arquivo"
                name="capa_arquivo"
                type="file"
                accept="image/*"
                className="block w-full text-xs text-ink-soft file:mr-3 file:rounded-full file:border-0 file:bg-clay-500 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-white hover:file:bg-clay-600"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  setPreviewArquivo(f ? URL.createObjectURL(f) : null);
                }}
              />
            </div>
            <div>
              <label className="label" htmlFor="capa_url">
                ou cole a URL da capa
              </label>
              <input
                id="capa_url"
                name="capa_url"
                type="url"
                inputMode="url"
                placeholder="https://…"
                className="input"
                value={capaUrl}
                onChange={(e) => setCapaUrl(e.target.value)}
              />
            </div>
            <p className="text-[11px] text-ink-faint">
              Se enviar um arquivo, ele tem prioridade sobre a URL.
            </p>
          </div>
        </div>
      </section>

      {/* Dados principais */}
      <section className="card space-y-4 p-4">
        <h2 className="font-serif text-lg text-ink">Dados do livro</h2>

        <Campo label="Título *" htmlFor="titulo">
          <input
            id="titulo"
            name="titulo"
            required
            className="input"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
          />
        </Campo>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Campo label="Autor" htmlFor="autor">
            <input
              id="autor"
              name="autor"
              className="input"
              value={autor}
              onChange={(e) => setAutor(e.target.value)}
            />
          </Campo>
          <Campo label="Editora" htmlFor="editora">
            <input
              id="editora"
              name="editora"
              className="input"
              value={editora}
              onChange={(e) => setEditora(e.target.value)}
            />
          </Campo>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Campo label="Série" htmlFor="serie" className="col-span-2">
            <input
              id="serie"
              name="serie"
              className="input"
              defaultValue={livro?.serie ?? ""}
            />
          </Campo>
          <Campo label="Ordem" htmlFor="ordem_serie">
            <input
              id="ordem_serie"
              name="ordem_serie"
              type="number"
              min={0}
              className="input"
              defaultValue={livro?.ordem_serie ?? ""}
            />
          </Campo>
          <Campo label="Gênero" htmlFor="genero">
            <input
              id="genero"
              name="genero"
              className="input"
              value={genero}
              onChange={(e) => setGenero(e.target.value)}
            />
          </Campo>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <Campo label="Nº de páginas" htmlFor="num_paginas">
            <input
              id="num_paginas"
              name="num_paginas"
              type="number"
              min={0}
              className="input"
              value={numPaginas}
              onChange={(e) => setNumPaginas(e.target.value)}
            />
          </Campo>
          <Campo label="Ano" htmlFor="ano">
            <input
              id="ano"
              name="ano"
              type="number"
              className="input"
              value={ano}
              onChange={(e) => setAno(e.target.value)}
            />
          </Campo>
          <Campo label="Nota (0–5)" htmlFor="nota">
            <input
              id="nota"
              name="nota"
              type="number"
              min={0}
              max={5}
              step={0.5}
              className="input"
              defaultValue={livro?.nota ?? ""}
            />
          </Campo>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Campo label="Valor original (R$)" htmlFor="valor_original">
            <input
              id="valor_original"
              name="valor_original"
              type="number"
              min={0}
              step="0.01"
              className="input"
              defaultValue={livro?.valor_original ?? ""}
            />
          </Campo>
          <Campo label="Valor pago (R$)" htmlFor="valor_pago">
            <input
              id="valor_pago"
              name="valor_pago"
              type="number"
              min={0}
              step="0.01"
              className="input"
              defaultValue={livro?.valor_pago ?? ""}
            />
          </Campo>
        </div>
      </section>

      {/* Status / organização */}
      <section className="card space-y-4 p-4">
        <h2 className="font-serif text-lg text-ink">Leitura</h2>

        <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-soft">
          <input
            type="checkbox"
            name="favorito"
            defaultChecked={livro?.favorito ?? false}
            className="h-4 w-4 accent-clay-500"
          />
          Marcar como <span className="font-medium text-ink">favorito</span>{" "}
          <span className="text-xs text-ink-faint">
            (prioridade no sorteio)
          </span>
        </label>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Campo label="Status" htmlFor="status_leitura">
            <select
              id="status_leitura"
              name="status_leitura"
              className="input"
              defaultValue={livro?.status_leitura ?? "nao_lido"}
            >
              {STATUS_OPCOES.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Campo>
          <Campo label="Localização" htmlFor="localizacao">
            <select
              id="localizacao"
              name="localizacao"
              className="input"
              defaultValue={livro?.localizacao ?? "na_estante"}
            >
              {LOCALIZACAO_OPCOES.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Campo>
          <Campo label="Formato" htmlFor="formato">
            <select
              id="formato"
              name="formato"
              className="input"
              defaultValue={livro?.formato ?? "fisico"}
            >
              {FORMATO_OPCOES.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Campo>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Campo label="Início da leitura" htmlFor="data_inicio">
            <input
              id="data_inicio"
              name="data_inicio"
              type="date"
              className="input"
              defaultValue={livro?.data_inicio ?? ""}
            />
          </Campo>
          <Campo label="Fim da leitura" htmlFor="data_fim">
            <input
              id="data_fim"
              name="data_fim"
              type="date"
              className="input"
              defaultValue={livro?.data_fim ?? ""}
            />
          </Campo>
        </div>
      </section>

      {state.error && (
        <p className="rounded-lg bg-status-abandonado/10 px-3 py-2 text-sm text-[#a3392c]">
          {state.error}
        </p>
      )}

      <div className="flex gap-3">
        <BotaoSalvar editar={!!livro} />
        <Link href={cancelHref} className="btn-secondary">
          Cancelar
        </Link>
      </div>
    </form>
  );
}

function Campo({
  label,
  htmlFor,
  children,
  className = "",
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
    </div>
  );
}

function BotaoSalvar({ editar }: { editar: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-primary flex-1">
      {pending ? "Salvando…" : editar ? "Salvar alterações" : "Adicionar livro"}
    </button>
  );
}

function BuscaGoogleBooks({
  onSelecionar,
}: {
  onSelecionar: (s: SugestaoLivro) => void;
}) {
  const [termo, setTermo] = useState("");
  const [resultados, setResultados] = useState<SugestaoLivro[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [aberto, setAberto] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function buscar() {
    if (!termo.trim()) return;
    setCarregando(true);
    setAberto(true);
    setErro(null);
    try {
      const res = await fetch(
        `/api/books/search?q=${encodeURIComponent(termo)}`
      );
      const data = await res.json();
      setResultados(data.resultados ?? []);
      if (data.error) setErro(data.error);
    } catch {
      setResultados([]);
      setErro("Não foi possível buscar agora. Tente novamente.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <section className="card p-4">
      <h2 className="mb-1 font-serif text-lg text-ink">
        Buscar dados (opcional)
      </h2>
      <p className="mb-3 text-xs text-ink-faint">
        Pesquise por título ou ISBN no Google Books para autopreencher os
        campos.
      </p>
      <div className="flex gap-2">
        <input
          className="input"
          placeholder="Ex.: O Senhor dos Anéis"
          value={termo}
          onChange={(e) => setTermo(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              buscar();
            }
          }}
        />
        <button
          type="button"
          onClick={buscar}
          disabled={carregando}
          className="btn-secondary shrink-0"
        >
          {carregando ? "…" : "Buscar"}
        </button>
      </div>

      {aberto && (
        <div className="mt-3 max-h-72 space-y-2 overflow-y-auto">
          {erro && (
            <p className="rounded-lg bg-status-lendo/15 px-3 py-2 text-sm text-[#8a6400]">
              {erro}
            </p>
          )}
          {!carregando && !erro && resultados.length === 0 && (
            <p className="text-sm text-ink-faint">Nenhum resultado.</p>
          )}
          {resultados.map((s, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                onSelecionar(s);
                setAberto(false);
              }}
              className="flex w-full items-center gap-3 rounded-lg p-2 text-left transition hover:bg-paper-soft"
            >
              <div className="relative h-16 w-11 shrink-0 overflow-hidden rounded bg-paper-soft">
                <CapaLivro src={s.capa_url} titulo={s.titulo} />
              </div>
              <div className="min-w-0">
                <p className="line-clamp-2 text-sm font-medium text-ink">
                  {s.titulo}
                </p>
                <p className="line-clamp-1 text-xs text-ink-faint">
                  {[s.autor, s.ano].filter(Boolean).join(" · ")}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
