import type { DoseFormula } from "@/types/clinical";

export function imc(pesoKg: number, alturaM: number) {
  return pesoKg / (alturaM * alturaM);
}

export function classificaImc(v: number) {
  if (v < 18.5) return "Baixo peso";
  if (v < 25) return "Eutrófico";
  if (v < 30) return "Sobrepeso";
  if (v < 35) return "Obesidade grau I";
  if (v < 40) return "Obesidade grau II";
  return "Obesidade grau III";
}

/** Cockcroft-Gault, mL/min */
export function cockcroftGault(
  idade: number,
  pesoKg: number,
  creat: number,
  feminino: boolean,
) {
  const v = ((140 - idade) * pesoKg) / (72 * creat);
  return feminino ? v * 0.85 : v;
}

export function curb65(c: {
  confusao: boolean;
  ureia: boolean;
  fr: boolean;
  pa: boolean;
  idade: boolean;
}) {
  return [c.confusao, c.ureia, c.fr, c.pa, c.idade].filter(Boolean).length;
}

export function classificaCurb65(score: number) {
  if (score <= 1) return "Baixo risco — considerar tratamento ambulatorial";
  if (score === 2) return "Risco moderado — considerar internação em enfermaria";
  return "Alto risco — internação hospitalar, avaliar UTI";
}

export function glasgow(ocular: number, verbal: number, motora: number) {
  return ocular + verbal + motora;
}

export function cha2ds2vasc(c: {
  icc: boolean;
  has: boolean;
  idade75: boolean;
  dm: boolean;
  avc: boolean;
  vascular: boolean;
  idade65: boolean;
  feminino: boolean;
}) {
  return (
    (c.icc ? 1 : 0) +
    (c.has ? 1 : 0) +
    (c.idade75 ? 2 : 0) +
    (c.dm ? 1 : 0) +
    (c.avc ? 2 : 0) +
    (c.vascular ? 1 : 0) +
    (c.idade65 && !c.idade75 ? 1 : 0) +
    (c.feminino ? 1 : 0)
  );
}

/** CHA2DS2-VA (Diretriz ESC 2024 — sem critério de sexo) */
export function cha2ds2va(c: {
  icc: boolean;
  has: boolean;
  idade75: boolean;
  dm: boolean;
  avc: boolean;
  vascular: boolean;
  idade65: boolean;
}) {
  return (
    (c.icc ? 1 : 0) +
    (c.has ? 1 : 0) +
    (c.idade75 ? 2 : 0) +
    (c.dm ? 1 : 0) +
    (c.avc ? 2 : 0) +
    (c.vascular ? 1 : 0) +
    (c.idade65 && !c.idade75 ? 1 : 0)
  );
}

export function classificaCha2ds2va(score: number) {
  if (score === 0) return "Baixo risco — anticoagulação geralmente não indicada";
  if (score === 1) return "Risco intermediário — considerar anticoagulação oral";
  return "Alto risco (≥ 2) — anticoagulação oral recomendada (salvo contraindicação)";
}

/** Fórmula de Parkland para queimados (4 mL × peso × %SCQ nas primeiras 24h) */
export function parkland(pesoKg: number, scqPercent: number) {
  if (!(pesoKg > 0) || !(scqPercent > 0)) {
    return {
      total24hMl: 0,
      primeiras8hMl: 0,
      taxaPrimeiras8hMlH: 0,
      proximas16hMl: 0,
      taxaProximas16hMlH: 0,
    };
  }
  const total24hMl = 4 * pesoKg * scqPercent;
  const primeiras8hMl = total24hMl / 2;
  const proximas16hMl = total24hMl / 2;
  return {
    total24hMl,
    primeiras8hMl,
    taxaPrimeiras8hMlH: primeiras8hMl / 8,
    proximas16hMl,
    taxaProximas16hMlH: proximas16hMl / 16,
  };
}

