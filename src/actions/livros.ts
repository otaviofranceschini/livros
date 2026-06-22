"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type {
  Formato,
  Localizacao,
  LivroInput,
  StatusLeitura,
} from "@/lib/types";
import { DEMO_MODE } from "@/lib/demo";

export interface FormState {
  error?: string;
}

const ERRO_DEMO =
  "Modo demonstração: cadastro desativado. Configure o Supabase e desligue NEXT_PUBLIC_DEMO_MODE para salvar livros.";

const STATUS_VALIDOS: StatusLeitura[] = [
  "nao_lido",
  "lendo",
  "lido",
  "abandonado",
];
const LOCAL_VALIDOS: Localizacao[] = ["na_estante", "emprestado"];
const FORMATO_VALIDOS: Formato[] = ["fisico", "kindle"];

function txt(fd: FormData, k: string): string | null {
  const v = fd.get(k);
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t === "" ? null : t;
}
function num(fd: FormData, k: string): number | null {
  const t = txt(fd, k);
  if (t === null) return null;
  const n = Number(t.replace(",", "."));
  return Number.isFinite(n) ? n : null;
}
function int(fd: FormData, k: string): number | null {
  const n = num(fd, k);
  return n === null ? null : Math.trunc(n);
}

/** Lê e valida o FormData, devolvendo o payload ou uma mensagem de erro. */
function parseLivro(fd: FormData): { data?: LivroInput; error?: string } {
  const titulo = txt(fd, "titulo");
  if (!titulo) return { error: "O título é obrigatório." };

  const nota = num(fd, "nota");
  if (nota !== null && (nota < 0 || nota > 5)) {
    return { error: "A nota deve estar entre 0 e 5." };
  }

  const data_inicio = txt(fd, "data_inicio");
  const data_fim = txt(fd, "data_fim");
  if (data_inicio && data_fim && data_fim < data_inicio) {
    return { error: "A data de fim não pode ser anterior à data de início." };
  }

  const status = (txt(fd, "status_leitura") ?? "nao_lido") as StatusLeitura;
  const localizacao = (txt(fd, "localizacao") ?? "na_estante") as Localizacao;
  const formato = (txt(fd, "formato") ?? "fisico") as Formato;
  if (!STATUS_VALIDOS.includes(status)) return { error: "Status inválido." };
  if (!LOCAL_VALIDOS.includes(localizacao))
    return { error: "Localização inválida." };
  if (!FORMATO_VALIDOS.includes(formato)) return { error: "Formato inválido." };

  return {
    data: {
      titulo,
      autor: txt(fd, "autor"),
      editora: txt(fd, "editora"),
      serie: txt(fd, "serie"),
      ordem_serie: int(fd, "ordem_serie"),
      genero: txt(fd, "genero"),
      num_paginas: int(fd, "num_paginas"),
      ano: int(fd, "ano"),
      valor_original: num(fd, "valor_original"),
      valor_pago: num(fd, "valor_pago"),
      capa_url: txt(fd, "capa_url"),
      formato,
      status_leitura: status,
      localizacao,
      data_inicio,
      data_fim,
      nota,
      favorito: fd.get("favorito") === "on",
    },
  };
}

/**
 * Faz upload da capa (se houver arquivo no campo "capa_arquivo") para o
 * bucket "capas", na pasta do usuário. Retorna a URL pública ou null.
 */
async function uploadCapaSeHouver(
  fd: FormData,
  userId: string
): Promise<string | null> {
  const arquivo = fd.get("capa_arquivo");
  if (!(arquivo instanceof File) || arquivo.size === 0) return null;

  const supabase = await createClient();
  const ext = (arquivo.name.split(".").pop() || "jpg").toLowerCase();
  const nome = `${userId}/${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage
    .from("capas")
    .upload(nome, arquivo, {
      contentType: arquivo.type || "image/jpeg",
      upsert: false,
    });
  if (error) throw new Error(`Falha no upload da capa: ${error.message}`);

  const { data } = supabase.storage.from("capas").getPublicUrl(nome);
  return data.publicUrl;
}

export async function criarLivro(
  _prev: FormState,
  fd: FormData
): Promise<FormState> {
  if (DEMO_MODE) return { error: ERRO_DEMO };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sessão expirada. Faça login novamente." };

  const { data, error } = parseLivro(fd);
  if (error || !data) return { error: error ?? "Dados inválidos." };

  let capaUpload: string | null = null;
  try {
    capaUpload = await uploadCapaSeHouver(fd, user.id);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Erro no upload." };
  }

  const { error: dbError } = await supabase.from("livros").insert({
    ...data,
    capa_url: capaUpload ?? data.capa_url,
    user_id: user.id,
  });
  if (dbError) return { error: dbError.message };

  revalidatePath("/");
  redirect("/");
}

export async function atualizarLivro(
  id: string,
  _prev: FormState,
  fd: FormData
): Promise<FormState> {
  if (DEMO_MODE) return { error: ERRO_DEMO };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sessão expirada. Faça login novamente." };

  const { data, error } = parseLivro(fd);
  if (error || !data) return { error: error ?? "Dados inválidos." };

  let capaUpload: string | null = null;
  try {
    capaUpload = await uploadCapaSeHouver(fd, user.id);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Erro no upload." };
  }

  const { error: dbError } = await supabase
    .from("livros")
    .update({
      ...data,
      // só sobrescreve a capa se subiu arquivo novo; senão mantém o que veio no form
      capa_url: capaUpload ?? data.capa_url,
    })
    .eq("id", id);
  if (dbError) return { error: dbError.message };

  revalidatePath("/");
  revalidatePath(`/livros/${id}`);
  redirect(`/livros/${id}`);
}

export async function excluirLivro(id: string): Promise<void> {
  if (DEMO_MODE) redirect(`/livros/${id}`);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  await supabase.from("livros").delete().eq("id", id);
  revalidatePath("/");
  redirect("/");
}
