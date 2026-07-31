import type { Prioridade } from "@/lib/types";

const STYLES: Record<Prioridade, string> = {
  Alta: "text-prioridade-alta bg-prioridade-alta-bg",
  Média: "text-prioridade-media bg-prioridade-media-bg",
  Baixa: "text-prioridade-baixa bg-prioridade-baixa-bg",
};

export default function PriorityBadge({ prioridade }: { prioridade: Prioridade }) {
  return (
    <span
      className={`inline-block rounded-sm px-2 py-0.5 text-xs font-semibold ${STYLES[prioridade]}`}
    >
      {prioridade}
    </span>
  );
}
