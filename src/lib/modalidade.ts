import type { ModalidadeTramite, Processo } from "./types";

export interface SugestaoModalidade {
  modalidade: ModalidadeTramite;
  motivo: string;
  baseLegal: string;
}

const GRUPOS_SAUDE_ANIMAL = ["SAÚDE ANIMAL", "ZOOLÓGICO"];

// Termos que indicam insumos/medicamentos de uso veterinário ou
// exames/procedimentos laboratoriais para animais sob tutela do município.
const REGEX_INSUMO_VETERINARIO =
  /medicamento|vacina|antirrábic|condroprotetor|insumo|ração|exame|laboratorial|laboratoriais|anatomopatol|dosimetria|microchip/i;

const LIMITE_VALOR_DIRETO = 10000;

/**
 * Sugestão de modalidade de trâmite conforme o Art. 3º da IN SEAD nº
 * 17/2021. É apenas uma dica exibida na interface — o valor de
 * `modalidade_tramite` do processo não é alterado automaticamente; o
 * usuário decide.
 */
export function sugerirModalidadeTramite(
  processo: Pick<Processo, "grupo_despesa" | "objeto" | "previsao_valor">
): SugestaoModalidade {
  const grupo = processo.grupo_despesa.trim().toUpperCase();
  const ehGrupoSaudeAnimal = GRUPOS_SAUDE_ANIMAL.includes(grupo);
  const objetoIndicaVeterinario = REGEX_INSUMO_VETERINARIO.test(processo.objeto);

  if (ehGrupoSaudeAnimal && objetoIndicaVeterinario) {
    return {
      modalidade: "Direto pela Secretaria",
      motivo:
        "Aquisição de insumos/medicamentos de uso veterinário ou exames/procedimentos laboratoriais para animais sob tutela do município (Zoológico, Canil Municipal e afins): a própria SEMA conduz a pesquisa de mercado, sem necessidade de encaminhamento à SEAD.",
      baseLegal: "Art. 3º, §único, alínea \"d\", da IN SEAD nº 17/2021",
    };
  }

  if (Number(processo.previsao_valor) <= LIMITE_VALOR_DIRETO) {
    return {
      modalidade: "Direto pela Secretaria",
      motivo:
        "Bem ou serviço de entrega/execução única com valor previsto igual ou inferior a R$ 10.000,00: a própria Secretaria realiza a pesquisa e encaminha 3 (três) orçamentos válidos à SEAD.",
      baseLegal: "Art. 3º da IN SEAD nº 17/2021",
    };
  }

  return {
    modalidade: "Via SEAD",
    motivo:
      "Valor previsto acima de R$ 10.000,00: o processo tramita via SEAD, que realiza a pesquisa complementar de mercado.",
    baseLegal: "Art. 3º da IN SEAD nº 17/2021",
  };
}
