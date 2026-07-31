export const ETAPAS = [
  "Planejamento (DFD)",
  "ETP",
  "TR",
  "Edital",
  "Publicação",
  "Sessão Pública",
  "Habilitação/Julgamento",
  "Recursos",
  "Homologação",
  "Contrato Assinado",
] as const;

export const PRIORIDADES = ["Alta", "Média", "Baixa"] as const;
export type Prioridade = (typeof PRIORIDADES)[number];

export const FONTES_RECURSO: Record<number, string> = {
  1: "Tesouro",
  2: "Emenda Estadual",
  3: "Outros",
};

export interface Processo {
  id: string;
  grupo_despesa: string;
  objeto: string;
  fonte_recurso: number;
  previsao_valor: number;
  responsavel: string;
  prioridade: Prioridade;
  etapa_idx: number;
  numero_sei: string | null;
  link_sei: string | null;
  sei_abertura: string | null;
  sei_etp: string | null;
  sei_tr: string | null;
  observacoes: string | null;
  updated_at: string;
}

export type ProcessoUpdate = Partial<
  Omit<Processo, "id" | "updated_at">
>;
