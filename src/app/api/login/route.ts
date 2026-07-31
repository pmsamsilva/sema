import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, getExpectedSessionToken } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const { password } = await request.json();
  const validPassword = process.env.ACCESS_PASSWORD;

  if (!validPassword || password !== validPassword) {
    return NextResponse.json({ error: "Senha incorreta." }, { status: 401 });
  }

  const token = await getExpectedSessionToken();
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 180, // 180 dias
  });
  return response;
}