/** Holliday-Segar para hidratação venosa de manutenção pediátrica */
export function hollidaySegar(pesoKg: number) {
  if (!(pesoKg > 0)) {
    return { totalMlDia: 0, taxaMlH: 0 };
  }
  let totalMlDia: number;
  if (pesoKg <= 10) {
    totalMlDia = pesoKg * 100;
  } else if (pesoKg <= 20) {
    totalMlDia = 1000 + (pesoKg - 10) * 50;
  } else {
    totalMlDia = 1500 + (pesoKg - 20) * 20;
  }
  return {
    totalMlDia,
    taxaMlH: totalMlDia / 24,
  };
}

export interface CalculatedDoseResult {
  doseMg: number;
  dailyMg: number;
  volumeMl: number;
  gotas: number | null;
  clampedByMax: boolean;
  displayText: string;
}

/** Calcula dose pediátrica estruturada (usada no Modo Pediátrico dos protocolos) */
export function calcularDoseFormula(
  formula: DoseFormula,
  pesoKg: number,
): CalculatedDoseResult {
  const dosesPerDay = Math.max(1, formula.doses_per_day || 1);
  let doseMg = 0;

  if (
    typeof formula.mg_per_kg_per_dose === "number" &&
    formula.mg_per_kg_per_dose > 0
  ) {
    doseMg = formula.mg_per_kg_per_dose * pesoKg;
  } else if (
    typeof formula.mg_per_kg_per_day === "number" &&
    formula.mg_per_kg_per_day > 0
  ) {
    doseMg = (formula.mg_per_kg_per_day * pesoKg) / dosesPerDay;
  }

  let clampedByMax = false;
  if (
    typeof formula.max_single_dose_mg === "number" &&
    formula.max_single_dose_mg > 0 &&
    doseMg > formula.max_single_dose_mg
  ) {
    doseMg = formula.max_single_dose_mg;
    clampedByMax = true;
  }

  let dailyMg = doseMg * dosesPerDay;
  if (
    typeof formula.max_daily_dose_mg === "number" &&
    formula.max_daily_dose_mg > 0 &&
    dailyMg > formula.max_daily_dose_mg
  ) {
    dailyMg = formula.max_daily_dose_mg;
    doseMg = dailyMg / dosesPerDay;
    clampedByMax = true;
  }

  const conc =
    formula.concentration_mg_per_ml > 0 ? formula.concentration_mg_per_ml : 1;
  const volumeMl = doseMg / conc;
  const gotas =
    typeof formula.drops_per_ml === "number" && formula.drops_per_ml > 0
      ? Math.round(volumeMl * formula.drops_per_ml)
      : null;

  let displayText = "";
  if (formula.unit === "gotas" && gotas !== null) {
    displayText = `${gotas} gotas (${Math.round(doseMg)} mg) ${formula.route} ${formula.schedule_label}`;
  } else if (formula.unit === "mL") {
    displayText = `${volumeMl.toFixed(1)} mL (${Math.round(doseMg)} mg) ${formula.route} ${formula.schedule_label}`;
  } else {
    displayText = `${Math.round(doseMg)} mg ${formula.route} ${formula.schedule_label}`;
  }

  return {
    doseMg,
    dailyMg,
    volumeMl,
    gotas,
    clampedByMax,
    displayText,
  };
}

export interface PediatricQuickDose {
  id: string;
  category: "analgesico" | "antibiotico" | "corticoide_antiemetico" | "hidratacao";
  drug: string;
  presentation: string;
  doseSummary: string;
  detail: string;
  clampedByMax?: boolean | undefined;
}

