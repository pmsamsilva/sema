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

// Instrução Normativa SEAD nº 17/2021 (Prefeitura de Sorocaba) — Art. 3º:
// disciplina se o processo é conduzido diretamente pela Secretaria ou
// encaminhado à SEAD para pesquisa complementar de mercado.
export const MODALIDADES_TRAMITE = [
  "Direto pela Secretaria",
  "Via SEAD",
  "Não classificado",
] as const;
export type ModalidadeTramite = (typeof MODALIDADES_TRAMITE)[number];

// IN SEAD nº 17/2021, Art. 6º e Art. 7º — prazos (em dias úteis) para a
// Secretaria retornar manifestações à SEAD quando provocada.
export const CATEGORIAS_PRAZO = {
  I: {
    label: "Hardware, Software e demais objetos de Tecnologia da Informação",
    dias: 5,
  },
  II: {
    label: "Obras e Serviços de engenharia",
    dias: 5,
  },
  III: {
    label: "Serviços técnicos especializados e/ou de maior complexidade",
    dias: 5,
  },
  IV: {
    label: "Aquisições, fornecimentos, serviços e outros de caráter comum",
    dias: 2,
  },
  V: {
    label:
      "Alterações contratuais, questionamentos jurídicos, complemento financeiro, prorrogações, aditivos, renovações contratuais",
    dias: 2,
  },
  VI: {
    label:
      "Notas Fiscais (DANFE/NFE) e documentos acessórios não recebidos pelos Almoxarifados",
    dias: 5,
  },
} as const;
export type CategoriaPrazo = keyof typeof CATEGORIAS_PRAZO;
export const CATEGORIA_PRAZO_KEYS = Object.keys(
  CATEGORIAS_PRAZO
) as CategoriaPrazo[];

// IN SEAD nº 17/2021, Art. 3º — documentação normalmente exigida ao instruir
// o processo. Checklist informativa: marcar os itens não bloqueia o fluxo.
export const CHECKLIST_ITEMS = [
  {
    key: "solicitacao",
    label: "Solicitação de Compras/Serviços / ofício",
  },
  {
    key: "termo_referencia",
    label: "Termo de Referência e/ou Memorial Descritivo",
  },
  {
    key: "estudo_mercado",
    label: "Estudo de mercado / orçamentos (mínimo de 3, conforme regra de valor)",
  },
  {
    key: "orcamentos_formais",
    label:
      "Orçamentos em papel timbrado, com CNPJ, endereço, telefone, assinatura e data",
  },
  {
    key: "planilha_custos",
    label: "Planilha de composição de custos (quando envolver mão de obra)",
  },
  {
    key: "reserva_financeira",
    label: "Reserva financeira / estudo de impacto financeiro, quando aplicável",
  },
] as const;
export type ChecklistKey = (typeof CHECKLIST_ITEMS)[number]["key"];
export type ChecklistDocumentos = Partial<Record<ChecklistKey, boolean>>;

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
  modalidade_tramite: ModalidadeTramite;
  categoria_prazo: CategoriaPrazo | null;
  data_provocacao: string | null;
  checklist_documentos: ChecklistDocumentos;
  ultima_alteracao_por: string | null;
  ultima_alteracao_em: string | null;
  updated_at: string;
}

export type ProcessoUpdate = Partial<
  Omit<
    Processo,
    "id" | "updated_at" | "ultima_alteracao_por" | "ultima_alteracao_em"
  >
>;

// Módulo de autenticação — usuários individuais e níveis de acesso.
export const NIVEIS_ACESSO = ["admin", "edicao", "visualizacao"] as const;
export type NivelAcesso = (typeof NIVEIS_ACESSO)[number];

export const NIVEL_ACESSO_LABELS: Record<NivelAcesso, string> = {
  admin: "Administrador",
  edicao: "Edição",
  visualizacao: "Visualização",
};

export interface Usuario {
  id: string;
  usuario: string;
  nome_exibicao: string;
  nivel_acesso: NivelAcesso;
  ativo: boolean;
  criado_em: string;
  criado_por: string | null;
}

export interface SessaoUsuario {
  token: string;
  id: string;
  usuario: string;
  nome_exibicao: string;
  nivel_acesso: NivelAcesso;
}
