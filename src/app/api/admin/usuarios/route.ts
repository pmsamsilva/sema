import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { requireAdmin } from "@/lib/api-auth";
import { createClient } from "@/lib/supabase";
import { NIVEIS_ACESSO } from "@/lib/types";

const USUARIO_COLUNAS =
  "id, usuario, nome_exibicao, nivel_acesso, ativo, criado_em, criado_por";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (auth instanceof NextResponse) return auth;

  const supabase = createClient(auth.token);
  const { data, error } = await supabase
    .from("usuarios")
    .select(USUARIO_COLUNAS)
    .order("criado_em", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ usuarios: data });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (auth instanceof NextResponse) return auth;

  const body = await request.json();
  const usuario = typeof body.usuario === "string" ? body.usuario.trim() : "";
  const senha = typeof body.senha === "string" ? body.senha : "";
  const nomeExibicao =
    typeof body.nome_exibicao === "string" ? body.nome_exibicao.trim() : "";
  const nivelAcesso = body.nivel_acesso;

  if (!usuario || !senha || !nomeExibicao) {
    return NextResponse.json(
      { error: "Preencha usuário, senha e nome de exibição." },
      { status: 400 }
    );
  }
  if (!NIVEIS_ACESSO.includes(nivelAcesso)) {
    return NextResponse.json(
      { error: "Nível de acesso inválido." },
      { status: 400 }
    );
  }
  if (senha.length < 6) {
    return NextResponse.json(
      { error: "A senha precisa ter pelo menos 6 caracteres." },
      { status: 400 }
    );
  }

  const senhaHash = await bcrypt.hash(senha, 10);
  const supabase = createClient(auth.token);
  const { data, error } = await supabase
    .from("usuarios")
    .insert({
      usuario,
      senha_hash: senhaHash,
      nome_exibicao: nomeExibicao,
      nivel_acesso: nivelAcesso,
      criado_por: auth.claims.sub,
    })
    .select(USUARIO_COLUNAS)
    .single();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { error: "Já existe um usuário com esse nome." },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ usuario: data }, { status: 201 });
}
