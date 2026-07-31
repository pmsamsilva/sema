"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.error ?? "Senha incorreta.");
        setLoading(false);
        return;
      }

      router.replace("/");
      router.refresh();
    } catch {
      setError("Não foi possível validar a senha. Tente novamente.");
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm rounded-sm border border-border bg-surface p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">
          Prefeitura de Sorocaba
        </p>
        <h1 className="mt-1 font-serif text-2xl font-semibold text-foreground">
          Painel de Contratações — SEMA
        </h1>
        <p className="mt-2 text-sm text-foreground-muted">
          Acompanhamento de processos de contratação e licitação. Informe a
          senha de acesso para continuar.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3">
          <label className="text-sm font-medium text-foreground" htmlFor="password">
            Senha de acesso
          </label>
          <input
            id="password"
            type="password"
            autoFocus
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-sm border border-border bg-white px-3 py-2 text-sm text-foreground outline-none focus:border-accent"
            placeholder="••••••••"
          />

          {error && (
            <p className="text-sm text-prioridade-alta" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 rounded-sm bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#243a63] disabled:opacity-60"
          >
            {loading ? "Entrando…" : "Entrar"}
          </button>
        </form>
      </div>
    </main>
  );
}