/** Calculadora rápida de doses pediátricas por peso (100% offline) */
export function calcularDosesPediatricas(pesoKg: number): PediatricQuickDose[] {
  if (!(pesoKg > 0)) return [];

  // 1. Dipirona gotas 500 mg/mL (20 gts/mL -> 25 mg/gota) — ~20 mg/kg/dose (aprox. 0,8 a 1 gota/kg), máx 40 gts (1000 mg)
  const dipironaDoseMg = Math.min(20 * pesoKg, 1000);
  const dipironaClamped = 20 * pesoKg > 1000;
  const dipironaGotas = Math.round((dipironaDoseMg / 500) * 20);

  // 2. Dipirona solução oral 50 mg/mL — 20 mg/kg/dose, máx 20 mL (1000 mg)
  const dipironaSolMl = dipironaDoseMg / 50;

  // 3. Dipirona EV 500 mg/mL (ampola 2 mL = 1000 mg) — 15–20 mg/kg/dose, máx 2 mL (1000 mg)
  const dipironaEvMg = Math.min(20 * pesoKg, 1000);
  const dipironaEvMl = dipironaEvMg / 500;

  // 4. Paracetamol gotas 200 mg/mL (20 gts/mL -> 10 mg/gota) — 10–15 mg/kg/dose (usando 15 mg/kg -> 1,5 gota/kg; faixa 1 a 1,5 gta/kg), máx 750 mg (75 gts)
  const paracetamolMinMg = Math.min(10 * pesoKg, 500);
  const paracetamolMaxMg = Math.min(15 * pesoKg, 750);
  const paracetamolClamped = 15 * pesoKg > 750;
  const paracetamolMinGts = Math.round((paracetamolMinMg / 200) * 20);
  const paracetamolMaxGts = Math.round((paracetamolMaxMg / 200) * 20);

  // 5. Ibuprofeno gotas 50 mg/mL (20 gts/mL) e 100 mg/mL (20 gts/mL) — 10 mg/kg/dose, máx 400 mg/dose
  const ibuDoseMg = Math.min(10 * pesoKg, 400);
  const ibuClamped = 10 * pesoKg > 400;
  const ibu50Gts = Math.round((ibuDoseMg / 50) * 20);
  const ibu100Gts = Math.round((ibuDoseMg / 100) * 20);

  // 6. Amoxicilina 250 mg/5 mL (50 mg/mL) — 50 mg/kg/dia 8/8h (máx 1500 mg/dia) e 90 mg/kg/dia 12/12h (máx 3000 mg/dia)
  const amox50DiaMg = Math.min(50 * pesoKg, 1500);
  const amox50DoseMl = amox50DiaMg / 3 / 50;
  const amox90DiaMg = Math.min(90 * pesoKg, 3000);
  const amox90DoseMl = amox90DiaMg / 2 / 50;

  // 7. Cefalexina 250 mg/5 mL (50 mg/mL) — 50 mg/kg/dia 6/6h (máx 2000 mg/dia)
  const cefaDiaMg = Math.min(50 * pesoKg, 2000);
  const cefaDoseMl = cefaDiaMg / 4 / 50;

  // 7b. Amoxicilina + Clavulanato 400+57 mg/5 mL (80 mg/mL de amox) — 50 mg/kg/dia 12/12h (máx 1750 mg/dia)
  const amoxClavDiaMg = Math.min(50 * pesoKg, 1750);
  const amoxClavDoseMl = amoxClavDiaMg / 2 / 80;

  // 7c. Azitromicina 200 mg/5 mL (40 mg/mL) — 10 mg/kg/dia 1x/dia (máx 500 mg/dia)
  const azitroDiaMg = Math.min(10 * pesoKg, 500);
  const azitroDoseMl = azitroDiaMg / 40;

  // 7d. Prednisolona solução oral 3 mg/mL — 1 a 2 mg/kg/dia 1x/dia (usando 1,5 mg/kg; máx 40 mg/dia)
  const predMinMg = Math.min(1 * pesoKg, 40);
  const predMaxMg = Math.min(2 * pesoKg, 60);
  const predMinMl = predMinMg / 3;
  const predMaxMl = predMaxMg / 3;

  // 7e. Dexametasona 0,6 mg/kg dose única (Crupe — máx 10 mg)
  const dexaCrupeMg = Math.min(0.6 * pesoKg, 10);

  // 7f. Ondansetrona VO/EV — 0,15 mg/kg/dose (máx 4 mg < 40 kg ou 8 mg)
  const ondaMax = pesoKg >= 40 ? 8 : 4;
  const ondaDoseMg = Math.min(0.15 * pesoKg, ondaMax);

  // 8. SRO — Planos A, B e C
  const sroPlanoBMin = Math.round(50 * pesoKg);
  const sroPlanoBMax = Math.round(100 * pesoKg);
  const sroPlanoCExp = Math.round(20 * pesoKg);
  const planoAOrientacao =
    pesoKg < 10
      ? "50 a 100 mL após cada evacuação líquida ou vômito"
      : "100 a 200 mL após cada evacuação líquida ou vômito";

  return [
    {
      id: "dipirona-gotas",
      category: "analgesico",
      drug: "Dipirona Gotas",
      presentation: "500 mg/mL (20 gotas/mL)",
      doseSummary: `${dipironaGotas} gotas VO de 6/6h`,
      detail: `${Math.round(dipironaDoseMg)} mg/dose (20 mg/kg/dose · máx. 1 g/dose). Evitar em < 3 meses ou < 5 kg.`,
      clampedByMax: dipironaClamped,
    },
    {
      id: "dipirona-solucao",
      category: "analgesico",
      drug: "Dipirona Solução Oral",
      presentation: "50 mg/mL",
      doseSummary: `${dipironaSolMl.toFixed(1)} mL VO de 6/6h`,
      detail: `${Math.round(dipironaDoseMg)} mg/dose (20 mg/kg/dose · máx. 20 mL/dose).`,
      clampedByMax: dipironaClamped,
    },
    {
      id: "dipirona-ev",
      category: "analgesico",
      drug: "Dipirona EV",
      presentation: "500 mg/mL (ampola 2 mL = 1 g)",
      doseSummary: `${dipironaEvMl.toFixed(2)} mL EV de 6/6h`,
      detail: `${Math.round(dipironaEvMg)} mg/dose — diluir em SF 0,9% (ex: 10–20 mL) e infundir lento.`,
      clampedByMax: dipironaClamped,
    },
    {
      id: "paracetamol-gotas",
      category: "analgesico",
      drug: "Paracetamol Gotas",
      presentation: "200 mg/mL (20 gotas/mL)",
      doseSummary: `${paracetamolMinGts} a ${paracetamolMaxGts} gotas VO de 6/6h`,
      detail: `${Math.round(paracetamolMinMg)}–${Math.round(paracetamolMaxMg)} mg/dose (10–15 mg/kg/dose · máx. 750 mg/dose e 5 doses/dia).`,
      clampedByMax: paracetamolClamped,
    },
    {
      id: "ibuprofeno-gotas",
      category: "analgesico",
      drug: "Ibuprofeno Gotas",
      presentation: "50 mg/mL ou 100 mg/mL (≥ 6 meses)",
      doseSummary: `${ibu50Gts} gts (50 mg/mL) ou ${ibu100Gts} gts (100 mg/mL) de 8/8h`,
      detail: `${Math.round(ibuDoseMg)} mg/dose (10 mg/kg/dose · máx. 400 mg/dose). Contraindicado em suspeita de dengue ou desidratação grave.`,
      clampedByMax: ibuClamped,
    },
    {
      id: "amoxicilina-50",
      category: "antibiotico",
      drug: "Amoxicilina (Dose Padrão 50 mg/kg/dia)",
      presentation: "Suspensão 250 mg/5 mL (50 mg/mL)",
      doseSummary: `${amox50DoseMl.toFixed(1)} mL VO de 8/8h`,
      detail: `${Math.round(amox50DiaMg)} mg/dia dividido em 3 tomadas (máx. 1,5 g/dia). Ex: faringoamigdalite, OMA não complicada.`,
      clampedByMax: 50 * pesoKg > 1500,
    },
    {
      id: "amoxicilina-90",
      category: "antibiotico",
      drug: "Amoxicilina (Dose Dobrada 90 mg/kg/dia)",
      presentation: "Suspensão 250 mg/5 mL (50 mg/mL)",
      doseSummary: `${amox90DoseMl.toFixed(1)} mL VO de 12/12h`,
      detail: `${Math.round(amox90DiaMg)} mg/dia dividido em 2 tomadas (máx. 3 g/dia). Ex: OMA grave/recorrente, PAC, rinossinusite.`,
      clampedByMax: 90 * pesoKg > 3000,
    },
    {
      id: "cefalexina",
      category: "antibiotico",
      drug: "Cefalexina (50 mg/kg/dia)",
      presentation: "Suspensão 250 mg/5 mL (50 mg/mL)",
      doseSummary: `${cefaDoseMl.toFixed(1)} mL VO de 6/6h`,
      detail: `${Math.round(cefaDiaMg)} mg/dia dividido em 4 tomadas (máx. 2 g/dia). Ex: impetigo extenso, celulite leve, ITU baixa.`,
      clampedByMax: 50 * pesoKg > 2000,
    },
    {
      id: "amox-clav",
      category: "antibiotico",
      drug: "Amoxicilina + Clavulanato (50 mg/kg/dia)",
      presentation: "Suspensão 400 + 57 mg/5 mL (80 mg/mL de amox)",
      doseSummary: `${amoxClavDoseMl.toFixed(1)} mL VO de 12/12h`,
      detail: `${Math.round(amoxClavDiaMg)} mg/dia de amoxicilina em 2 tomadas (máx. 1750 mg/dia). Ex: rinossinusite, OMA refratária, mordedura.`,
      clampedByMax: 50 * pesoKg > 1750,
    },
    {
      id: "azitromicina",
      category: "antibiotico",
      drug: "Azitromicina (10 mg/kg/dia)",
      presentation: "Suspensão 200 mg/5 mL (40 mg/mL)",
      doseSummary: `${azitroDoseMl.toFixed(1)} mL VO 1x/dia (3–5 dias)`,
      detail: `${Math.round(azitroDiaMg)} mg/dia (máx. 500 mg/dia). Ex: pneumonia atípica, coqueluche, alergia grave a betalactâmicos.`,
      clampedByMax: 10 * pesoKg > 500,
    },
    {
      id: "prednisolona",
      category: "corticoide_antiemetico",
      drug: "Prednisolona Solução Oral",
      presentation: "3 mg/mL (1 a 2 mg/kg/dia)",
      doseSummary: `${predMinMl.toFixed(1)} a ${predMaxMl.toFixed(1)} mL VO 1x/dia pela manhã`,
      detail: `${Math.round(predMinMg)}–${Math.round(predMaxMg)} mg/dia por 3–5 dias (máx. 40–60 mg/dia). Ex: crise asmática, urticária moderada.`,
      clampedByMax: 2 * pesoKg > 60,
    },
    {
      id: "dexametasona-crupe",
      category: "corticoide_antiemetico",
      drug: "Dexametasona (Crupe / Laringite)",
      presentation: "0,6 mg/kg dose única (VO / IM / EV)",
      doseSummary: `${dexaCrupeMg.toFixed(1)} mg dose única`,
      detail: `Máx. 10 mg. Elixir 0,1 mg/mL ou ampola 4 mg/mL (${(dexaCrupeMg / 4).toFixed(2)} mL IM/EV).`,
      clampedByMax: 0.6 * pesoKg > 10,
    },
    {
      id: "ondansetrona",
      category: "corticoide_antiemetico",
      drug: "Ondansetrona (Antiemético)",
      presentation: "0,15 mg/kg/dose (VO comprimido orodispersível ou EV)",
      doseSummary: `${ondaDoseMg.toFixed(1)} mg VO ou EV até de 8/8h`,
      detail: `Ampola 2 mg/mL → ${(ondaDoseMg / 2).toFixed(2)} mL EV lento (máx. ${ondaMax} mg/dose). Útil na TRO de GECA com vômitos persistentes.`,
      clampedByMax: 0.15 * pesoKg > ondaMax,
    },
    {
      id: "sro-plano-a",
      category: "hidratacao",
      drug: "SRO — Plano A (Sem Desidratação)",
      presentation: "Sais de Reidratação Oral (1 envelope em 1 L água filtrada)",
      doseSummary: planoAOrientacao,
      detail: "Domiciliar. Manter aleitamento/alimentação habitual + zinco VO por 10–14 dias.",
    },
    {
      id: "sro-plano-b",
      category: "hidratacao",
      drug: "SRO — Plano B (Desidratação Leve/Moderada)",
      presentation: "TRO supervisionada na unidade (4 a 6 horas)",
      doseSummary: `${sroPlanoBMin} a ${sroPlanoBMax} mL em 4–6 horas`,
      detail: "50 a 100 mL/kg em pequenas alíquotas frequentes. Reavaliar sinais de hidratação continuamente.",
    },
    {
      id: "sro-plano-c",
      category: "hidratacao",
      drug: "Plano C — Expansão Venosa (Desidratação Grave)",
      presentation: "SF 0,9% ou Ringer Lactato EV",
      doseSummary: `${sroPlanoCExp} mL EV rápido (20 mL/kg)`,
      detail: "Repetir alíquotas de 20 mL/kg conforme reavaliação de perfusão/pulsos/nível de consciência. Avaliar protocolo MS/PALS por faixa etária (< 1 ano vs ≥ 1 ano).",
    },
  ];
}

