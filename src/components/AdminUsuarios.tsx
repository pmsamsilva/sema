"use client";

import { useState, type FormEvent } from "react";
import {
  NIVEIS_ACESSO,
  NIVEL_ACESSO_LABELS,
  type NivelAcesso,
  type Usuario,
} from "@/lib/types";
import { formatDateTime } from "@/lib/format";

function gerarSenhaAleatoria(tamanho = 10): string {
  const alfabeto = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const valores = new Uint32Array(tamanho);
  crypto.getRandomValues(valores);
  return Array.from(valores, (v) => alfabeto[v % alfabeto.length]).join("");
}

async function chamarApi(url: string, options: RequestInit) {
  const res = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(body.error ?? "Não foi possível completar a operação.");
  }
  return body;
}

export default function AdminUsuarios({
  initialUsuarios,
  erroInicial,
  idSessao,
}: {
  initialUsuarios: Usuario[];
  erroInicial?: string;
  idSessao: string;
}) {
  const [usuarios, setUsuarios] = useState<Usuario[]>(initialUsuarios);
  const [erro, setErro] = useState<string | null>(erroInicial ?? null);
  const [mostrarFormCriacao, setMostrarFormCriacao] = useState(false);

  async function atualizarUsuario(id: string, patch: Record<string, unknown>) {
    setErro(null);
    try {
      const body = await chamarApi(`/api/admin/usuarios/${id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      setUsuarios((atual) => atual.map((u) => (u.id === id ? body.usuario : u)));
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao atualizar usuário.");
    }
  }

  async function criarUsuario(payload: {
    usuario: string;
    senha: string;
    nome_exibicao: string;
    nivel_acesso: NivelAcesso;
  }) {
    const body = await chamarApi("/api/admin/usuarios", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    setUsuarios((atual) => [...atual, body.usuario]);
    setMostrarFormCriacao(false);
  }

  return (
    <div className="flex flex-col gap-4">
      {erro && (
        <div
          role="alert"
          className="rounded-sm border border-prioridade-alta bg-prioridade-alta-bg px-3 py-2 text-sm text-prioridade-alta"
        >
          {erro}
        </div>
      )}

      <div className="flex items-center justify-between">
        <p className="text-sm text-foreground-muted">
          {usuarios.length} usuário{usuarios.length === 1 ? "" : "s"} cadastrado
          {usuarios.length === 1 ? "" : "s"}
        </p>
        <button
          type="button"
          onClick={() => setMostrarFormCriacao((v) => !v)}
          className="rounded-sm bg-accent px-3 py-1.5 text-sm font-semibold text-white hover:bg-[#243a63]"
        >
          {mostrarFormCriacao ? "Cancelar" : "Novo usuário"}
        </button>
      </div>

      {mostrarFormCriacao && (
        <FormularioNovoUsuario
          onCancel={() => setMostrarFormCriacao(false)}
          onCreate={criarUsuario}
        />
      )}

      <div className="overflow-x-auto rounded-sm border border-border bg-surface">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-[11px] font-semibold uppercase tracking-wide text-foreground-muted">
              <th className="px-4 py-2">Usuário</th>
              <th className="px-4 py-2">Nome de exibição</th>
              <th className="px-4 py-2">Nível de acesso</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2">Criado em</th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <LinhaUsuario
                key={u.id}
                usuario={u}
                isSelf={u.id === idSessao}
                onUpdate={(patch) => atualizarUsuario(u.id, patch)}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function FormularioNovoUsuario({
  onCancel,
  onCreate,
}: {
  onCancel: () => void;
  onCreate: (payload: {
    usuario: string;
    senha: string;
    nome_exibicao: string;
    nivel_acesso: NivelAcesso;
  }) => Promise<void>;
}) {
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState(() => gerarSenhaAleatoria());
  const [nomeExibicao, setNomeExibicao] = useState("");
  const [nivelAcesso, setNivelAcesso] = useState<NivelAcesso>("visualizacao");
  const [enviando, setEnviando] = useState(false);
  const [erroLocal, setErroLocal] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setErroLocal(null);
    try {
      await onCreate({ usuario, senha, nome_exibicao: nomeExibicao, nivel_acesso: nivelAcesso });
    } catch (err) {
      setErroLocal(err instanceof Error ? err.message : "Falha ao criar usuário.");
    } finally {
      setEnviando(false);
    }
  }

  async function copiarSenha() {
    await navigator.clipboard.writeText(senha);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 1500);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 gap-3 rounded-sm border border-border bg-surface p-4 sm:grid-cols-2"
    >
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-foreground-muted">
          Nome de usuário
        </label>
        <input
          type="text"
          required
          value={usuario}
          onChange={(e) => setUsuario(e.target.value)}
          className="input"
          placeholder="usuario"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-foreground-muted">
          Nome de exibição
        </label>
        <input
          type="text"
          required
          value={nomeExibicao}
          onChange={(e) => setNomeExibicao(e.target.value)}
          className="input"
          placeholder="Nome exibido no painel"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-foreground-muted">
          Senha inicial
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            required
            minLength={6}
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            className="input flex-1"
          />
          <button
            type="button"
            onClick={() => setSenha(gerarSenhaAleatoria())}
            className="shrink-0 rounded-sm border border-border px-2 py-1.5 text-xs font-semibold text-foreground-muted hover:border-accent hover:text-accent"
          >
            Gerar
          </button>
          <button
            type="button"
            onClick={copiarSenha}
            className="shrink-0 rounded-sm border border-border px-2 py-1.5 text-xs font-semibold text-foreground-muted hover:border-accent hover:text-accent"
          >
            {copiado ? "Copiado!" : "Copiar"}
          </button>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-foreground-muted">
          Nível de acesso
        </label>
        <select
          value={nivelAcesso}
          onChange={(e) => setNivelAcesso(e.target.value as NivelAcesso)}
          className="input"
        >
          {NIVEIS_ACESSO.map((n) => (
            <option key={n} value={n}>
              {NIVEL_ACESSO_LABELS[n]}
            </option>
          ))}
        </select>
      </div>

      {erroLocal && (
        <p className="text-sm text-prioridade-alta sm:col-span-2" role="alert">
          {erroLocal}
        </p>
      )}

      <div className="flex justify-end gap-2 sm:col-span-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-sm border border-border px-3 py-1.5 text-sm font-semibold text-foreground-muted hover:border-accent hover:text-accent"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={enviando}
          className="rounded-sm bg-accent px-3 py-1.5 text-sm font-semibold text-white hover:bg-[#243a63] disabled:opacity-60"
        >
          {enviando ? "Criando…" : "Criar usuário"}
        </button>
      </div>
    </form>
  );
}

function LinhaUsuario({
  usuario,
  isSelf,
  onUpdate,
}: {
  usuario: Usuario;
  isSelf: boolean;
  onUpdate: (patch: Record<string, unknown>) => Promise<void>;
}) {
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [novaSenha, setNovaSenha] = useState(() => gerarSenhaAleatoria());
  const [salvandoSenha, setSalvandoSenha] = useState(false);
  const [copiado, setCopiado] = useState(false);

  async function copiarSenha() {
    await navigator.clipboard.writeText(novaSenha);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 1500);
  }

  async function salvarNovaSenha() {
    setSalvandoSenha(true);
    await onUpdate({ nova_senha: novaSenha });
    setSalvandoSenha(false);
    setMostrarSenha(false);
    setNovaSenha(gerarSenhaAleatoria());
  }

  return (
    <>
      <tr className="border-b border-border last:border-b-0">
        <td className="px-4 py-2.5 font-medium text-foreground">
          {usuario.usuario}
          {isSelf && <span className="ml-1.5 text-xs text-foreground-muted">(você)</span>}
        </td>
        <td className="px-4 py-2.5 text-foreground">{usuario.nome_exibicao}</td>
        <td className="px-4 py-2.5">
          <select
            value={usuario.nivel_acesso}
            onChange={(e) => onUpdate({ nivel_acesso: e.target.value })}
            className="input"
          >
            {NIVEIS_ACESSO.map((n) => (
              <option key={n} value={n}>
                {NIVEL_ACESSO_LABELS[n]}
              </option>
            ))}
          </select>
        </td>
        <td className="px-4 py-2.5">
          <span
            className={`inline-block rounded-sm px-2 py-0.5 text-xs font-semibold ${
              usuario.ativo
                ? "bg-prioridade-baixa-bg text-prioridade-baixa"
                : "bg-prioridade-alta-bg text-prioridade-alta"
            }`}
          >
            {usuario.ativo ? "Ativo" : "Inativo"}
          </span>
        </td>
        <td className="px-4 py-2.5 text-xs text-foreground-muted">
          {formatDateTime(usuario.criado_em)}
        </td>
        <td className="px-4 py-2.5">
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setMostrarSenha((v) => !v)}
              className="rounded-sm border border-border px-2 py-1 text-xs font-semibold text-foreground-muted hover:border-accent hover:text-accent"
            >
              Redefinir senha
            </button>
            <button
              type="button"
              disabled={isSelf && usuario.ativo}
              title={isSelf && usuario.ativo ? "Você não pode desativar sua própria conta" : undefined}
              onClick={() => onUpdate({ ativo: !usuario.ativo })}
              className="rounded-sm border border-border px-2 py-1 text-xs font-semibold text-foreground-muted hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-50"
            >
              {usuario.ativo ? "Desativar" : "Reativar"}
            </button>
          </div>
        </td>
      </tr>
      {mostrarSenha && (
        <tr className="border-b border-border bg-[#fafbfc] last:border-b-0">
          <td colSpan={6} className="px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-foreground-muted">
                Nova senha para {usuario.nome_exibicao}
              </label>
              <input
                type="text"
                minLength={6}
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                className="input w-auto flex-1 min-w-[160px]"
              />
              <button
                type="button"
                onClick={() => setNovaSenha(gerarSenhaAleatoria())}
                className="rounded-sm border border-border px-2 py-1.5 text-xs font-semibold text-foreground-muted hover:border-accent hover:text-accent"
              >
                Gerar
              </button>
              <button
                type="button"
                onClick={copiarSenha}
                className="rounded-sm border border-border px-2 py-1.5 text-xs font-semibold text-foreground-muted hover:border-accent hover:text-accent"
              >
                {copiado ? "Copiado!" : "Copiar"}
              </button>
              <button
                type="button"
                disabled={salvandoSenha || novaSenha.length < 6}
                onClick={salvarNovaSenha}
                className="rounded-sm bg-accent px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#243a63] disabled:opacity-60"
              >
                {salvandoSenha ? "Salvando…" : "Salvar nova senha"}
              </button>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
