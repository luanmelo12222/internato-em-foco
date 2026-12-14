import referenceRaw from "./reference.json";
import { STARTER_PROTOCOLS } from "@/data/starter-data";
import type {
  MedicalAbbreviation,
  Protocol,
  QuickGuideSection,
} from "@/types/clinical";

export const CATALOG_SHARDS = [
  "/data/catalog/clinica.json",
  "/data/catalog/ubs.json",
  "/data/catalog/pediatria.json",
  "/data/catalog/go.json",
  "/data/catalog/dermato.json",
  "/data/catalog/upa.json",
  "/data/catalog/guia-upa.json",
  "/data/catalog/sala-vermelha.json",
] as const;

let cachedFullCatalog: Protocol[] | null = null;
let inflightCatalogPromise: Promise<Protocol[]> | null = null;

/**
 * Carrega os 8 catálogos completos (842 protocolos) sob demanda via static assets
 * em `/data/catalog/*.json` (cacheado pelo Service Worker para uso 100% offline),
 * mantendo o bundle inicial leve e instantâneo no celular e Cloudflare Worker.
 */
export async function loadFullCatalog(): Promise<Protocol[]> {
  if (cachedFullCatalog && cachedFullCatalog.length > 0) {
    return cachedFullCatalog;
  }
  if (inflightCatalogPromise) {
    return inflightCatalogPromise;
  }

  inflightCatalogPromise = Promise.allSettled(
    CATALOG_SHARDS.map(async (url) => {
      const res = await fetch(url, { cache: "force-cache" }).catch(() =>
        fetch(url),
      );
      if (!res.ok) {
        throw new Error(`Falha ao carregar ${url}: ${res.status}`);
      }
      return (await res.json()) as Protocol[];
    }),
  )
    .then((results) => {
      const merged: Protocol[] = [];
      for (const r of results) {
        if (r.status === "fulfilled" && Array.isArray(r.value)) {
          merged.push(...r.value);
        }
      }
      if (merged.length > 0) {
        cachedFullCatalog = merged;
        return merged;
      }
      return STARTER_PROTOCOLS;
    })
    .finally(() => {
      inflightCatalogPromise = null;
    });

  return inflightCatalogPromise;
}

export function getInitialProtocols(): Protocol[] {
  return cachedFullCatalog ?? STARTER_PROTOCOLS;
}

export const QUICK_GUIDES: QuickGuideSection[] = (
  referenceRaw as {
    quick_guides: QuickGuideSection[];
    abbreviations: MedicalAbbreviation[];
  }
).quick_guides;

export const MEDICAL_ABBREVIATIONS: MedicalAbbreviation[] = (
  referenceRaw as {
    quick_guides: QuickGuideSection[];
    abbreviations: MedicalAbbreviation[];
  }
).abbreviations;

export interface VasoactiveDrugCard {
  name: string;
  dilution: string;
  concentration: string;
  doseRange: string;
  titration: string;
  rows: { doseLabel: string; rates: Record<number, string> }[];
}

export const WEIGHT_COLUMNS = [50, 60, 70, 80, 90, 100] as const;

/**
 * Tabelas rápidas estruturadas do Guia Rápido de Drogas Vasoativas (p. 258–260)
 * para consulta instantânea por peso na Sala Vermelha.
 */
