"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();

  const [modo, setModo] = useState<"entrar" | "cadastrar">("entrar");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setMsg(null);
    setCarregando(true);

    // Cliente criado sob demanda: evita ler as env vars durante o prerender.
    const supabase = createClient();

    if (modo === "entrar") {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password: senha,
      });
      if (error) {
        setErro(error.message);
        setCarregando(false);
        return;
      }
      router.push("/");
      router.refresh();
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password: senha,
      });
      if (error) {
        setErro(error.message);
        setCarregando(false);
        return;
      }
      setMsg(
        "Conta criada! Se a confirmação por e-mail estiver ativa, confirme pelo link enviado. Caso contrário, já pode entrar."
      );
      setModo("entrar");
      setCarregando(false);
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-paper px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="font-serif text-4xl font-bold tracking-tight text-clay-600">
            Jesse entre livros
          </h1>
          <p className="mt-1 text-sm text-ink-faint">sua estante de leitura</p>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-4 p-6">
          <div>
            <label className="label" htmlFor="email">
              E-mail
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="label" htmlFor="senha">
              Senha
            </label>
            <input
              id="senha"
              type="password"
              autoComplete={
                modo === "entrar" ? "current-password" : "new-password"
              }
              required
              minLength={6}
              className="input"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
            />
          </div>

          {erro && (
            <p className="rounded-lg bg-status-abandonado/10 px-3 py-2 text-sm text-[#a3392c]">
              {erro}
            </p>
          )}
          {msg && (
            <p className="rounded-lg bg-status-lido/10 px-3 py-2 text-sm text-[#256b41]">
              {msg}
            </p>
          )}

          <button
            type="submit"
            disabled={carregando}
            className="btn-primary w-full"
          >
            {carregando
              ? "Aguarde..."
              : modo === "entrar"
                ? "Entrar"
                : "Criar conta"}
          </button>

          <p className="text-center text-sm text-ink-soft">
            {modo === "entrar" ? (
              <>
                Ainda não tem conta?{" "}
                <button
                  type="button"
                  className="font-medium text-clay-600 hover:underline"
                  onClick={() => {
                    setModo("cadastrar");
                    setErro(null);
                  }}
                >
                  Cadastre-se
                </button>
              </>
            ) : (
              <>
                Já tem conta?{" "}
                <button
                  type="button"
                  className="font-medium text-clay-600 hover:underline"
                  onClick={() => {
                    setModo("entrar");
                    setErro(null);
                  }}
                >
                  Entrar
                </button>
              </>
            )}
          </p>
        </form>
      </div>
    </main>
  );
}