export interface PediatricVitalRow {
  id: string;
  ageLabel: string;
  approxWeight: string;
  fcAwake: string;
  frNormal: string;
  pasNormal: string;
  hypotensionPas: string;
}

export const SINAIS_VITAIS_PEDIATRICOS: PediatricVitalRow[] = [
  {
    id: "rn",
    ageLabel: "Recém-nascido (0–28 dias)",
    approxWeight: "3–4 kg",
    fcAwake: "100–205 bpm",
    frNormal: "30–60 irpm",
    pasNormal: "60–76 mmHg",
    hypotensionPas: "< 60 mmHg",
  },
  {
    id: "lactente",
    ageLabel: "Lactente (1–12 meses)",
    approxWeight: "4–10 kg",
    fcAwake: "100–180 bpm",
    frNormal: "30–53 irpm",
    pasNormal: "72–104 mmHg",
    hypotensionPas: "< 70 mmHg",
  },
  {
    id: "pre-escolar-1",
    ageLabel: "1 a 3 anos",
    approxWeight: "10–14 kg",
    fcAwake: "98–140 bpm",
    frNormal: "22–37 irpm",
    pasNormal: "86–106 mmHg",
    hypotensionPas: "< 70 + (2 × idade)",
  },
  {
    id: "pre-escolar-2",
    ageLabel: "3 a 5 anos",
    approxWeight: "14–19 kg",
    fcAwake: "80–120 bpm",
    frNormal: "20–28 irpm",
    pasNormal: "89–112 mmHg",
    hypotensionPas: "< 70 + (2 × idade)",
  },
  {
    id: "escolar",
    ageLabel: "6 a 11 anos",
    approxWeight: "20–36 kg",
    fcAwake: "75–118 bpm",
    frNormal: "18–25 irpm",
    pasNormal: "97–115 mmHg",
    hypotensionPas: "< 70 + (2 × idade)",
  },
  {
    id: "adolescente",
    ageLabel: "≥ 12 anos",
    approxWeight: "> 38 kg",
    fcAwake: "60–100 bpm",
    frNormal: "12–20 irpm",
    pasNormal: "110–131 mmHg",
    hypotensionPas: "< 90 mmHg",
  },
];

