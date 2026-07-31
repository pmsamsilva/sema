import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createServiceRoleClient } from "@/lib/supabase-admin";
import { SESSION_COOKIE, SESSION_COOKIE_MAX_AGE, signSessionToken } from "@/lib/session";
import type { NivelAcesso } from "@/lib/types";

interface UsuarioRow {
  id: string;
  usuario: string;
  senha_hash: string;
  nome_exibicao: string;
  nivel_acesso: NivelAcesso;
  ativo: boolean;
}

export async function POST(request: NextRequest) {
  const { usuario, senha } = await request.json();

  if (typeof usuario !== "string" || typeof senha !== "string" || !usuario || !senha) {
    return NextResponse.json(
      { error: "Informe usuário e senha." },
      { status: 400 }
    );
  }

  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("usuarios")
    .select("id, usuario, senha_hash, nome_exibicao, nivel_acesso, ativo")
    .eq("usuario", usuario.trim())
    .maybeSingle<UsuarioRow>();

  if (error) {
    console.error("Falha ao consultar usuário:", error.message);
    return NextResponse.json(
      { error: "Não foi possível validar o login. Tente novamente." },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "Usuário ou senha inválidos." },
      { status: 401 }
    );
  }

  if (!data.ativo) {
    return NextResponse.json(
      { error: "Usuário desativado. Fale com um administrador." },
      { status: 401 }
    );
  }

  const senhaValida = await bcrypt.compare(senha, data.senha_hash);
  if (!senhaValida) {
    return NextResponse.json(
      { error: "Usuário ou senha inválidos." },
      { status: 401 }
    );
  }

  const token = await signSessionToken({
    sub: data.id,
    usuario: data.usuario,
    nome_exibicao: data.nome_exibicao,
    nivel_acesso: data.nivel_acesso,
  });

  const response = NextResponse.json({
    ok: true,
    nome_exibicao: data.nome_exibicao,
    nivel_acesso: data.nivel_acesso,
  });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_COOKIE_MAX_AGE,
  });
  return response;
}
