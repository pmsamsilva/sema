import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, verifySessionToken, type SessionClaims } from "./session";

export interface AdminAuth {
  claims: SessionClaims;
  token: string;
}

/**
 * Confere que a requisição vem de um administrador autenticado. Isto é só a
 * primeira barreira (permite responder 401/403 com uma mensagem clara) — a
 * segunda e definitiva é a política de RLS em "usuarios", que também exige
 * nivel_acesso = 'admin' para inserir/atualizar linhas.
 */
export async function requireAdmin(
  request: NextRequest
): Promise<AdminAuth | NextResponse> {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const claims = token ? await verifySessionToken(token) : null;

  if (!claims || !token) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }
  if (claims.nivel_acesso !== "admin") {
    return NextResponse.json(
      { error: "Apenas administradores podem gerenciar usuários." },
      { status: 403 }
    );
  }
  return { claims, token };
}
