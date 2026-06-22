import "server-only";
import { createClient } from "@/lib/supabase/server";
import { DEMO_MODE, LIVROS_DEMO, obterLivroDemo } from "@/lib/demo";
import type { Livro } from "@/lib/types";

/** Lista todos os livros (mais recentes primeiro). */
export async function listarLivros(): Promise<Livro[]> {
  if (DEMO_MODE) {
    return [...LIVROS_DEMO].sort((a, b) =>
      b.created_at.localeCompare(a.created_at)
    );
  }
  const supabase = await createClient();
  const { data } = await supabase
    .from("livros")
    .select("*")
    .order("created_at", { ascending: false });
  return (data ?? []) as Livro[];
}

/** Livros elegíveis para sorteio: não lidos E na estante. */
export async function livrosParaSorteio(): Promise<Livro[]> {
  if (DEMO_MODE) {
    return LIVROS_DEMO.filter(
      (x) => x.status_leitura === "nao_lido" && x.localizacao === "na_estante"
    );
  }
  const supabase = await createClient();
  const { data } = await supabase
    .from("livros")
    .select("*")
    .eq("status_leitura", "nao_lido")
    .eq("localizacao", "na_estante");
  return (data ?? []) as Livro[];
}

/** Busca um livro pelo id (ou null). */
export async function obterLivro(id: string): Promise<Livro | null> {
  if (DEMO_MODE) return obterLivroDemo(id);
  const supabase = await createClient();
  const { data } = await supabase
    .from("livros")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  return (data as Livro) ?? null;
}