/* ============================================================================
 * CALCULADORAS DE SALA VERMELHA, ENFERMARIA E G.O. (100% OFFLINE)
 * ============================================================================ */

export type DvaDrugId =
  | "noradrenalina"
  | "dobutamina"
  | "nitroprussiato"
  | "epinefrina"
  | "nitroglicerina"
  | "vasopressina";

export interface DvaProtocolSpec {
  id: DvaDrugId;
  name: string;
  dilution: string;
  /** Concentração em mcg/mL (ou UI/mL para vasopressina) */
  concentrationPerMl: number;
  unit: "mcg/kg/min" | "mcg/min" | "UI/min";
  defaultDose: number;
  minDose: number;
  maxDose: number;
  step: number;
  titrationNote: string;
}

export const DVA_SPECS: DvaProtocolSpec[] = [
  {
    id: "noradrenalina",
    name: "Noradrenalina",
    dilution: "16 mL (4 amp 4mg/4mL) + SG 5% 234 mL = 250 mL (64 mcg/mL)",
    concentrationPerMl: 64,
    unit: "mcg/kg/min",
    defaultDose: 0.1,
    minDose: 0.02,
    maxDose: 2.0,
    step: 0.02,
    titrationNote: "Alvo PAM ≥ 65 mmHg · Titular 2 mL/h a cada 2–5 min.",
  },
  {
    id: "dobutamina",
    name: "Dobutamina",
    dilution: "80 mL (4 amp 250mg/20mL) + SF 0,9% 170 mL = 250 mL (4000 mcg/mL)",
    concentrationPerMl: 4000,
    unit: "mcg/kg/min",
    defaultDose: 5,
    minDose: 2,
    maxDose: 20,
    step: 1,
    titrationNote: "Titular 2 mL/h a cada 10 min · Monitorar FC e hipotensão.",
  },
  {
    id: "nitroprussiato",
    name: "Nitroprussiato (Nipride)",
    dilution: "2 mL (50 mg) + SG 5% 248 mL = 250 mL (200 mcg/mL · fotossensível)",
    concentrationPerMl: 200,
    unit: "mcg/kg/min",
    defaultDose: 0.5,
    minDose: 0.25,
    maxDose: 10,
    step: 0.25,
    titrationNote: "Titular 2 mL/h a cada 5 min · Atenção à toxicidade por cianeto.",
  },
  {
    id: "epinefrina",
    name: "Epinefrina (Adrenalina)",
    dilution: "10 mL (10 amp 1mg/mL) + SF 0,9% 240 mL = 250 mL (40 mcg/mL)",
    concentrationPerMl: 40,
    unit: "mcg/min",
    defaultDose: 2,
    minDose: 1,
    maxDose: 10,
    step: 0.5,
    titrationNote: "Bradicardia sintomática/choque: iniciar 2–10 mcg/min (3–15 mL/h).",
  },
  {
    id: "nitroglicerina",
    name: "Nitroglicerina (Tridil)",
    dilution: "10 mL (50 mg) + SG 5% 240 mL = 250 mL (200 mcg/mL)",
    concentrationPerMl: 200,
    unit: "mcg/min",
    defaultDose: 10,
    minDose: 5,
    maxDose: 200,
    step: 5,
    titrationNote: "Iniciar 5–10 mcg/min (1,5–3 mL/h) · Evitar em IAM de VD ou sildenafila < 24h.",
  },
  {
    id: "vasopressina",
    name: "Vasopressina",
    dilution: "1 mL (20 UI) + SF 0,9% 99 mL = 100 mL (0,2 UI/mL)",
    concentrationPerMl: 0.2,
    unit: "UI/min",
    defaultDose: 0.03,
    minDose: 0.01,
    maxDose: 0.04,
    step: 0.01,
    titrationNote: "Dose fixa habitual no choque séptico refratário: 0,03 UI/min (9 mL/h).",
  },
];