export const VASOACTIVE_DRUGS: VasoactiveDrugCard[] = [
  {
    name: "Noradrenalina (Norepinefrina)",
    dilution: "Noradrenalina 4 mg/4 mL — 16 mL (4 amp) + SG 5% 234 mL",
    concentration: "64 mcg/mL",
    doseRange: "0,02 a 1,0 mcg/kg/min (até 2–3 mcg/kg/min em choque refratário)",
    titration: "Titular 2 mL/h a cada 2–5 min · Alvo PAM ≥ 65 mmHg",
    rows: [
      { doseLabel: "0,02 mcg/kg/min", rates: { 50: "0,9", 60: "1,1", 70: "1,3", 80: "1,5", 90: "1,7", 100: "1,9" } },
      { doseLabel: "0,1 mcg/kg/min", rates: { 50: "4,7", 60: "5,6", 70: "6,6", 80: "7,5", 90: "8,4", 100: "9,4" } },
      { doseLabel: "0,5 mcg/kg/min", rates: { 50: "23,4", 60: "28,1", 70: "32,8", 80: "37,5", 90: "42,2", 100: "46,9" } },
      { doseLabel: "1,0 mcg/kg/min", rates: { 50: "46,9", 60: "56,3", 70: "65,6", 80: "75,0", 90: "84,4", 100: "93,8" } },
    ],
  },
  {
    name: "Dobutamina",
    dilution: "Dobutamina 12,5 mg/mL — 80 mL (4 amp) + SF 0,9% 170 mL",
    concentration: "4 mg/mL",
    doseRange: "2 a 20 mcg/kg/min (≈ 0,03–0,3 mL/kg/h)",
    titration: "Titular 2 mL/h a cada 10 min · Monitorar FC e hipotensão",
    rows: [
      { doseLabel: "2 mcg/kg/min", rates: { 50: "1,5", 60: "1,8", 70: "2,1", 80: "2,4", 90: "2,7", 100: "3,0" } },
      { doseLabel: "10 mcg/kg/min", rates: { 50: "7,5", 60: "9,0", 70: "10,5", 80: "12,0", 90: "13,5", 100: "15,0" } },
      { doseLabel: "20 mcg/kg/min", rates: { 50: "15,0", 60: "18,0", 70: "21,0", 80: "24,0", 90: "27,0", 100: "30,0" } },
    ],
  },
  {
    name: "Epinefrina (Adrenalina)",
    dilution: "Epinefrina 1 mg/mL — 10 mL (10 amp) + SF 0,9% 240 mL",
    concentration: "40 mcg/mL",
    doseRange: "2 a 15 mL/h (≈ 1,3 a 10 mcg/min)",
    titration: "Titular 1–2 mL/h a cada 5–15 min",
    rows: [
      { doseLabel: "Início (bradicardia/choque)", rates: { 50: "2 mL/h", 60: "2 mL/h", 70: "2 mL/h", 80: "2 mL/h", 90: "2 mL/h", 100: "2 mL/h" } },
      { doseLabel: "Máximo padrão", rates: { 50: "15 mL/h", 60: "15 mL/h", 70: "15 mL/h", 80: "15 mL/h", 90: "15 mL/h", 100: "15 mL/h" } },
    ],
  },
  {
    name: "Nitroprussiato de Sódio (Nipride)",
    dilution: "Nitroprussiato 50 mg/2 mL — 2 mL + SG 5% 248 mL (equipo fotossensível)",
    concentration: "200 mcg/mL",
    doseRange: "0,25 a 10 mcg/kg/min",
    titration: "Titular 2 mL/h a cada 5 min · Risco de toxicidade por cianeto em doses altas/prolongadas",
    rows: [
      { doseLabel: "0,5 mcg/kg/min", rates: { 50: "7,5", 60: "9,0", 70: "10,5", 80: "12,0", 90: "13,5", 100: "15,0" } },
      { doseLabel: "2,0 mcg/kg/min", rates: { 50: "30,0", 60: "36,0", 70: "42,0", 80: "48,0", 90: "54,0", 100: "60,0" } },
      { doseLabel: "10 mcg/kg/min (máx)", rates: { 50: "150", 60: "180", 70: "210", 80: "240", 90: "270", 100: "300" } },
    ],
  },
  {
    name: "Nitroglicerina (Tridil)",
    dilution: "Nitroglicerina 5 mg/mL — 10 mL (50 mg) + SG 5% ou SF 0,9% 240 mL",
    concentration: "200 mcg/mL",
    doseRange: "5 a 200 mcg/min (1,5 a 60 mL/h)",
    titration: "Iniciar a 3 mL/h · Titular 1,5–3 mL/h a cada 5 min · Evitar se uso de sildenafila < 24h ou IAM de VD",
    rows: [
      { doseLabel: "Dose inicial (10 mcg/min)", rates: { 50: "3 mL/h", 60: "3 mL/h", 70: "3 mL/h", 80: "3 mL/h", 90: "3 mL/h", 100: "3 mL/h" } },
      { doseLabel: "Dose máxima (200 mcg/min)", rates: { 50: "60 mL/h", 60: "60 mL/h", 70: "60 mL/h", 80: "60 mL/h", 90: "60 mL/h", 100: "60 mL/h" } },
    ],
  },
  {
    name: "Vasopressina",
    dilution: "Vasopressina 20 UI/mL — 1 mL (20 UI) + SF 0,9% 99 mL",
    concentration: "0,2 UI/mL",
    doseRange: "0,01 a 0,04 UI/min (dose fixa de 0,03 UI/min = 9 mL/h)",
    titration: "Associar como 2º vasopressor no choque séptico refratário à noradrenalina",
    rows: [
      { doseLabel: "0,01 UI/min", rates: { 50: "3 mL/h", 60: "3 mL/h", 70: "3 mL/h", 80: "3 mL/h", 90: "3 mL/h", 100: "3 mL/h" } },
      { doseLabel: "0,03 UI/min (padrão)", rates: { 50: "9 mL/h", 60: "9 mL/h", 70: "9 mL/h", 80: "9 mL/h", 90: "9 mL/h", 100: "9 mL/h" } },
      { doseLabel: "0,04 UI/min (máx)", rates: { 50: "12 mL/h", 60: "12 mL/h", 70: "12 mL/h", 80: "12 mL/h", 90: "12 mL/h", 100: "12 mL/h" } },
    ],
  },
];

