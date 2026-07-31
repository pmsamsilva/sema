import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase";
import Dashboard from "@/components/Dashboard";
import type { Processo, SessaoUsuario } from "@/lib/types";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function Home() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const claims = token ? await verifySessionToken(token) : null;

  // O proxy já bloqueia esta rota sem sessão válida; isto é só uma segunda
  // camada de defesa caso a página seja alcançada de outra forma.
  if (!claims || !token) {
    redirect("/login");
  }

  const sessao: SessaoUsuario = {
    token,
    id: claims.sub,
    usuario: claims.usuario,
    nome_exibicao: claims.nome_exibicao,
    nivel_acesso: claims.nivel_acesso,
  };

  const supabase = createClient(token);
  const { data, error } = await supabase
    .from("processos")
    .select("*")
    .order("prioridade", { ascending: true })
    .order("grupo_despesa", { ascending: true });

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background p-8">
        <div className="max-w-md rounded-sm border border-border bg-surface p-6 text-sm text-foreground">
          <p className="font-semibold text-prioridade-alta">
            Não foi possível carregar os dados do Supabase.
          </p>
          <p className="mt-2 text-foreground-muted">{error.message}</p>
          <p className="mt-2 text-foreground-muted">
            Verifique se as variáveis NEXT_PUBLIC_SUPABASE_URL,
            NEXT_PUBLIC_SUPABASE_ANON_KEY e SUPABASE_JWT_SECRET estão
            configuradas e se as migrações em supabase/migrations foram
            executadas.
          </p>
        </div>
      </main>
    );
  }

  return <Dashboard initialProcessos={(data as Processo[]) ?? []} sessao={sessao} />;
}
