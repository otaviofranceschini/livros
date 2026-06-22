/**
 * Integração opcional com a API pública do Google Books.
 * Usada para autopreencher dados ao adicionar um livro (por título ou ISBN).
 * Não exige chave de API para buscas simples.
 */

export interface SugestaoLivro {
  titulo: string;
  autor: string | null;
  editora: string | null;
  ano: number | null;
  num_paginas: number | null;
  capa_url: string | null;
  genero: string | null;
}

interface GBVolume {
  volumeInfo?: {
    title?: string;
    authors?: string[];
    publisher?: string;
    publishedDate?: string;
    pageCount?: number;
    categories?: string[];
    imageLinks?: { thumbnail?: string; smallThumbnail?: string };
  };
}

export async function buscarGoogleBooks(termo: string): Promise<SugestaoLivro[]> {
  const q = termo.trim();
  if (!q) return [];

  const url = new URL("https://www.googleapis.com/books/v1/volumes");
  url.searchParams.set("q", q);
  url.searchParams.set("maxResults", "10");
  url.searchParams.set("langRestrict", "pt");

  const res = await fetch(url, { next: { revalidate: 0 } });
  if (!res.ok) {
    if (res.status === 429) {
      throw new Error(
        "Limite de buscas do Google Books atingido por hoje. Tente mais tarde ou preencha os campos manualmente."
      );
    }
    throw new Error("Não foi possível buscar no Google Books agora.");
  }

  const data = (await res.json()) as { items?: GBVolume[] };
  const items = data.items ?? [];

  return items.map((item) => {
    const v = item.volumeInfo ?? {};
    const ano = v.publishedDate
      ? parseInt(v.publishedDate.slice(0, 4), 10) || null
      : null;
    // força https na thumbnail do Google
    const capa = (v.imageLinks?.thumbnail ?? v.imageLinks?.smallThumbnail ?? null)
      ?.replace(/^http:/, "https:") ?? null;

    return {
      titulo: v.title ?? "",
      autor: v.authors?.join(", ") ?? null,
      editora: v.publisher ?? null,
      ano,
      num_paginas: v.pageCount ?? null,
      capa_url: capa,
      genero: v.categories?.[0] ?? null,
    };
  });
}
