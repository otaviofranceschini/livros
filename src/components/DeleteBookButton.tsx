"use client";

import { useState, useTransition } from "react";
import { excluirLivro } from "@/actions/livros";

export default function DeleteBookButton({ id }: { id: string }) {
  const [confirmando, setConfirmando] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!confirmando) {
    return (
      <button
        type="button"
        onClick={() => setConfirmando(true)}
        className="btn-secondary text-status-abandonado"
      >
        Excluir
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-ink-soft">Confirmar?</span>
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => excluirLivro(id))}
        className="btn px-3 py-1.5 bg-status-abandonado text-white hover:opacity-90"
      >
        {pending ? "Excluindo…" : "Sim, excluir"}
      </button>
      <button
        type="button"
        onClick={() => setConfirmando(false)}
        className="btn-ghost px-3 py-1.5"
      >
        Cancelar
      </button>
    </div>
  );
}
