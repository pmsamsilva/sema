import { ETAPAS } from "@/lib/types";

export default function ProgressBar({ etapaIdx }: { etapaIdx: number }) {
  const percent = ((etapaIdx + 1) / ETAPAS.length) * 100;
  const isDone = etapaIdx === ETAPAS.length - 1;

  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#e3e6ec]">
      <div
        className="h-full rounded-full transition-[width] duration-300"
        style={{
          width: `${percent}%`,
          backgroundColor: isDone ? "var(--prioridade-baixa)" : "var(--accent)",
        }}
      />
    </div>
  );
}
