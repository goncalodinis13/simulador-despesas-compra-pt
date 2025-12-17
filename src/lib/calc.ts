import type { PropertyKind, Region, ImtBenefit } from "./taxes/types";
import { computeImt } from "./taxes/imt";
import { computeSelo } from "./taxes/selo";
import { round2 } from "./format";

export type CalcInput = {
  region: Region;
  propertyKind: PropertyKind;
  propertyValue: number;

  // Benefício simplificado
  applyImtJovem: boolean;
  eligibleOwnersCount: 1 | 2; // quantos proponentes têm isenção? (assumimos 2 proponentes e quotas 50/50 quando IMT Jovem=ON)

  loanAmount: number;
  loanTermYears: number;
};

export function calcAll(input: CalcInput) {
  const baseValue = Math.max(0, input.propertyValue);

  const imtNotes: string[] = [];

  const benefit: ImtBenefit = input.applyImtJovem ? "IMT_JOVEM_ATE_35" : "NENHUM";

  // --- IMT
  let imtValue = 0;
  let appliedTable = "—";
  let appliedBracketLabel = "—";
  let formula = "—";
  let ratePct = 0;
  let deduction: number | undefined = undefined;

  const isJovemScenario = input.applyImtJovem && input.propertyKind === "HAB_HPP";

  if (isJovemScenario) {
    // Assumimos 2 proponentes com quotas iguais (50/50)
    const share = baseValue / 2;
    const eligibleCount = input.eligibleOwnersCount;
    const nonEligibleCount = 2 - eligibleCount;

    const imtEligible = computeImt({
      region: input.region,
      propertyKind: "HAB_HPP",
      propertyValue: share,
      benefit: "IMT_JOVEM_ATE_35",
      isFirstHomeForYoung: true
    });

    const imtNonEligible = computeImt({
      region: input.region,
      propertyKind: "HAB_HPP",
      propertyValue: share,
      benefit: "NENHUM",
      isFirstHomeForYoung: false
    });

    imtValue = round2(eligibleCount * imtEligible.imt + nonEligibleCount * imtNonEligible.imt);

    appliedTable = "IMT (por quotas 50/50)";
    appliedBracketLabel = `${eligibleCount} proponente(s) elegível(eis), ${nonEligibleCount} sem isenção`;
    formula = `IMT = ${eligibleCount}×IMT_Jovem(${share.toFixed(2)}) + ${nonEligibleCount}×IMT_Normal(${share.toFixed(2)})`;

    imtNotes.push("Assunção: 2 proponentes com quotas iguais (50/50).");
    imtNotes.push("IMT calculado por quota (estimativa).");

    // ratePct/deduction não fazem sentido no “misto”
    ratePct = 0;
    deduction = undefined;

    // notas do regime jovem (do cálculo por quota)
    imtNotes.push(...imtEligible.notes);
  } else {
    const imt = computeImt({
      region: input.region,
      propertyKind: input.propertyKind,
      propertyValue: baseValue,
      benefit,
      isFirstHomeForYoung: false
    });

    imtValue = imt.imt;
    appliedTable = imt.appliedTable;
    appliedBracketLabel = imt.appliedBracketLabel;
    formula = imt.formula;
    ratePct = imt.ratePct;
    deduction = imt.deduction;
    imtNotes.push(...imt.notes);
  }

  const imtResult = {
    baseValue,
    imt: imtValue,
    appliedTable,
    appliedBracketLabel,
    ratePct,
    deduction,
    formula,
    notes: imtNotes
  };

  // --- Selo (aquisição + crédito)
  const selo = computeSelo({
    propertyValue: baseValue,
    loanAmount: Math.max(0, input.loanAmount),
    loanTermYears: input.loanTermYears,
    includeSeloCreditoInLoanBase: false, // agora SEMPRE simples (sem “tax on tax”)
    exemptSeloAquisicao: false
  });

  // Ajuste pró-rata do IS de aquisição (estimativa) quando IMT Jovem está ON e é HPP
  if (isJovemScenario) {
    const original = selo.seloAquisicao;
    const exemptFrac = input.eligibleOwnersCount / 2; // 0.5 ou 1.0
    const adjusted = round2(original * (1 - exemptFrac));
    selo.seloAquisicao = adjusted;

    selo.notes.unshift(
      `IS (aquisição) ajustado pró-rata por IMT Jovem: ${input.eligibleOwnersCount}/2 proponente(s) elegível(eis) (assunção 50/50) — sujeito a confirmação.`
    );
  }

  const taxesTotal = round2(imtResult.imt + selo.seloAquisicao + selo.seloCredito);

  return {
    imt: imtResult,
    selo,
    taxesTotal,

    // para UI simples:
    totalToPay: taxesTotal,
    imtValue: imtResult.imt,
    seloAquisicaoValue: selo.seloAquisicao,
    seloCreditoValue: selo.seloCredito
  };
}
