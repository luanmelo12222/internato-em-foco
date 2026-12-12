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
}

export const AREAS: AreaMeta[] = [
  {
    id: "ubs",
    label: "UBS / MFC",
    shortLabel: "UBS",
    subtitle: "Atenção primária, crônicos e demanda espontânea",
    badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-200",
    accentClass: "border-l-emerald-600",
  },
  {
    id: "clinica",
    label: "Clínica Médica",
    shortLabel: "Clínica",
    subtitle: "Ambulatório, enfermaria e 200 receitas",
    badgeClass: "bg-sky-100 text-sky-900 border-sky-200",
    accentClass: "border-l-sky-600",
  },
  {
    id: "pediatria",
    label: "Pediatria",
    shortLabel: "Pediatria",
    subtitle: "Doses por peso (kg) em mL e gotas",
    badgeClass: "bg-amber-100 text-amber-900 border-amber-200",
    accentClass: "border-l-amber-500",
  },
  {
    id: "go",
    label: "Gineco & Obstetrícia",
    shortLabel: "G.O.",
    subtitle: "Pré-natal, queixas ginecológicas e puerpério",
    badgeClass: "bg-rose-100 text-rose-900 border-rose-200",
    accentClass: "border-l-rose-500",
  },
  {
    id: "dermato",
    label: "Dermatologia",
    shortLabel: "Dermato",
    subtitle: "Formulações tópicas, infecções e alergias",
    badgeClass: "bg-violet-100 text-violet-900 border-violet-200",
    accentClass: "border-l-violet-500",
  },
  {
    id: "upa",
    label: "UPA / PS",
    shortLabel: "UPA / PS",
    subtitle: "Ficha verde e amarela — conduta rápida",
    badgeClass: "bg-orange-100 text-orange-900 border-orange-200",
    accentClass: "border-l-orange-500",
  },
  {
    id: "sala_vermelha",
    label: "Sala Vermelha",
    shortLabel: "Emergência",
    subtitle: "Emergências, estabilização e drogas vasoativas",
    badgeClass: "bg-red-100 text-red-900 border-red-200",
    accentClass: "border-l-red-600",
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