/** Converte dose desejada -> taxa BIC em mL/h */
export function dvaDoseParaMlHora(
  spec: DvaProtocolSpec,
  dose: number,
  pesoKg: number,
): number {
  if (!(dose > 0) || !(spec.concentrationPerMl > 0)) return 0;
  if (spec.unit === "mcg/kg/min") {
    if (!(pesoKg > 0)) return 0;
    return (dose * pesoKg * 60) / spec.concentrationPerMl;
  }
  return (dose * 60) / spec.concentrationPerMl;
}

/** Converte taxa BIC (mL/h) -> dose efetiva (mcg/kg/min, mcg/min ou UI/min) */
export function dvaMlHoraParaDose(
  spec: DvaProtocolSpec,
  mlHora: number,
  pesoKg: number,
): number {
  if (!(mlHora > 0) || !(spec.concentrationPerMl > 0)) return 0;
  if (spec.unit === "mcg/kg/min") {
    if (!(pesoKg > 0)) return 0;
    return (mlHora * spec.concentrationPerMl) / (pesoKg * 60);
  }
  return (mlHora * spec.concentrationPerMl) / 60;
}

/** Sódio corrigido pela glicemia (Katz: fator 1,6; fator 2,4 se glicemia > 400 mg/dL) */
export function sodioCorrigido(naMedido: number, glicemiaMgDl: number) {
  const excesso = Math.max(0, (glicemiaMgDl - 100) / 100);
  return {
    katz16: naMedido + 1.6 * excesso,
    hillier24: naMedido + 2.4 * excesso,
    usarFatorAlto: glicemiaMgDl > 400,
  };
}

