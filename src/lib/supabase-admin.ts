import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/**
 * Cliente com a service_role key — ignora RLS. Uso estritamente restrito ao
 * servidor: hoje só a rota de login o utiliza, para localizar o usuário pelo
 * nome de usuário e comparar a senha ANTES de existir qualquer sessão (ou
 * seja, antes de haver um JWT para autenticar a consulta via RLS). Nunca
 * importe este módulo em código que roda no navegador.
 */
export function createServiceRoleClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY não configurada. Copie a \"service_role\" key do seu projeto Supabase (Project Settings → API)."
    );
  }
  return createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { persistSession: false },
  });
}
