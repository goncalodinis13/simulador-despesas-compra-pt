export type Region = "CONTINENTE" | "RA"; // Regiões Autónomas (Açores/Madeira)

export type PropertyKind =
  | "HAB_HPP"
  | "HAB_SECUNDARIA"
  | "HAB_INVESTIMENTO"
  | "TERRENO_CONSTRUCAO"
  | "RUSTICO"
  | "OUTRO_URBANO";

export type ImtBenefit =
  | "NENHUM"
  | "IMT_JOVEM_ATE_35"
  | "REABILITACAO_URBANA_ARU"
  | "OUTRO_BENEFICIO_MANUAL";

export type ImtBracket = {
  label: string;
  upTo?: number;
  rate: number;
  deduction?: number;
  isFlat?: boolean;
};

export type ImtResult = {
  baseValue: number;
  imt: number;
  appliedTable: string;
  appliedBracketLabel: string;
  ratePct: number;
  deduction?: number;
  formula: string;
  notes: string[];
};

export type SeloResult = {
  seloAquisicao: number;
  seloCredito: number;
  seloCreditoRateLabel: string;
  seloCreditoRatePctOrMonthly: string;
  notes: string[];
};
