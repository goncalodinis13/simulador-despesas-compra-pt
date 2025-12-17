import type { ImtBenefit, ImtBracket, ImtResult, PropertyKind, Region } from "./types";
import { IMT_FIXED_RATES, IMT_TABLES_2025 } from "./ATUALIZAR_COM_BASE_EM_FONTE_OFICIAL";
import { round2 } from "../format";

function pickBracket(value: number, brackets: ImtBracket[]): ImtBracket {
  for (const b of brackets) {
    if (b.upTo === undefined) return b;
    if (value <= b.upTo) return b;
  }
  return brackets[brackets.length - 1]!;
}

function calcByBracket(value: number, tableName: string, brackets: ImtBracket[]): Omit<ImtResult, "notes"> {
  const b = pickBracket(value, brackets);
  const rate = b.rate / 100;

  if (b.rate === 0) {
    return {
      baseValue: value,
      imt: 0,
      appliedTable: tableName,
      appliedBracketLabel: b.label,
      ratePct: b.rate,
      deduction: b.deduction,
      formula: "Isento (0%)"
    };
  }

  if (b.isFlat) {
    const imt = round2(value * rate);
    return {
      baseValue: value,
      imt,
      appliedTable: tableName,
      appliedBracketLabel: b.label,
      ratePct: b.rate,
      formula: `IMT = ${value.toFixed(2)} × ${b.rate}%`
    };
  }

  const deduction = b.deduction ?? 0;
  const imt = round2(value * rate - deduction);
  return {
    baseValue: value,
    imt: Math.max(0, imt),
    appliedTable: tableName,
    appliedBracketLabel: b.label,
    ratePct: b.rate,
    deduction,
    formula: `IMT = ${value.toFixed(2)} × ${b.rate}% − ${deduction.toFixed(2)}`
    };
}

export function computeImt(params: {
  region: Region;
  propertyKind: PropertyKind;
  propertyValue: number;
  benefit: ImtBenefit;
  manualImtPct?: number;
  isFirstHomeForYoung?: boolean;
}): ImtResult {
  const notes: string[] = [];
  const { region, propertyKind, propertyValue, benefit, isFirstHomeForYoung } = params;

  const base = Math.max(0, propertyValue);

  const isImtJovem = benefit === "IMT_JOVEM_ATE_35";
  const isAru = benefit === "REABILITACAO_URBANA_ARU";

  if (isImtJovem) {
    notes.push("IMT Jovem (≤35) é sujeito a condições legais. Confirma antes da escritura.");
    if (!isFirstHomeForYoung) notes.push("IMT Jovem selecionado, mas “primeira habitação” está desligado — benefício não aplicado.");
  }

  if (isAru) {
    notes.push("Reabilitação urbana / ARU pode dar isenção em cenários específicos. Sujeito a confirmação.");
  }

  if (propertyKind === "HAB_HPP") {
    const tables = IMT_TABLES_2025[region];

    if (isAru) {
      return {
        baseValue: base,
        imt: 0,
        appliedTable: "Isenção (ARU/Reabilitação urbana)",
        appliedBracketLabel: "Isenção",
        ratePct: 0,
        formula: "IMT = 0 (isenção assumida pelo toggle)",
        notes
      };
    }

    if (isImtJovem && isFirstHomeForYoung) {
      const r = calcByBracket(
        base,
        region === "CONTINENTE" ? "Tabela II (Continente — HPP Jovem)" : "Tabela V (RA — HPP Jovem)",
        tables.HPP_JOVEM
      );
      return { ...r, notes };
    }

    const r = calcByBracket(
      base,
      region === "CONTINENTE" ? "Tabela I (Continente — HPP)" : "Tabela IV (RA — HPP)",
      tables.HPP
    );
    return { ...r, notes };
  }

  if (propertyKind === "HAB_SECUNDARIA" || propertyKind === "HAB_INVESTIMENTO") {
    const tables = IMT_TABLES_2025[region];
    const r = calcByBracket(
      base,
      region === "CONTINENTE" ? "Tabela III (Continente — Habitação)" : "Tabela VI (RA — Habitação)",
      tables.HABITACAO
    );
    return { ...r, notes };
  }

  if (propertyKind === "TERRENO_CONSTRUCAO" || propertyKind === "OUTRO_URBANO") {
    const ratePct = IMT_FIXED_RATES.OUTROS_URBANOS_PCT;
    const imt = round2(base * (ratePct / 100));
    notes.push("Terreno/outros urbanos: IMT a taxa fixa (6,5%).");
    return {
      baseValue: base,
      imt,
      appliedTable: "Taxa fixa (CIMT Art. 17.º)",
      appliedBracketLabel: "Outros urbanos / outras aquisições",
      ratePct,
      formula: `IMT = ${base.toFixed(2)} × ${ratePct}%`,
      notes
    };
  }

  if (propertyKind === "RUSTICO") {
    const ratePct = IMT_FIXED_RATES.RUSTICO_PCT;
    const imt = round2(base * (ratePct / 100));
    notes.push("Rústico: IMT a taxa fixa (5%).");
    return {
      baseValue: base,
      imt,
      appliedTable: "Taxa fixa (CIMT Art. 17.º)",
      appliedBracketLabel: "Prédios rústicos",
      ratePct,
      formula: `IMT = ${base.toFixed(2)} × ${ratePct}%`,
      notes
    };
  }

  return {
    baseValue: base,
    imt: 0,
    appliedTable: "N/D",
    appliedBracketLabel: "N/D",
    ratePct: 0,
    formula: "N/D",
    notes: [...notes, "Tipo não reconhecido — IMT a 0 por segurança."]
  };
}
