import { createClient } from "@/lib/supabase";
import Dashboard from "@/components/Dashboard";
import type { Processo } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function Home() {
  const supabase = createClient();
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
            Verifique se as variáveis NEXT_PUBLIC_SUPABASE_URL e
            NEXT_PUBLIC_SUPABASE_ANON_KEY estão configuradas e se a tabela
            &quot;processos&quot; foi criada (veja supabase/schema.sql).
          </p>
        </div>
      </main>
    );
  }

  return <Dashboard initialProcessos={(data as Processo[]) ?? []} />;
}
