/**
 * ATUALIZAR COM BASE EM FONTE OFICIAL
 *
 * Este ficheiro concentra as taxas/tabelas usadas pelo simulador.
 * Atualiza aqui quando houver mudanças oficiais.
 */

import type { ImtBracket } from "./types";

/**
 * IMT — Tabelas “práticas” 2025 (estrutura preparada para atualização).
 * Usamos: IMT = valor * taxa − parcelaAbater (quando aplicável) e “taxa única” = valor * taxa.
 */
export const IMT_TABLES_2025 = {
  CONTINENTE: {
    // Tabela I — HPP
    HPP: [
      { label: "Até 104 261", upTo: 104_261, rate: 0 },
      { label: "104 261 – 142 618", upTo: 142_618, rate: 2, deduction: 2_085.22 },
      { label: "142 618 – 194 458", upTo: 194_458, rate: 5, deduction: 6_363.76 },
      { label: "194 458 – 324 058", upTo: 324_058, rate: 7, deduction: 10_252.92 },
      { label: "324 058 – 648 022", upTo: 648_022, rate: 8, deduction: 13_493.5 },
      { label: "648 022 – 1 128 287 (taxa única)", upTo: 1_128_287, rate: 6, isFlat: true },
      { label: "Superior a 1 128 287 (taxa única)", rate: 7.5, isFlat: true }
    ] satisfies ImtBracket[],

    // Tabela II — HPP Jovem
    HPP_JOVEM: [
      { label: "Até 324 058", upTo: 324_058, rate: 0 },
      { label: "324 058 – 648 022", upTo: 648_022, rate: 8, deduction: 25_924.64 },
      { label: "648 022 – 1 128 287 (taxa única)", upTo: 1_128_287, rate: 6, isFlat: true },
      { label: "Superior a 1 128 287 (taxa única)", rate: 7.5, isFlat: true }
    ] satisfies ImtBracket[],

    // Tabela III — Habitação (não HPP)
    HABITACAO: [
      { label: "Até 104 261", upTo: 104_261, rate: 1 },
      { label: "104 261 – 142 618", upTo: 142_618, rate: 2, deduction: 1_042.61 },
      { label: "142 618 – 194 458", upTo: 194_458, rate: 5, deduction: 5_321.15 },
      { label: "194 458 – 324 058", upTo: 324_058, rate: 7, deduction: 9_210.31 },
      { label: "324 058 – 621 501", upTo: 621_501, rate: 8, deduction: 12_450.89 },
      { label: "621 501 – 1 128 287 (taxa única)", upTo: 1_128_287, rate: 6, isFlat: true },
      { label: "Superior a 1 128 287 (taxa única)", rate: 7.5, isFlat: true }
    ] satisfies ImtBracket[]
  },

  RA: {
    // Tabela IV — RA HPP
    HPP: [
      { label: "Até 130 326", upTo: 130_326, rate: 0 },
      { label: "130 326 – 178 273", upTo: 178_273, rate: 2, deduction: 2_606.52 },
      { label: "178 273 – 243 073", upTo: 243_073, rate: 5, deduction: 7_954.71 },
      { label: "243 073 – 405 073", upTo: 405_073, rate: 7, deduction: 12_816.17 },
      { label: "405 073 – 810 028", upTo: 810_028, rate: 8, deduction: 16_866.9 },
      { label: "810 028 – 1 410 359 (taxa única)", upTo: 1_410_359, rate: 6, isFlat: true },
      { label: "Superior a 1 410 359 (taxa única)", rate: 7.5, isFlat: true }
    ] satisfies ImtBracket[],

    // Tabela V — RA HPP Jovem
    HPP_JOVEM: [
      { label: "Até 405 073", upTo: 405_073, rate: 0 },
      { label: "405 073 – 810 028", upTo: 810_028, rate: 8, deduction: 32_405.8 },
      { label: "810 028 – 1 410 359 (taxa única)", upTo: 1_410_359, rate: 6, isFlat: true },
      { label: "Superior a 1 410 359 (taxa única)", rate: 7.5, isFlat: true }
    ] satisfies ImtBracket[],

    // Tabela VI — RA Habitação (não HPP)
    HABITACAO: [
      { label: "Até 130 326", upTo: 130_326, rate: 1 },
      { label: "130 326 – 178 273", upTo: 178_273, rate: 2, deduction: 1_303.26 },
      { label: "178 273 – 243 073", upTo: 243_073, rate: 5, deduction: 6_651.45 },
      { label: "243 073 – 405 073", upTo: 405_073, rate: 7, deduction: 11_512.91 },
      { label: "405 073 – 776 876", upTo: 776_876, rate: 8, deduction: 15_563.64 },
      { label: "776 876 – 1 410 359 (taxa única)", upTo: 1_410_359, rate: 6, isFlat: true },
      { label: "Superior a 1 410 359 (taxa única)", rate: 7.5, isFlat: true }
    ] satisfies ImtBracket[]
  }
} as const;

/** IMT — taxas fixas (prédios rústicos e outros urbanos) */
export const IMT_FIXED_RATES = {
  RUSTICO_PCT: 5.0,
  OUTROS_URBANOS_PCT: 6.5
} as const;

/** IS aquisição (verba 1.1): 0,8% */
export const SELO_AQUISICAO_PCT = 0.8;

/** IS crédito (verba 17.1) */
export const SELO_CREDITO = {
  MONTHLY_LT_1Y_PCT: 0.04,
  GE_1Y_PCT: 0.5,
  GE_5Y_PCT: 0.6
} as const;
