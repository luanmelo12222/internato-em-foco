export type AreaId =
  | "ubs"
  | "clinica"
  | "pediatria"
  | "go"
  | "dermato"
  | "upa"
  | "sala_vermelha";

export type SettingId =
  | "ambulatorio"
  | "ps"
  | "enfermaria"
  | "sala_vermelha";

export type TemplateCategory =
  | "soap"
  | "admissao"
  | "evolucao"
  | "passagem_caso"
  | "exame_fisico"
  | "prescricao";

export type NavTab = "inicio" | "buscar" | "modelos" | "calculadoras";

export interface PrescriptionItem {
  drug: string;
  route: string;
  posology: string;
  quantity?: string | undefined;
  notes?: string | undefined;
  group?: string | undefined;
}

export interface DoseFormula {
  drug: string;
  concentration_mg_per_ml: number;
  drops_per_ml?: number | null | undefined;
  mg_per_kg_per_day?: number | null | undefined;
  mg_per_kg_per_dose?: number | null | undefined;
  doses_per_day: number;
  max_single_dose_mg?: number | null | undefined;
  max_daily_dose_mg?: number | null | undefined;
  unit: "mL" | "gotas" | "mg";
  route: string;
  schedule_label: string;
  notes?: string | undefined;
}

export interface Protocol {
  id: string;
  code?: string | undefined;
  slug: string;
  area: AreaId;
  subarea: string;
  setting: SettingId;
  settings?: SettingId[] | undefined;
  title: string;
  cid10: string;
  recipe_type?: string | undefined;
  summary: string;
  exams: string;
  prescriptions: PrescriptionItem[];
  patient_guidance: string;
  red_flags: string;
  sus_alternative: string;
  is_pediatric: boolean;
  dose_formulas: DoseFormula[];
  source_file: string;
  source_page?: number | null | undefined;
  created_at?: string | undefined;
}

export interface QuickGuideSection {
  id: string;
  title: string;
  pages: string;
  content: string;
}

export interface MedicalAbbreviation {
  abbr: string;
  meaning: string;
}

export interface ClinicalTemplate {
  id: string;
  slug?: string | null | undefined;
  area: string;
  category: TemplateCategory;
  title: string;
  body: string;
  force_uppercase: boolean;
  is_custom: boolean;
  created_at?: string | undefined;
}

export interface AreaMeta {
  id: AreaId;
  label: string;
  shortLabel: string;
  subtitle: string;
  badgeClass: string;
  accentClass: string;
  iconBgClass: string;
  gradientClass: string;
}

