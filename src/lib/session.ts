import { SignJWT, jwtVerify } from "jose";
import type { NivelAcesso } from "./types";

export const SESSION_COOKIE = "sema_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7; // 7 dias

export interface SessionClaims {
  sub: string; // usuarios.id
  usuario: string;
  nome_exibicao: string;
  nivel_acesso: NivelAcesso;
  role: "authenticated";
}

function getSecretKey(): Uint8Array {
  const secret = process.env.SUPABASE_JWT_SECRET;
  if (!secret) {
    throw new Error(
      "SUPABASE_JWT_SECRET não configurada. Copie o \"JWT Secret\" do seu projeto Supabase (Project Settings → API → JWT Settings)."
    );
  }
  return new TextEncoder().encode(secret);
}

/**
 * Assina um token de sessão. Usamos o mesmo segredo (HS256) que o
 * PostgREST/Realtime do Supabase usam para validar requisições — por isso o
 * Postgres consegue ler `auth.uid()`, `auth.role()` e `auth.jwt()` a partir
 * desse token nas políticas de RLS, sem depender do Supabase Auth.
 */
export async function signSessionToken(
  claims: Omit<SessionClaims, "role">
): Promise<string> {
  return new SignJWT({ ...claims, role: "authenticated" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .setSubject(claims.sub)
    .sign(getSecretKey());
}

export async function verifySessionToken(
  token: string
): Promise<SessionClaims | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      typeof payload.usuario !== "string" ||
      typeof payload.nome_exibicao !== "string" ||
      typeof payload.nivel_acesso !== "string" ||
      typeof payload.sub !== "string"
    ) {
      return null;
    }
    return {
      sub: payload.sub,
      usuario: payload.usuario,
      nome_exibicao: payload.nome_exibicao,
      nivel_acesso: payload.nivel_acesso as NivelAcesso,
      role: "authenticated",
    };
  } catch {
    return null;
  }
}

export const SESSION_COOKIE_MAX_AGE = SESSION_DURATION_SECONDS;