export interface IotDrugCard {
  name: string;
  role: "Indutor" | "Analgésico" | "Bloqueador Neuromuscular";
  presentation: string;
  doseFormula: string;
  notes: string;
  mlByWeight: Record<number, string>;
}

export const IOT_DRUGS: IotDrugCard[] = [
  {
    name: "Etomidato",
    role: "Indutor",
    presentation: "2 mg/mL (puro, sem diluição)",
    doseFormula: "0,3 mg/kg (≈ 0,15 mL/kg) EV bolus",
    notes: "Hemodinamicamente neutro — excelente escolha no choque e na emergência.",
    mlByWeight: { 50: "7,5 mL", 60: "9 mL", 70: "10,5 mL", 80: "12 mL", 90: "13,5 mL", 100: "15 mL" },
  },
  {
    name: "Quetamina (Cetamina)",
    role: "Indutor",
    presentation: "50 mg/mL (diluir para 10 mg/mL ou usar conforme padrão)",
    doseFormula: "1,5 a 2 mg/kg EV bolus (≈ 0,03–0,04 mL/kg na apresentação 50 mg/mL)",
    notes: "Broncodilatador e preserva drive hemodinâmico — ideal em asma grave e hipotensão.",
    mlByWeight: { 50: "1,5–2 mL", 60: "1,8–2,4 mL", 70: "2,1–2,8 mL", 80: "2,4–3,2 mL", 90: "2,7–3,6 mL", 100: "3–4 mL" },
  },
  {
    name: "Propofol",
    role: "Indutor",
    presentation: "10 mg/mL (puro, sem diluição)",
    doseFormula: "1,5 a 2,5 mg/kg (≈ 0,15–0,25 mL/kg) EV bolus lento",
    notes: "Pode causar hipotensão importante — evitar ou reduzir dose em pacientes instáveis.",
    mlByWeight: { 50: "7,5–12,5 mL", 60: "9–15 mL", 70: "10,5–17,5 mL", 80: "12–20 mL", 90: "13,5–22,5 mL", 100: "15–25 mL" },
  },
  {
    name: "Midazolam",
    role: "Indutor",
    presentation: "5 mg/mL",
    doseFormula: "0,2 a 0,3 mg/kg (≈ 0,04–0,06 mL/kg) EV bolus",
    notes: "Início mais lento que etomidato; risco de hipotensão. Sedação contínua: 150 mg (30 mL) + SF 120 mL (1 mg/mL).",
    mlByWeight: { 50: "2–3 mL", 60: "2,4–3,6 mL", 70: "2,8–4,2 mL", 80: "3,2–4,8 mL", 90: "3,6–5,4 mL", 100: "4–6 mL" },
  },
  {
    name: "Fentanil (Pré-tratamento)",
    role: "Analgésico",
    presentation: "50 mcg/mL",
    doseFormula: "2 a 3 mcg/kg (≈ 0,04–0,06 mL/kg) EV lento 3 min antes da indução",
    notes: "Atenua resposta simpática à laringoscopia (útil em HIC, dissecção de aorta e SCA).",
    mlByWeight: { 50: "2–3 mL", 60: "2,4–3,6 mL", 70: "2,8–4,2 mL", 80: "3,2–4,8 mL", 90: "3,6–5,4 mL", 100: "4–6 mL" },
  },
  {
    name: "Succinilcolina (Suxametônio)",
    role: "Bloqueador Neuromuscular",
    presentation: "100 mg/fr — reconstituir em 10 mL SF 0,9% (10 mg/mL)",
    doseFormula: "1,0 a 1,5 mg/kg (≈ 0,1–0,15 mL/kg) EV bolus",
    notes: "Início 45–60s, duração 6–10 min. Evitar em hipercalemia, queimados > 48h, rabdomiólise e miopatias.",
    mlByWeight: { 50: "5–7,5 mL", 60: "6–9 mL", 70: "7–10,5 mL", 80: "8–12 mL", 90: "9–13,5 mL", 100: "10–15 mL" },
  },
  {
    name: "Rocurônio",
    role: "Bloqueador Neuromuscular",
    presentation: "10 mg/mL (ampola 50 mg/5 mL, puro)",
    doseFormula: "1,2 mg/kg (≈ 0,12 mL/kg) EV bolus em ISR",
    notes: "Início 45–60s, duração 45–60 min. Seguro em hipercalemia; antídoto: Sugamadex.",
    mlByWeight: { 50: "6 mL", 60: "7,2 mL", 70: "8,4 mL", 80: "9,6 mL", 90: "10,8 mL", 100: "12 mL" },
  },
];
