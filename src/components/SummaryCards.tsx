import { PRIORIDADES, type Processo } from "@/lib/types";
import { formatCurrency } from "@/lib/format";

export default function SummaryCards({ processos }: { processos: Processo[] }) {
  const total = processos.reduce((sum, p) => sum + Number(p.previsao_valor), 0);
  const naoIniciados = processos.filter((p) => p.etapa_idx === 0).length;
  const emAndamento = processos.filter(
    (p) => p.etapa_idx > 0 && p.etapa_idx < 9
  ).length;
  const contratoAssinado = processos.filter((p) => p.etapa_idx === 9).length;

  const porPrioridade = PRIORIDADES.map((p) => ({
    label: p,
    count: processos.filter((proc) => proc.prioridade === p).length,
  }));

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <Card label="Valor total previsto" value={formatCurrency(total)} />
      <Card label="Não iniciados" value={String(naoIniciados)} sub="etapa: Planejamento (DFD)" />
      <Card label="Em andamento" value={String(emAndamento)} sub="entre ETP e Homologação" />
      <Card label="Contrato assinado" value={String(contratoAssinado)} />

      <div className="rounded-sm border border-border bg-surface p-4 sm:col-span-2 lg:col-span-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">
          Distribuição por prioridade
        </p>
        <div className="mt-3 flex flex-wrap gap-6">
          {porPrioridade.map(({ label, count }) => (
            <div key={label} className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{
                  backgroundColor:
                    label === "Alta"
                      ? "var(--prioridade-alta)"
                      : label === "Média"
                        ? "var(--prioridade-media)"
                        : "var(--prioridade-baixa)",
                }}
              />
              <span className="text-sm text-foreground">
                {label}: <span className="font-semibold">{count}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Card({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-sm border border-border bg-surface p-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">
        {label}
      </p>
      <p className="mt-1.5 font-serif text-2xl font-semibold text-foreground">
        {value}
      </p>
      {sub && <p className="mt-0.5 text-xs text-foreground-muted">{sub}</p>}
    </div>
  );
}
