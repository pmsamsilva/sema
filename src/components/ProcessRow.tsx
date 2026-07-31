"use client";

import {
  ETAPAS,
  FONTES_RECURSO,
  PRIORIDADES,
  type Processo,
  type ProcessoUpdate,
} from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/format";
import ProgressBar from "./ProgressBar";
import PriorityBadge from "./PriorityBadge";
import StepSelector from "./StepSelector";
import { useDraft } from "./DebouncedInput";

export default function ProcessRow({
  processo,
  expanded,
  onToggle,
  onUpdate,
}: {
  processo: Processo;
  expanded: boolean;
  onToggle: () => void;
  onUpdate: (patch: ProcessoUpdate) => void;
}) {
  const numeroSei = useDraft(processo.numero_sei ?? "", (v) =>
    onUpdate({ numero_sei: v || null })
  );
  const linkSei = useDraft(processo.link_sei ?? "", (v) =>
    onUpdate({ link_sei: v || null })
  );
  const seiEtp = useDraft(processo.sei_etp ?? "", (v) =>
    onUpdate({ sei_etp: v || null })
  );
  const seiTr = useDraft(processo.sei_tr ?? "", (v) =>
    onUpdate({ sei_tr: v || null })
  );
  const responsavel = useDraft(processo.responsavel ?? "", (v) =>
    onUpdate({ responsavel: v })
  );
  const observacoes = useDraft(processo.observacoes ?? "", (v) =>
    onUpdate({ observacoes: v || null })
  );

  return (
    <div className="border-b border-border last:border-b-0">
      <button
        type="button"
        onClick={onToggle}
        className="grid w-full grid-cols-12 items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-[#eef0f4]"
      >
        <div className="col-span-12 sm:col-span-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-foreground-muted">
            {processo.grupo_despesa}
          </p>
        </div>

        <div className="col-span-12 sm:col-span-4">
          <p className="truncate text-sm font-medium text-foreground" title={processo.objeto}>
            {processo.objeto}
          </p>
          <div className="mt-1 flex items-center gap-2">
            <PriorityBadge prioridade={processo.prioridade} />
            {processo.link_sei && (
              <a
                href={processo.link_sei}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="text-xs font-semibold text-accent hover:underline"
              >
                SEI ↗
              </a>
            )}
          </div>
        </div>

        <div className="col-span-6 sm:col-span-2">
          <p className="text-sm font-semibold text-foreground">
            {formatCurrency(Number(processo.previsao_valor))}
          </p>
        </div>

        <div className="col-span-6 sm:col-span-3">
          <ProgressBar etapaIdx={processo.etapa_idx} />
          <p className="mt-1 text-xs text-foreground-muted">
            {processo.etapa_idx + 1}. {ETAPAS[processo.etapa_idx]}
          </p>
        </div>

        <div className="col-span-12 flex justify-end sm:col-span-1">
          <span
            className={`text-foreground-muted transition-transform ${expanded ? "rotate-180" : ""}`}
            aria-hidden
          >
            ▾
          </span>
        </div>
      </button>

      {expanded && (
        <div className="grid grid-cols-1 gap-5 border-t border-border bg-[#fafbfc] px-4 py-5 md:grid-cols-2">
          <Field label="Fonte de recurso">
            <select
              value={processo.fonte_recurso}
              onChange={(e) => onUpdate({ fonte_recurso: Number(e.target.value) })}
              className="input"
            >
              {Object.entries(FONTES_RECURSO).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Responsável">
            <input
              type="text"
              className="input"
              value={responsavel.draft}
              onChange={(e) => responsavel.onChange(e.target.value)}
              onBlur={responsavel.onBlur}
            />
          </Field>

          <Field label="Prioridade">
            <select
              value={processo.prioridade}
              onChange={(e) =>
                onUpdate({ prioridade: e.target.value as Processo["prioridade"] })
              }
              className="input"
            >
              {PRIORIDADES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Número do SEI">
            <input
              type="text"
              className="input"
              value={numeroSei.draft}
              onChange={(e) => numeroSei.onChange(e.target.value)}
              onBlur={numeroSei.onBlur}
            />
          </Field>

          <Field label="Link direto do SEI">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="https://sei.sorocaba.sp.gov.br/..."
                className="input flex-1"
                value={linkSei.draft}
                onChange={(e) => linkSei.onChange(e.target.value)}
                onBlur={linkSei.onBlur}
              />
              <a
                href={processo.link_sei ?? "#"}
                target="_blank"
                rel="noreferrer"
                aria-disabled={!processo.link_sei}
                onClick={(e) => {
                  if (!processo.link_sei) e.preventDefault();
                }}
                className={`shrink-0 rounded-sm px-3 py-1.5 text-sm font-semibold ${
                  processo.link_sei
                    ? "bg-accent text-white hover:bg-[#243a63]"
                    : "cursor-not-allowed bg-[#e3e6ec] text-foreground-muted"
                }`}
              >
                Abrir no SEI ↗
              </a>
            </div>
          </Field>

          <Field label="Data de abertura no SEI">
            <input
              type="date"
              className="input"
              value={processo.sei_abertura ?? ""}
              onChange={(e) => onUpdate({ sei_abertura: e.target.value || null })}
            />
            <p className="mt-1 text-xs text-foreground-muted">
              {formatDate(processo.sei_abertura)}
            </p>
          </Field>

          <Field label="Número do ETP">
            <input
              type="text"
              className="input"
              value={seiEtp.draft}
              onChange={(e) => seiEtp.onChange(e.target.value)}
              onBlur={seiEtp.onBlur}
            />
          </Field>

          <Field label="Número do TR">
            <input
              type="text"
              className="input"
              value={seiTr.draft}
              onChange={(e) => seiTr.onChange(e.target.value)}
              onBlur={seiTr.onBlur}
            />
          </Field>

          <Field label="Etapa atual" full>
            <StepSelector
              etapaIdx={processo.etapa_idx}
              onChange={(idx) => onUpdate({ etapa_idx: idx })}
            />
          </Field>

          <Field label="Observações" full>
            <textarea
              className="input min-h-[80px] resize-y"
              value={observacoes.draft}
              onChange={(e) => observacoes.onChange(e.target.value)}
              onBlur={observacoes.onBlur}
            />
          </Field>
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  children,
  full,
}: {
  label: string;
  children: React.ReactNode;
  full?: boolean;
}) {
  return (
    <div className={full ? "md:col-span-2" : ""}>
      <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-foreground-muted">
        {label}
      </label>
      {children}
    </div>
  );
}
