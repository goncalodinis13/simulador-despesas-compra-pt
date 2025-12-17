import React, { useEffect, useMemo, useState } from "react";
import { Card } from "./components/Card";
import { Field } from "./components/Field";
import { NumberInput } from "./components/NumberInput";
import { Select } from "./components/Select";
import { eur } from "./lib/format";
import { calcAll } from "./lib/calc";
import type { PropertyKind, Region } from "./lib/taxes/types";
import { validateInputs } from "./lib/validate";

const PROPERTY_OPTIONS: Array<{ value: PropertyKind; label: string; hint: string }> = [
  { value: "HAB_HPP", label: "Habitação própria e permanente (HPP)", hint: "IMT por tabela HPP (pode aplicar IMT Jovem)." },
  { value: "HAB_SECUNDARIA", label: "Habitação secundária", hint: "IMT por tabela habitação (não HPP)." },
  { value: "HAB_INVESTIMENTO", label: "Imóvel para investimento/arrendamento", hint: "Regra geral: como habitação não HPP." },
  { value: "TERRENO_CONSTRUCAO", label: "Terreno para construção", hint: "IMT taxa fixa (outros urbanos)." },
  { value: "RUSTICO", label: "Prédio rústico", hint: "IMT taxa fixa rústico." },
  { value: "OUTRO_URBANO", label: "Outro prédio urbano (não habitação)", hint: "IMT taxa fixa (outros urbanos)." }
];

function Switch(props: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={props.checked}
      onClick={() => props.onChange(!props.checked)}
      className={[
        "relative h-7 w-12 rounded-full border transition",
        props.checked ? "border-emerald-500 bg-emerald-500" : "border-slate-300 bg-slate-200"
      ].join(" ")}
    >
      <span
        className={[
          "absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-white shadow transition",
          props.checked ? "left-6" : "left-1"
        ].join(" ")}
      />
    </button>
  );
}

function RadioPill(props: {
  value: 1 | 2;
  selected: 1 | 2;
  onChange: (v: 1 | 2) => void;
  label: string;
}) {
  const active = props.value === props.selected;
  return (
    <button
      type="button"
      onClick={() => props.onChange(props.value)}
      className={[
        "flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition",
        active ? "border-emerald-400 bg-emerald-50 text-emerald-800" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
      ].join(" ")}
    >
      <span
        className={[
          "h-4 w-4 rounded-full border",
          active ? "border-emerald-500 bg-emerald-500" : "border-slate-300 bg-white"
        ].join(" ")}
      />
      {props.label}
    </button>
  );
}

function roundToEuro(n: number) {
  return Math.round(n);
}

function buildResumo(params: {
  region: Region;
  kindLabel: string;
  price: number;
  loan: number;
  term: number;
  imt: number;
  seloAquisicao: number;
  seloCredito: number;
  total: number;
  applyImtJovem: boolean;
  eligibleOwnersCount: 1 | 2;
}) {
  const lines = [
    `Simulação de compra de imóvel — Portugal`,
    "",
    `Regime: ${params.region === "CONTINENTE" ? "Continente" : "Regiões Autónomas (Açores/Madeira)"}`,
    `Tipo: ${params.kindLabel}`,
    "",
    `Preço do imóvel: ${eur.format(params.price)}`,
    `Financiamento: ${eur.format(params.loan)}`,
    `Prazo: ${params.term} anos`,
    "",
    `IMT: ${eur.format(params.imt)}`,
    `Imposto de Selo (aquisição): ${eur.format(params.seloAquisicao)}`,
    `Imposto de Selo do crédito: ${eur.format(params.seloCredito)}`,
    "",
    `Total a pagar (impostos): ${eur.format(params.total)}`,
    "",
    params.applyImtJovem
      ? `IMT Jovem: SIM (estimativa) • Proponentes com isenção: ${params.eligibleOwnersCount}`
      : `IMT Jovem: NÃO`,
    "",
    "Nota: simulação indicativa. Benefícios fiscais e valores sujeitos a confirmação."
  ];

  return lines.join("\n");
}