export const AREAS: AreaMeta[] = [
  {
    id: "clinica",
    label: "Clínica Médica",
    shortLabel: "Clínica",
    subtitle: "200 receitas completas em 10 capítulos (APS e plantão)",
    badgeClass:
      "bg-sky-500/12 text-sky-700 border-sky-500/25 dark:bg-sky-400/15 dark:text-sky-300 dark:border-sky-400/25",
    accentClass: "border-l-sky-500",
    iconBgClass: "bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-sky-500/25",
    gradientClass: "from-sky-500/10 via-transparent to-transparent",
  },
  {
    id: "go",
    label: "Gineco & Obstetrícia",
    shortLabel: "G.O.",
    subtitle: "120 receitas — ISTs, pré-natal, puerpério e climatério",
    badgeClass:
      "bg-rose-500/12 text-rose-700 border-rose-500/25 dark:bg-rose-400/15 dark:text-rose-300 dark:border-rose-400/25",
    accentClass: "border-l-rose-500",
    iconBgClass: "bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-rose-500/25",
    gradientClass: "from-rose-500/10 via-transparent to-transparent",
  },
  {
    id: "dermato",
    label: "Dermatologia",
    shortLabel: "Dermato",
    subtitle: "120 receitas — tópicos, micoses, acne, psoríase e feridas",
    badgeClass:
      "bg-violet-500/12 text-violet-700 border-violet-500/25 dark:bg-violet-400/15 dark:text-violet-300 dark:border-violet-400/25",
    accentClass: "border-l-violet-500",
    iconBgClass: "bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-violet-500/25",
    gradientClass: "from-violet-500/10 via-transparent to-transparent",
  },
  {
    id: "upa",
    label: "UPA / Pronto Socorro",
    shortLabel: "UPA / PS",
    subtitle: "Ficha Verde + Guia da UPA 2026 completos (165 condutas)",
    badgeClass:
      "bg-orange-500/12 text-orange-700 border-orange-500/25 dark:bg-orange-400/15 dark:text-orange-300 dark:border-orange-400/25",
    accentClass: "border-l-orange-500",
    iconBgClass: "bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-orange-500/25",
    gradientClass: "from-orange-500/10 via-transparent to-transparent",
  },
  {
    id: "sala_vermelha",
    label: "Sala Vermelha",
    shortLabel: "Emergência",
    subtitle: "Ficha Amarela/Vermelha — sepse, IOT, PCR, DVA e intoxicações",
    badgeClass:
      "bg-red-500/12 text-red-700 border-red-500/25 dark:bg-red-400/15 dark:text-red-300 dark:border-red-400/25",
    accentClass: "border-l-red-600",
    iconBgClass: "bg-gradient-to-br from-red-500 to-rose-700 text-white shadow-red-500/25",
    gradientClass: "from-red-500/10 via-transparent to-transparent",
  },
  {
    id: "pediatria",
    label: "Pediatria",
    shortLabel: "Pediatria",
    subtitle: "PS Pediatria Ficha Verde à Vermelha + doses por peso (kg)",
    badgeClass:
      "bg-amber-500/12 text-amber-800 border-amber-500/25 dark:bg-amber-400/15 dark:text-amber-300 dark:border-amber-400/25",
    accentClass: "border-l-amber-500",
    iconBgClass: "bg-gradient-to-br from-amber-500 to-yellow-600 text-white shadow-amber-500/25",
    gradientClass: "from-amber-500/10 via-transparent to-transparent",
  },
  {
    id: "ubs",
    label: "UBS / MFC",
    shortLabel: "UBS",
    subtitle: "UBS de Bolso 2026 completo — família, criança, adulto e saúde mental",
    badgeClass:
      "bg-emerald-500/12 text-emerald-700 border-emerald-500/25 dark:bg-emerald-400/15 dark:text-emerald-300 dark:border-emerald-400/25",
    accentClass: "border-l-emerald-600",
    iconBgClass: "bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-emerald-500/25",
    gradientClass: "from-emerald-500/10 via-transparent to-transparent",
  },
];

export const AREA_MAP: Record<AreaId, AreaMeta> = Object.fromEntries(
  AREAS.map((a) => [a.id, a]),
) as Record<AreaId, AreaMeta>;

export const SETTINGS: { id: SettingId; label: string }[] = [
  { id: "ambulatorio", label: "Ambulatório" },
  { id: "ps", label: "PS / UPA" },
  { id: "enfermaria", label: "Enfermaria" },
  { id: "sala_vermelha", label: "Sala Vermelha" },
];

export const SETTING_LABELS: Record<SettingId, string> = {
  ambulatorio: "Ambulatório",
  ps: "PS / UPA",
  enfermaria: "Enfermaria",
  sala_vermelha: "Sala Vermelha",
};

export const TEMPLATE_CATEGORIES: { id: TemplateCategory; label: string }[] = [
  { id: "soap", label: "SOAP" },
  { id: "exame_fisico", label: "Exame Físico" },
  { id: "admissao", label: "Admissão" },
  { id: "evolucao", label: "Evolução" },
  { id: "passagem_caso", label: "Passagem de Caso" },
  { id: "prescricao", label: "Prescrição" },
];

export const TEMPLATE_CATEGORY_LABELS: Record<TemplateCategory, string> = {
  soap: "SOAP",
  exame_fisico: "Exame Físico",
  admissao: "Admissão",
  evolucao: "Evolução",
  passagem_caso: "Passagem de Caso",
  prescricao: "Prescrição",
};

export const TEMPLATE_AREAS: { id: string; label: string }[] = [
  { id: "geral", label: "Geral" },
  ...AREAS.map((a) => ({ id: a.id, label: a.label })),
];
