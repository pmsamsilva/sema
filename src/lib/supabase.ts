import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/**
 * Cliente Supabase para uso autenticado (navegador ou servidor). Quando um
 * token de sessão é informado, ele é enviado como Bearer em toda requisição
 * REST e também usado para autenticar o Realtime — é assim que o Postgres
 * enxerga `auth.uid()`/`auth.jwt()` nas políticas de RLS sem usar o Supabase
 * Auth.
 */
export function createClient(accessToken?: string) {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    accessToken ? { accessToken: async () => accessToken } : undefined
  );
}
