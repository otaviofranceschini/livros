export type Formato = "fisico" | "kindle";
export type StatusLeitura = "nao_lido" | "lendo" | "lido" | "abandonado";
export type Localizacao = "na_estante" | "emprestado";

export type Livro = {
  id: string;
  user_id: string;
  titulo: string;
  autor: string | null;
  editora: string | null;
  serie: string | null;
  ordem_serie: number | null;
  genero: string | null;
  num_paginas: number | null;
  ano: number | null;
  valor_original: number | null;
  valor_pago: number | null;
  capa_url: string | null;
  formato: Formato;
  status_leitura: StatusLeitura;
  localizacao: Localizacao;
  data_inicio: string | null; // ISO date (YYYY-MM-DD)
  data_fim: string | null;
  nota: number | null;
  favorito: boolean;
  created_at: string;
};

/** Campos editáveis via formulário (sem id/user_id/created_at). */
export type LivroInput = Omit<Livro, "id" | "user_id" | "created_at">;

/** Tipagem do banco no formato esperado pelo supabase-js. */
export type Database = {
  public: {
    Tables: {
      livros: {
        Row: Livro;
        Insert: Omit<Livro, "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Omit<Livro, "id" | "user_id" | "created_at">>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: {
      formato_livro: Formato;
      status_leitura: StatusLeitura;
      localizacao_livro: Localizacao;
    };
    CompositeTypes: { [_ in never]: never };
  };
};
