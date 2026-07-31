"use client";

import { useMemo } from "react";
import {
  CATEGORIA_PRAZO_KEYS,
  CATEGORIAS_PRAZO,
  CHECKLIST_ITEMS,
  ETAPAS,
  FONTES_RECURSO,
  MODALIDADES_TRAMITE,
  PRIORIDADES,
  type CategoriaPrazo,
  type ModalidadeTramite,
  type Processo,
  type ProcessoUpdate,
} from "@/lib/types";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/format";
import { sugerirModalidadeTramite } from "@/lib/modalidade";
import ProgressBar from "./ProgressBar";
import PriorityBadge from "./PriorityBadge";
import PrazoBadge from "./PrazoBadge";
import StepSelector from "./StepSelector";
import { useDraft } from "./DebouncedInput";

export default function ProcessRow({
  processo,
  expanded,
  onToggle,
  onUpdate,
  somenteLeitura = false,
}: {
  processo: Processo;
  expanded: boolean;
  onToggle: () => void;
  onUpdate: (patch: ProcessoUpdate) => void;
  somenteLeitura?: boolean;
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

  const sugestao = useMemo(
    () =>
      sugerirModalidadeTramite({
        grupo_despesa: processo.grupo_despesa,
        objeto: processo.objeto,
        previsao_valor: processo.previsao_valor,
      }),
    [processo.grupo_despesa, processo.objeto, processo.previsao_valor]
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

        <div className="col-span-12 sm:col-span-3">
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

        <div className="col-span-6 sm:col-span-2">
          <ProgressBar etapaIdx={processo.etapa_idx} />
          <p className="mt-1 text-xs text-foreground-muted">
            {processo.etapa_idx + 1}. {ETAPAS[processo.etapa_idx]}
          </p>
        </div>

        <div className="col-span-12 sm:col-span-2">
          <PrazoBadge
            dataProvocacao={processo.data_provocacao}
            categoriaPrazo={processo.categoria_prazo}
            size="sm"
          />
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
              disabled={somenteLeitura}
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
              disabled={somenteLeitura}
            />
          </Field>

          <Field label="Prioridade">
            <select
              value={processo.prioridade}
              onChange={(e) =>
                onUpdate({ prioridade: e.target.value as Processo["prioridade"] })
              }
              disabled={somenteLeitura}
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
              disabled={somenteLeitura}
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
                disabled={somenteLeitura}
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
              disabled={somenteLeitura}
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
              disabled={somenteLeitura}
            />
          </Field>

          <Field label="Número do TR">
            <input
              type="text"
              className="input"
              value={seiTr.draft}
              onChange={(e) => seiTr.onChange(e.target.value)}
              onBlur={seiTr.onBlur}
              disabled={somenteLeitura}
            />
          </Field>

          <Field label="Etapa atual" full>
            <StepSelector
              etapaIdx={processo.etapa_idx}
              onChange={(idx) => onUpdate({ etapa_idx: idx })}
              disabled={somenteLeitura}
            />
          </Field>

          <div className="rounded-sm border border-border bg-white p-4 md:col-span-2">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-foreground-muted">
              Trâmite — IN SEAD nº 17/2021
            </p>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field label="Modalidade de trâmite">
                <select
                  value={processo.modalidade_tramite}
                  onChange={(e) =>
                    onUpdate({
                      modalidade_tramite: e.target.value as ModalidadeTramite,
                    })
                  }
                  disabled={somenteLeitura}
                  className="input"
                >
                  {MODALIDADES_TRAMITE.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Categoria de prazo (Art. 6º/7º)">
                <select
                  value={processo.categoria_prazo ?? ""}
                  onChange={(e) =>
                    onUpdate({
                      categoria_prazo: (e.target.value || null) as CategoriaPrazo | null,
                    })
                  }
                  disabled={somenteLeitura}
                  className="input"
                >
                  <option value="">Não se aplica</option>
                  {CATEGORIA_PRAZO_KEYS.map((k) => (
                    <option key={k} value={k}>
                      {k} — {CATEGORIAS_PRAZO[k].label} ({CATEGORIAS_PRAZO[k].dias}d úteis)
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Data da provocação da SEAD">
                <input
                  type="date"
                  className="input"
                  value={processo.data_provocacao ?? ""}
                  onChange={(e) =>
                    onUpdate({ data_provocacao: e.target.value || null })
                  }
                  disabled={somenteLeitura}
                />
              </Field>

              <Field label="Prazo para retorno à SEAD">
                {processo.data_provocacao && processo.categoria_prazo ? (
                  <PrazoBadge
                    dataProvocacao={processo.data_provocacao}
                    categoriaPrazo={processo.categoria_prazo}
                  />
                ) : (
                  <p className="text-xs text-foreground-muted">
                    Informe a categoria e a data de provocação para calcular.
                  </p>
                )}
              </Field>
            </div>

            <div
              className="mt-4 flex items-start gap-2 rounded-sm border border-border bg-[#f3f4f7] px-3 py-2 text-xs text-foreground-muted"
              role="note"
            >
              <span aria-hidden>💡</span>
              <div className="flex-1">
                <p>
                  <span className="font-semibold text-foreground">
                    Sugestão: {sugestao.modalidade}.
                  </span>{" "}
                  {sugestao.motivo}
                </p>
                <p className="mt-0.5 italic">{sugestao.baseLegal}</p>
              </div>
              {!somenteLeitura && processo.modalidade_tramite !== sugestao.modalidade && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdate({ modalidade_tramite: sugestao.modalidade })
                  }
                  className="shrink-0 rounded-sm border border-accent px-2 py-1 text-xs font-semibold text-accent hover:bg-accent hover:text-white"
                >
                  Aplicar sugestão
                </button>
              )}
            </div>
          </div>

          <Field label="Checklist de documentos (Art. 3º)" full>
            <div className="flex flex-col gap-2 rounded-sm border border-border bg-white p-3">
              {CHECKLIST_ITEMS.map((item) => (
                <label
                  key={item.key}
                  className="flex items-start gap-2 text-sm text-foreground"
                >
                  <input
                    type="checkbox"
                    className="mt-0.5 disabled:cursor-not-allowed"
                    checked={Boolean(processo.checklist_documentos?.[item.key])}
                    disabled={somenteLeitura}
                    onChange={(e) =>
                      onUpdate({
                        checklist_documentos: {
                          ...processo.checklist_documentos,
                          [item.key]: e.target.checked,
                        },
                      })
                    }
                  />
                  {item.label}
                </label>
              ))}
            </div>
          </Field>

          <Field label="Observações" full>
            <textarea
              className="input min-h-[80px] resize-y"
              value={observacoes.draft}
              onChange={(e) => observacoes.onChange(e.target.value)}
              onBlur={observacoes.onBlur}
              disabled={somenteLeitura}
            />
          </Field>

          <p className="text-xs text-foreground-muted md:col-span-2">
            {processo.ultima_alteracao_por
              ? `Última alteração por ${processo.ultima_alteracao_por} em ${formatDateTime(processo.ultima_alteracao_em)}`
              : "Nenhuma alteração registrada desde a criação do processo."}
          </p>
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
