import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { requireAdmin } from "@/lib/api-auth";
import { createClient } from "@/lib/supabase";
import { NIVEIS_ACESSO } from "@/lib/types";

const USUARIO_COLUNAS =
  "id, usuario, nome_exibicao, nivel_acesso, ativo, criado_em, criado_por";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(request);
  if (auth instanceof NextResponse) return auth;

  const { id } = await params;
  const body = await request.json();
  const updates: Record<string, unknown> = {};

  if (body.nivel_acesso !== undefined) {
    if (!NIVEIS_ACESSO.includes(body.nivel_acesso)) {
      return NextResponse.json(
        { error: "Nível de acesso inválido." },
        { status: 400 }
      );
    }
    updates.nivel_acesso = body.nivel_acesso;
  }

  if (body.ativo !== undefined) {
    if (id === auth.claims.sub && body.ativo === false) {
      return NextResponse.json(
        { error: "Você não pode desativar sua própria conta." },
        { status: 400 }
      );
    }
    updates.ativo = Boolean(body.ativo);
  }

  if (body.nova_senha !== undefined) {
    if (typeof body.nova_senha !== "string" || body.nova_senha.length < 6) {
      return NextResponse.json(
        { error: "A senha precisa ter pelo menos 6 caracteres." },
        { status: 400 }
      );
    }
    updates.senha_hash = await bcrypt.hash(body.nova_senha, 10);
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "Nada para atualizar." }, { status: 400 });
  }

  const supabase = createClient(auth.token);
  const { data, error } = await supabase
    .from("usuarios")
    .update(updates)
    .eq("id", id)
    .select(USUARIO_COLUNAS)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ usuario: data });
}
