import { round2 } from "../format";
import { SELO_AQUISICAO_PCT, SELO_CREDITO } from "./ATUALIZAR_COM_BASE_EM_FONTE_OFICIAL";
import type { SeloResult } from "./types";

export function computeSelo(params: {
  propertyValue: number;
  loanAmount: number;
  loanTermYears?: number;
  includeSeloCreditoInLoanBase: boolean;
  exemptSeloAquisicao: boolean;
}): SeloResult {
  const notes: string[] = [];

  const value = Math.max(0, params.propertyValue);
  const loan = Math.max(0, params.loanAmount);

  const seloAquisicao = params.exemptSeloAquisicao ? 0 : round2(value * (SELO_AQUISICAO_PCT / 100));
  notes.push(params.exemptSeloAquisicao ? "IS (aquisição) assumido como isento pelo toggle — confirma." : "IS (aquisição): verba 1.1 da TGIS — 0,8%.");

  const years = params.loanTermYears ?? 30;
  const months = Math.max(0, Math.ceil(years * 12));

  let seloCredito = 0;
  let rateLabel = "";
  let ratePretty = "";

  if (loan <= 0) {
    rateLabel = "Sem financiamento";
    ratePretty = "—";
    seloCredito = 0;
  } else if (years < 1) {
    const monthlyRate = SELO_CREDITO.MONTHLY_LT_1Y_PCT / 100;
    const initial = round2(loan * monthlyRate * months);

    if (params.includeSeloCreditoInLoanBase) {
      const adjustedBase = loan + initial;
      seloCredito = round2(adjustedBase * monthlyRate * months);
      notes.push("IS do crédito financiado: base inclui o próprio imposto (aprox.).");
    } else {
      seloCredito = initial;
    }

    rateLabel = "Crédito < 1 ano (mensal)";
    ratePretty = `${SELO_CREDITO.MONTHLY_LT_1Y_PCT.toFixed(2).replace(".", ",")}%/mês × ${months} mês(es)`;
  } else if (years < 5) {
    const rate = SELO_CREDITO.GE_1Y_PCT / 100;
    const initial = round2(loan * rate);

    seloCredito = params.includeSeloCreditoInLoanBase ? round2((loan + initial) * rate) : initial;
    if (params.includeSeloCreditoInLoanBase) notes.push("IS do crédito financiado: base inclui o próprio imposto (aprox.).");

    rateLabel = "Crédito ≥ 1 ano e < 5 anos";
    ratePretty = `${SELO_CREDITO.GE_1Y_PCT.toFixed(2).replace(".", ",")}%`;
  } else {
    const rate = SELO_CREDITO.GE_5Y_PCT / 100;
    const initial = round2(loan * rate);

    seloCredito = params.includeSeloCreditoInLoanBase ? round2((loan + initial) * rate) : initial;
    if (params.includeSeloCreditoInLoanBase) notes.push("IS do crédito financiado: base inclui o próprio imposto (aprox.).");

    rateLabel = "Crédito ≥ 5 anos";
    ratePretty = `${SELO_CREDITO.GE_5Y_PCT.toFixed(2).replace(".", ",")}%`;
  }

  notes.push("IS (crédito): verba 17.1 da TGIS — taxa depende do prazo.");

  return {
    seloAquisicao,
    seloCredito,
    seloCreditoRateLabel: rateLabel,
    seloCreditoRatePctOrMonthly: ratePretty,
    notes
  };
}
