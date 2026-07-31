import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";
import { createClient } from "@/lib/supabase";
import AdminUsuarios from "@/components/AdminUsuarios";
import type { Usuario } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const claims = token ? await verifySessionToken(token) : null;

  // O proxy já bloqueia esta rota para quem não é admin; isto é uma segunda
  // camada de defesa caso a página seja alcançada de outra forma.
  if (!claims || !token) redirect("/login");
  if (claims.nivel_acesso !== "admin") redirect("/");

  const supabase = createClient(token);
  const { data, error } = await supabase
    .from("usuarios")
    .select("id, usuario, nome_exibicao, nivel_acesso, ativo, criado_em, criado_por")
    .order("criado_em", { ascending: true });

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-5xl flex-col gap-1 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">
              Prefeitura de Sorocaba · Secretaria do Meio Ambiente e Sustentabilidade
            </p>
            <h1 className="font-serif text-2xl font-semibold text-foreground">
              Administração de usuários
            </h1>
          </div>
          <Link
            href="/"
            className="rounded-sm border border-border px-3 py-1.5 text-xs font-semibold text-foreground-muted hover:border-accent hover:text-accent"
          >
            ← Voltar ao painel
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 px-4 py-6">
        <AdminUsuarios
          initialUsuarios={(data as Usuario[]) ?? []}
          erroInicial={error?.message}
          idSessao={claims.sub}
        />
      </main>
    </div>
  );
}