/** Ânion Gap + correção pela albumina + classificação */
export function anionGap(
  na: number,
  cl: number,
  hco3: number,
  albumina?: number | null,
) {
  const ag = na - (cl + hco3);
  const agCorrigido =
    typeof albumina === "number" && Number.isFinite(albumina) && albumina > 0
      ? ag + 2.5 * (4 - albumina)
      : null;
  const ref = agCorrigido ?? ag;
  const status =
    ref > 12
      ? "Ânion Gap elevado (pensar em CAD, acidose lática, uremia, intoxicações — MUDPILES/GOLDMARK)"
      : "Ânion Gap normal (acidose hiperclorêmica — perdas GI ou ATR)";
  return { ag, agCorrigido, status };
}

/** Cálcio total corrigido pela albumina (mg/dL) */
export function calcioCorrigido(caTotal: number, albumina: number) {
  return caTotal + 0.8 * (4 - albumina);
}

/** Pressão Arterial Média (mmHg) */
export function pressaoArterialMedia(pas: number, pad: number) {
  return (pas + 2 * pad) / 3;
}

/** Peso Predito (ARDSNet) e Volume Corrente Protetor em VM (6–8 mL/kg) */
export function pesoPreditoVm(alturaCm: number, feminino: boolean) {
  if (!(alturaCm > 0)) {
    return { pesoPreditoKg: 0, vt6Ml: 0, vt7Ml: 0, vt8Ml: 0 };
  }
  const base = feminino ? 45.5 : 50;
  const pesoPreditoKg = Math.max(10, base + 0.91 * (alturaCm - 152.4));
  return {
    pesoPreditoKg,
    vt6Ml: Math.round(pesoPreditoKg * 6),
    vt7Ml: Math.round(pesoPreditoKg * 7),
    vt8Ml: Math.round(pesoPreditoKg * 8),
  };
}

