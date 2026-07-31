"use client";

import { ETAPAS, MODALIDADES_TRAMITE, PRIORIDADES } from "@/lib/types";
import type { PrazoSituacao } from "@/lib/prazos";

export interface FiltersState {
  grupo: string;
  prioridade: string;
  etapa: string;
  busca: string;
  modalidade: string;
  statusPrazo: string;
}

const OPCOES_STATUS_PRAZO: { value: PrazoSituacao; label: string }[] = [
  { value: "dentro_prazo", label: "Dentro do prazo" },
  { value: "vencendo", label: "Vencendo" },
  { value: "vencido", label: "Vencido" },
];

export const EMPTY_FILTERS: FiltersState = {
  grupo: "",
  prioridade: "",
  etapa: "",
  busca: "",
  modalidade: "",
  statusPrazo: "",
};

export default function Filters({
  grupos,
  filters,
  onChange,
}: {
  grupos: string[];
  filters: FiltersState;
  onChange: (filters: FiltersState) => void;
}) {
  const temFiltroAtivo =
    filters.grupo ||
    filters.prioridade ||
    filters.etapa ||
    filters.busca ||
    filters.modalidade ||
    filters.statusPrazo;

  return (
    <div className="flex flex-col gap-3 rounded-sm border border-border bg-surface p-3 sm:flex-row sm:flex-wrap sm:items-center">
      <input
        type="text"
        placeholder="Buscar por objeto…"
        value={filters.busca}
        onChange={(e) => onChange({ ...filters, busca: e.target.value })}
        className="min-w-[220px] flex-1 rounded-sm border border-border bg-white px-3 py-1.5 text-sm text-foreground outline-none focus:border-accent"
      />

      <select
        value={filters.grupo}
        onChange={(e) => onChange({ ...filters, grupo: e.target.value })}
        className="rounded-sm border border-border bg-white px-2.5 py-1.5 text-sm text-foreground outline-none focus:border-accent"
      >
        <option value="">Todos os grupos</option>
        {grupos.map((g) => (
          <option key={g} value={g}>
            {g}
          </option>
        ))}
      </select>

      <select
        value={filters.prioridade}
        onChange={(e) => onChange({ ...filters, prioridade: e.target.value })}
        className="rounded-sm border border-border bg-white px-2.5 py-1.5 text-sm text-foreground outline-none focus:border-accent"
      >
        <option value="">Todas as prioridades</option>
        {PRIORIDADES.map((p) => (
          <option key={p} value={p}>
            {p}
          </option>
        ))}
      </select>

      <select
        value={filters.etapa}
        onChange={(e) => onChange({ ...filters, etapa: e.target.value })}
        className="rounded-sm border border-border bg-white px-2.5 py-1.5 text-sm text-foreground outline-none focus:border-accent"
      >
        <option value="">Todas as etapas</option>
        {ETAPAS.map((label, idx) => (
          <option key={label} value={idx}>
            {idx + 1}. {label}
          </option>
        ))}
      </select>

      <select
        value={filters.modalidade}
        onChange={(e) => onChange({ ...filters, modalidade: e.target.value })}
        className="rounded-sm border border-border bg-white px-2.5 py-1.5 text-sm text-foreground outline-none focus:border-accent"
      >
        <option value="">Todas as modalidades de trâmite</option>
        {MODALIDADES_TRAMITE.map((m) => (
          <option key={m} value={m}>
            {m}
          </option>
        ))}
      </select>

      <select
        value={filters.statusPrazo}
        onChange={(e) => onChange({ ...filters, statusPrazo: e.target.value })}
        className="rounded-sm border border-border bg-white px-2.5 py-1.5 text-sm text-foreground outline-none focus:border-accent"
      >
        <option value="">Todos os prazos SEAD</option>
        {OPCOES_STATUS_PRAZO.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>

      {temFiltroAtivo && (
        <button
          type="button"
          onClick={() => onChange(EMPTY_FILTERS)}
          className="text-sm font-medium text-accent underline-offset-2 hover:underline"
        >
          Limpar filtros
        </button>
      )}
    </div>
  );
}
