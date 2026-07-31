"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase";
import type { Processo, ProcessoUpdate, SessaoUsuario } from "@/lib/types";
import { calcularStatusPrazo } from "@/lib/prazos";
import SummaryCards from "./SummaryCards";
import Filters, { EMPTY_FILTERS, type FiltersState } from "./Filters";
import ProcessRow from "./ProcessRow";

export default function Dashboard({
  initialProcessos,
  sessao,
}: {
  initialProcessos: Processo[];
  sessao: SessaoUsuario;
}) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(sessao.token), [sessao.token]);
  const [processos, setProcessos] = useState<Processo[]>(initialProcessos);
  const [filters, setFilters] = useState<FiltersState>(EMPTY_FILTERS);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const podeEditar = sessao.nivel_acesso === "admin" || sessao.nivel_acesso === "edicao";

  useEffect(() => {
    const channel = supabase
      .channel("processos-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "processos" },
        (payload) => {
          setProcessos((current) => {
            if (payload.eventType === "DELETE") {
              const oldId = (payload.old as { id: string }).id;
              return current.filter((p) => p.id !== oldId);
            }
            const row = payload.new as Processo;
            const exists = current.some((p) => p.id === row.id);
            if (exists) {
              return current.map((p) => (p.id === row.id ? row : p));
            }
            return [...current, row];
          });
        }
      )
      .subscribe((status) => {
        setConnected(status === "SUBSCRIBED");
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  async function handleUpdate(id: string, patch: ProcessoUpdate) {
    if (!podeEditar) return;
    setProcessos((current) =>
      current.map((p) => (p.id === id ? { ...p, ...patch } : p))
    );
    const { error } = await supabase.from("processos").update(patch).eq("id", id);
    if (error) {
      console.error("Falha ao salvar alteração:", error.message);
    }
  }

  async function handleLogout() {
    await fetch("/api/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  const grupos = useMemo(
    () => Array.from(new Set(processos.map((p) => p.grupo_despesa))).sort(),
    [processos]
  );

  const filtered = useMemo(() => {
    const busca = filters.busca.trim().toLowerCase();
    const hoje = new Date();
    return processos.filter((p) => {
      if (filters.grupo && p.grupo_despesa !== filters.grupo) return false;
      if (filters.prioridade && p.prioridade !== filters.prioridade) return false;
      if (filters.etapa !== "" && p.etapa_idx !== Number(filters.etapa)) return false;
      if (filters.modalidade && p.modalidade_tramite !== filters.modalidade) return false;
      if (filters.statusPrazo) {
        if (!p.data_provocacao || !p.categoria_prazo) return false;
        const status = calcularStatusPrazo(p.data_provocacao, p.categoria_prazo, hoje);
        if (status.situacao !== filters.statusPrazo) return false;
      }
      if (busca && !p.objeto.toLowerCase().includes(busca)) return false;
      return true;
    });
  }, [processos, filters]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">
              Prefeitura de Sorocaba · Secretaria do Meio Ambiente e Sustentabilidade
            </p>
            <h1 className="font-serif text-2xl font-semibold text-foreground">
              Painel de Contratações e Licitações
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-xs text-foreground-muted">
              <span
                className={`h-2 w-2 rounded-full ${connected ? "bg-prioridade-baixa" : "bg-[#c3c9d4]"}`}
              />
              {connected ? "Atualização em tempo real ativa" : "Conectando…"}
            </span>
            <span className="text-xs text-foreground-muted">
              <span className="font-semibold text-foreground">{sessao.nome_exibicao}</span>
              {sessao.nivel_acesso === "visualizacao" && " · somente leitura"}
            </span>
            {sessao.nivel_acesso === "admin" && (
              <Link
                href="/admin"
                className="rounded-sm border border-border px-3 py-1.5 text-xs font-semibold text-foreground-muted hover:border-accent hover:text-accent"
              >
                Usuários
              </Link>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-sm border border-border px-3 py-1.5 text-xs font-semibold text-foreground-muted hover:border-accent hover:text-accent"
            >
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 py-6">
        <SummaryCards processos={processos} />

        <Filters grupos={grupos} filters={filters} onChange={setFilters} />

        <div className="rounded-sm border border-border bg-surface">
          <div className="hidden grid-cols-12 gap-3 border-b border-border px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-foreground-muted sm:grid">
            <div className="col-span-2">Grupo de despesa</div>
            <div className="col-span-3">Objeto</div>
            <div className="col-span-2">Valor previsto</div>
            <div className="col-span-2">Etapa atual</div>
            <div className="col-span-2">Prazo SEAD</div>
            <div className="col-span-1" />
          </div>

          {filtered.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-foreground-muted">
              Nenhum processo encontrado com os filtros atuais.
            </p>
          ) : (
            filtered.map((processo) => (
              <ProcessRow
                key={processo.id}
                processo={processo}
                expanded={expandedId === processo.id}
                onToggle={() =>
                  setExpandedId(expandedId === processo.id ? null : processo.id)
                }
                onUpdate={(patch) => handleUpdate(processo.id, patch)}
                somenteLeitura={!podeEditar}
              />
            ))
          )}
        </div>

        <p className="pb-6 text-center text-xs text-foreground-muted">
          {filtered.length} de {processos.length} processos exibidos
        </p>
      </main>
    </div>
  );
}