/** TFG estimada pela equação CKD-EPI 2021 (sem fator raça, mL/min/1,73 m²) */
export function ckdEpi2021(creat: number, idade: number, feminino: boolean) {
  if (!(creat > 0) || !(idade > 0)) return { tfg: 0, estagio: "" };
  const kappa = feminino ? 0.7 : 0.9;
  const alpha = feminino ? -0.241 : -0.302;
  const ratio = creat / kappa;
  const tfg =
    142 *
    Math.pow(Math.min(ratio, 1), alpha) *
    Math.pow(Math.max(ratio, 1), -1.2) *
    Math.pow(0.9938, idade) *
    (feminino ? 1.012 : 1);

  let estagio = "G1 — Normal ou alta (≥ 90)";
  if (tfg < 15) estagio = "G5 — Falência renal (< 15)";
  else if (tfg < 30) estagio = "G4 — Redução grave (15–29)";
  else if (tfg < 45) estagio = "G3b — Redução moderada a grave (30–44)";
  else if (tfg < 60) estagio = "G3a — Redução leve a moderada (45–59)";
  else if (tfg < 90) estagio = "G2 — Levemente reduzida (60–89)";

  return { tfg, estagio };
}

/** Idade Gestacional e Data Provável do Parto (Regra de Naegele = DUM + 280 dias) */
export function idadeGestacionalDpp(dumIso: string, refDate: Date = new Date()) {
  const parts = dumIso.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return null;
  const [y, m, d] = parts as [number, number, number];
  const dumUtc = Date.UTC(y, m - 1, d);
  const refUtc = Date.UTC(
    refDate.getFullYear(),
    refDate.getMonth(),
    refDate.getDate(),
  );
  const diffDays = Math.floor((refUtc - dumUtc) / 86_400_000);
  if (diffDays < 0 || diffDays > 320) return null;

  const semanas = Math.floor(diffDays / 7);
  const dias = diffDays % 7;
  const dppDate = new Date(dumUtc + 280 * 86_400_000);
  const dppStr = `${String(dppDate.getUTCDate()).padStart(2, "0")}/${String(
    dppDate.getUTCMonth() + 1,
  ).padStart(2, "0")}/${dppDate.getUTCFullYear()}`;

  const trimestre =
    semanas < 14
      ? "1º trimestre"
      : semanas < 28
        ? "2º trimestre"
        : "3º trimestre";

  return { semanas, dias, totalDias: diffDays, trimestre, dppStr };
}