export default function App() {
  const [region, setRegion] = useState<Region>("CONTINENTE");
  const [propertyKind, setPropertyKind] = useState<PropertyKind>("HAB_HPP");

  const [propertyValueRaw, setPropertyValueRaw] = useState("300000");
  const [propertyValue, setPropertyValue] = useState<number>(300000);

  // Benefícios (simplificado)
  const [applyImtJovem, setApplyImtJovem] = useState(false);
  const [eligibleOwnersCount, setEligibleOwnersCount] = useState<1 | 2>(2);

  // Financiamento
  const [financing100, setFinancing100] = useState(false);
  const [loanAuto90, setLoanAuto90] = useState(true);

  const [loanRaw, setLoanRaw] = useState(String(roundToEuro(0.9 * 300000)));
  const [loanAmount, setLoanAmount] = useState<number>(roundToEuro(0.9 * 300000));

  const [loanTermRaw, setLoanTermRaw] = useState("30");
  const [loanTermYears, setLoanTermYears] = useState<number>(30);

  // Regra: se 100% ON -> financiamento = preço
  useEffect(() => {
    if (!Number.isFinite(propertyValue) || propertyValue <= 0) return;

    if (financing100) {
      const v = roundToEuro(propertyValue);
      setLoanAmount(v);
      setLoanRaw(String(v));
      return;
    }

    // 100% OFF -> default = 90% do preço (mas só auto-atualiza se loanAuto90 estiver true)
    if (loanAuto90) {
      const v = roundToEuro(propertyValue * 0.9);
      setLoanAmount(v);
      setLoanRaw(String(v));
    }
  }, [propertyValue, financing100, loanAuto90]);

  // Quando liga/desliga 100%:
  useEffect(() => {
    if (financing100) {
      setLoanAuto90(false);
    } else {
      // quando desliga 100%, volta ao default 90% automaticamente
      setLoanAuto90(true);
    }
  }, [financing100]);

  const results = useMemo(() => {
    return calcAll({
      region,
      propertyKind,
      propertyValue: Number.isFinite(propertyValue) ? propertyValue : 0,

      applyImtJovem,
      eligibleOwnersCount,

      loanAmount: Number.isFinite(loanAmount) ? loanAmount : 0,
      loanTermYears: Number.isFinite(loanTermYears) ? loanTermYears : 30
    });
  }, [region, propertyKind, propertyValue, applyImtJovem, eligibleOwnersCount, loanAmount, loanTermYears]);

  const warnings = useMemo(() => {
    const ws = validateInputs({ propertyValue, loanAmount });

    if (applyImtJovem && propertyKind !== "HAB_HPP") {
      ws.push({
        id: "imtjovem-not-hpp",
        title: "IMT Jovem selecionado, mas o tipo de imóvel não é HPP.",
        detail: "Nesta versão simplificada, o benefício só é aplicado para HPP."
      });
    }

    return ws;
  }, [propertyValue, loanAmount, applyImtJovem, propertyKind]);

  const kindLabel = PROPERTY_OPTIONS.find((x) => x.value === propertyKind)?.label ?? propertyKind;
  const kindHint = PROPERTY_OPTIONS.find((x) => x.value === propertyKind)?.hint;

  const resumo = useMemo(() => {
    return buildResumo({
      region,
      kindLabel,
      price: propertyValue || 0,
      loan: loanAmount || 0,
      term: loanTermYears || 0,
      imt: results.imtValue,
      seloAquisicao: results.seloAquisicaoValue,
      seloCredito: results.seloCreditoValue,
      total: results.totalToPay,
      applyImtJovem,
      eligibleOwnersCount
    });
  }, [
    region,
    kindLabel,
    propertyValue,
    loanAmount,
    loanTermYears,
    results.imtValue,
    results.seloAquisicaoValue,
    results.seloCreditoValue,
    results.totalToPay,
    applyImtJovem,
    eligibleOwnersCount
  ]);

  return (
    <div className="min-h-dvh">
      <header className="mx-auto max-w-6xl px-4 pt-8">
        <h1 className="text-2xl font-semibold tracking-tight">Simulador de Despesas de Compra — Portugal</h1>
        <p className="mt-2 text-sm text-slate-500">Estimativa offline (IMT + Imposto de Selo). Benefícios: sujeito a confirmação.</p>
      </header>

      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-6 lg:grid-cols-2">
        {/* Inputs */}
        <div className="space-y-6">
          <Card title="Dados do imóvel" subtitle="Preenche os dados base.">
            <div className="space-y-5">
              <Field label="Regime / Localização" hint="Apenas porque altera as tabelas de IMT (Continente vs RA).">
                <Select
                  value={region}
                  onChange={(v) => setRegion(v as Region)}
                  options={[
                    { value: "CONTINENTE", label: "Continente" },
                    { value: "RA", label: "Regiões Autónomas (Açores/Madeira)" }
                  ]}
                />
              </Field>

              <Field label="Tipo de imóvel" hint={kindHint}>
                <Select
                  value={propertyKind}
                  onChange={(v) => setPropertyKind(v as PropertyKind)}
                  options={PROPERTY_OPTIONS.map((x) => ({ value: x.value, label: x.label }))}
                />
              </Field>

              <Field label="Preço do imóvel (€)" rightHint={<span className="font-medium">{eur.format(propertyValue || 0)}</span>}>
                <NumberInput
                  value={propertyValueRaw}
                  onChange={(raw, num) => {
                    setPropertyValueRaw(raw);
                    if (num !== undefined) setPropertyValue(num);
                  }}
                  placeholder="Ex.: 300000"
                  suffix="€"
                />
              </Field>
            </div>
          </Card>

          <Card title="Benefícios" subtitle="Simplificado.">
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div className="text-sm font-semibold text-slate-900">IMT Jovem?</div>
                <Switch checked={applyImtJovem} onChange={setApplyImtJovem} />
              </div>

              {applyImtJovem ? (
                <div className="space-y-3">
                  <div className="text-sm font-semibold text-slate-900">Quantos proponentes têm isenção?</div>
                  <div className="flex gap-3">
                    <RadioPill value={1} selected={eligibleOwnersCount} onChange={setEligibleOwnersCount} label="1" />
                    <RadioPill value={2} selected={eligibleOwnersCount} onChange={setEligibleOwnersCount} label="2" />
                  </div>
                  <div className="text-sm text-slate-500">
                    Assunção: quando IMT Jovem está ON, o simulador considera 2 proponentes com quotas 50/50 e aplica a isenção apenas às quotas elegíveis (estimativa).
                  </div>
                </div>
              ) : null}
            </div>
          </Card>

          <Card title="Financiamento" subtitle="O IS do crédito depende do prazo.">
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div className="text-sm font-semibold text-slate-900">Financiamento a 100%?</div>
                <Switch checked={financing100} onChange={setFinancing100} />
              </div>

              <Field
                label="Valor do financiamento (€)"
                hint={financing100 ? "Com 100% ativo, o financiamento é automaticamente igual ao preço do imóvel." : "Por defeito, assume 90% do preço (podes editar)."}
                rightHint={<span className="font-medium">{eur.format(loanAmount || 0)}</span>}
              >
                <div className={financing100 ? "pointer-events-none opacity-60" : ""}>
                  <NumberInput
                    value={loanRaw}
                    onChange={(raw, num) => {
                      setLoanRaw(raw);
                      setLoanAuto90(false); // ao editar manualmente, deixa de ser “auto 90%”
                      if (num !== undefined) setLoanAmount(num);
                    }}
                    placeholder="Ex.: 270000"
                    suffix="€"
                  />
                </div>
              </Field>

              <Field label="Prazo do crédito (anos)">
                <NumberInput
                  value={loanTermRaw}
                  onChange={(raw, num) => {
                    setLoanTermRaw(raw);
                    if (num !== undefined) setLoanTermYears(num);
                  }}
                  placeholder="Ex.: 30"
                  suffix="anos"
                />
              </Field>
            </div>
          </Card>
        </div>

        {/* Results */}
        <div className="space-y-6">
          <Card title="Resultados da simulação">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="app-kpi app-kpi-primary">
                <div className="app-kpi-title">Total a pagar</div>
                <div className="app-kpi-value">{eur.format(results.totalToPay)}</div>
                <div className="app-kpi-sub">IMT + IS aquisição + IS crédito</div>
              </div>

              <div className="app-kpi">
                <div className="app-kpi-title">IMT</div>
                <div className="app-kpi-value">{eur.format(results.imtValue)}</div>
                <div className="app-kpi-sub">{results.imt.appliedBracketLabel}</div>
              </div>

              <div className="app-kpi">
                <div className="app-kpi-title">Imposto de Selo</div>
                <div className="app-kpi-value">{eur.format(results.seloAquisicaoValue)}</div>
                <div className="app-kpi-sub">Aquisição (Verba 1.1)</div>
              </div>

              <div className="app-kpi">
                <div className="app-kpi-title">Imposto de Selo do Crédito</div>
                <div className="app-kpi-value">{eur.format(results.seloCreditoValue)}</div>
                <div className="app-kpi-sub">{results.selo.seloCreditoRateLabel}</div>
              </div>
            </div>
          </Card>

          <Card
            title="Resumo"
            subtitle="Texto pronto para enviar ao cliente"
            right={
              <button
                className="app-btn-outline"
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(resumo);
                  alert("Resumo copiado para a área de transferência");
                }}
              >
                Copiar resumo
              </button>
            }
          >
            <textarea className="app-input h-48 resize-none" readOnly value={resumo} />
          </Card>

          {warnings.length ? (
            <Card title="Avisos" subtitle="Validações e alertas (não bloqueiam).">
              <div className="space-y-3">
                {warnings.map((w) => (
                  <div key={w.id} className="app-warning">
                    <div className="text-sm font-semibold text-amber-900">{w.title}</div>
                    {w.detail ? <div className="mt-1 text-sm text-amber-800">{w.detail}</div> : null}
                  </div>
                ))}
              </div>
            </Card>
          ) : null}
        </div>
      </main>
    </div>
  );
}
