import { useMemo } from "react";
import { calcularStatusPrazo, type PrazoSituacao } from "@/lib/prazos";
import type { CategoriaPrazo } from "@/lib/types";
import { formatDate } from "@/lib/format";

const STYLES: Record<PrazoSituacao, string> = {
  dentro_prazo: "text-prioridade-baixa bg-prioridade-baixa-bg",
  vencendo: "text-prioridade-media bg-prioridade-media-bg",
  vencido: "text-prioridade-alta bg-prioridade-alta-bg",
};

const ICONS: Record<PrazoSituacao, string> = {
  dentro_prazo: "●",
  vencendo: "▲",
  vencido: "■",
};

function diasUteis(n: number): string {
  return `${n} dia${n === 1 ? "" : "s"} útil${n === 1 ? "" : "eis"}`;
}

function labelSituacao(
  situacao: PrazoSituacao,
  restantes: number,
  atraso: number
): string {
  if (situacao === "vencido") return `Vencido há ${diasUteis(atraso)}`;
  if (situacao === "vencendo") {
    return restantes === 0 ? "Vence hoje" : `Vence amanhã (${diasUteis(restantes)})`;
  }
  return `${diasUteis(restantes)} restantes`;
}

export default function PrazoBadge({
  dataProvocacao,
  categoriaPrazo,
  size = "md",
}: {
  dataProvocacao: string | null;
  categoriaPrazo: CategoriaPrazo | null;
  size?: "sm" | "md";
}) {
  const status = useMemo(() => {
    if (!dataProvocacao || !categoriaPrazo) return null;
    return calcularStatusPrazo(dataProvocacao, categoriaPrazo);
  }, [dataProvocacao, categoriaPrazo]);

  if (!status) return null;

  const label = labelSituacao(
    status.situacao,
    status.diasUteisRestantes,
    status.diasUteisAtraso
  );

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-sm px-2 py-0.5 font-semibold ${STYLES[status.situacao]} ${
        size === "sm" ? "text-[11px]" : "text-xs"
      }`}
      title={`Prazo SEAD: vence em ${formatDate(status.prazoLimite)}`}
    >
      <span aria-hidden>{ICONS[status.situacao]}</span>
      {label}
      {size === "md" && (
        <span className="font-normal opacity-80">
          · vence {formatDate(status.prazoLimite)}
        </span>
      )}
    </span>
  );
}
