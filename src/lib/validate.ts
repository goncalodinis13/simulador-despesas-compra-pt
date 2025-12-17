export type Warning = { id: string; title: string; detail?: string };

export function validateInputs(params: { propertyValue?: number; loanAmount?: number }) {
  const warnings: Warning[] = [];
  const { propertyValue, loanAmount } = params;

  if (propertyValue !== undefined && propertyValue < 0) warnings.push({ id: "prop-neg", title: "O valor do imóvel não pode ser negativo." });
  if (loanAmount !== undefined && loanAmount < 0) warnings.push({ id: "loan-neg", title: "O financiamento não pode ser negativo." });

  if (propertyValue !== undefined && loanAmount !== undefined && propertyValue > 0 && loanAmount > propertyValue) {
    warnings.push({
      id: "loan-gt-prop",
      title: "Financiamento superior ao valor do imóvel.",
      detail: "Pode acontecer se estiveres a financiar impostos/despesas, mas confirma."
    });
  }

  return warnings;
}
