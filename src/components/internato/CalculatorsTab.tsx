import { useMemo, useState } from "react";
import {
  Activity,
  Baby,
  CalendarHeart,
  Check,
  Copy,
  Droplets,
  Flame,
  FlaskConical,
  HeartPulse,
  Scale,
  Siren,
  WifiOff,
  Wind,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DVA_SPECS,
  SINAIS_VITAIS_PEDIATRICOS,
  anionGap,
  calcioCorrigido,
  calcularDosesPediatricas,
  cha2ds2va,
  ckdEpi2021,
  classificaCha2ds2va,
  classificaCurb65,
  classificaImc,
  cockcroftGault,
  curb65,
  dvaDoseParaMlHora,
  dvaMlHoraParaDose,
  glasgow,
  hollidaySegar,
  idadeGestacionalDpp,
  imc,
  parkland,
  pesoPreditoVm,
  pressaoArterialMedia,
  sodioCorrigido,
  type DvaDrugId,
} from "@/lib/calculos";
import { cn } from "@/lib/utils";

type CalcSection =
  | "pediatria"
  | "dva"
  | "emergencia_go"
  | "sinais_vitais"
  | "escores"
  | "hidratacao"
  | "gerais";

const parseNum = (s: string) => parseFloat(s.replace(",", "."));

function CalcCard({
  title,
  subtitle,
  icon,
  children,
}: {
  title: string;
  subtitle?: string | undefined;
  icon?: React.ReactNode | undefined;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border bg-card p-5 shadow-2xs">
      <div className="mb-3.5 flex items-start gap-2.5">
        {icon && (
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
            {icon}
          </div>
        )}
        <div>
          <h3 className="font-serif text-lg leading-snug font-semibold text-foreground">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>
          )}
        </div>
      </div>
      {children}
    </section>
  );
}

function ResultBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-3 rounded-lg bg-accent px-3.5 py-2.5 text-sm text-accent-foreground">
      {children}
    </div>
  );
}

function CheckRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 py-1 text-sm">
      <Checkbox
        checked={checked}
        onCheckedChange={(v) => onChange(v === true)}
      />
      <span>{label}</span>
    </label>
  );
}

export function CalculatorsTab() {
  const [section, setSection] = useState<CalcSection>("pediatria");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // 1. Doses Pediátricas
  const [pedWeight, setPedWeight] = useState("15");
  const validPedWeight = parseNum(pedWeight);
  const pedDoses = useMemo(
    () =>
      Number.isFinite(validPedWeight) && validPedWeight > 0
        ? calcularDosesPediatricas(validPedWeight)
        : [],
    [validPedWeight],
  );

  // 2. Sinais Vitais Pediátricos
  const [selectedAgeId, setSelectedAgeId] = useState<string>("lactente");

  // 3. CURB-65
  const [curb, setCurb] = useState({
    confusao: false,
    ureia: false,
    fr: false,
    pa: false,
    idade: false,
  });
  const curbScore = curb65(curb);

  // 4. CHA2DS2-VA (2024)
  const [cha, setCha] = useState({
    icc: false,
    has: false,
    idade75: false,
    dm: false,
    avc: false,
    vascular: false,
    idade65: false,
  });
  const chaScore = cha2ds2va(cha);

  // 5. Parkland
  const [parkPeso, setParkPeso] = useState("");
  const [parkScq, setParkScq] = useState("");
  const parkResult = parkland(parseNum(parkPeso), parseNum(parkScq));

  // 6. Holliday-Segar
  const [hsPeso, setHsPeso] = useState("");
  const hsResult = hollidaySegar(parseNum(hsPeso));

  // 7. Glasgow / Cockcroft-Gault / IMC
  const [gO, setGO] = useState(4);
  const [gV, setGV] = useState(5);
  const [gM, setGM] = useState(6);
  const gTotal = glasgow(gO, gV, gM);

  const [cgIdade, setCgIdade] = useState("");
  const [cgPeso, setCgPeso] = useState("");
  const [cgCreat, setCgCreat] = useState("");
  const [cgFem, setCgFem] = useState(false);
  const cgVal = cockcroftGault(
    parseNum(cgIdade),
    parseNum(cgPeso),
    parseNum(cgCreat),
    cgFem,
  );

  const [imcPeso, setImcPeso] = useState("");
  const [imcAlt, setImcAlt] = useState("");
  const parsedAlt = parseNum(imcAlt);
  const imcVal = imc(
    parseNum(imcPeso),
    parsedAlt > 3 ? parsedAlt / 100 : parsedAlt,
  );

  const copyDose = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      toast.success("Dose copiada!");
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      toast.error("Falha ao copiar.");
    }
  };

  // 8. DVA BIC (Sala Vermelha)
  const [dvaDrugId, setDvaDrugId] = useState<DvaDrugId>("noradrenalina");
  const [dvaMode, setDvaMode] = useState<"dose_to_ml" | "ml_to_dose">("dose_to_ml");
  const [dvaWeight, setDvaWeight] = useState("70");
  const [dvaDoseInput, setDvaDoseInput] = useState("0.1");
  const [dvaMlInput, setDvaMlInput] = useState("10");

  // 9. Emergência / Lab / VM / G.O.
  const [naMedido, setNaMedido] = useState("130");
  const [naGlicemia, setNaGlicemia] = useState("480");
  const [agNa, setAgNa] = useState("138");
  const [agCl, setAgCl] = useState("100");
  const [agHco3, setAgHco3] = useState("16");
  const [agAlb, setAgAlb] = useState("3.5");
  const [caTotal, setCaTotal] = useState("7.8");
  const [caAlb, setCaAlb] = useState("2.5");
  const [pamPas, setPamPas] = useState("110");
  const [pamPad, setPamPad] = useState("70");
  const [vmAlt, setVmAlt] = useState("170");
  const [vmFem, setVmFem] = useState(false);
  const [dumDate, setDumDate] = useState("");

  const activeDva =
    DVA_SPECS.find((d) => d.id === dvaDrugId) ?? DVA_SPECS[0]!;
  const dvaResult = useMemo(() => {
    const w = parseNum(dvaWeight);
    if (dvaMode === "dose_to_ml") {
      const dose = parseNum(dvaDoseInput);
      const mlH = dvaDoseParaMlHora(activeDva, dose, w);
      return { valid: mlH > 0, dose, mlH };
    }
    const mlH = parseNum(dvaMlInput);
    const dose = dvaMlHoraParaDose(activeDva, mlH, w);
    return { valid: dose > 0, dose, mlH };
  }, [activeDva, dvaMode, dvaWeight, dvaDoseInput, dvaMlInput]);

  const naRes = useMemo(() => {
    const n = parseNum(naMedido);
    const g = parseNum(naGlicemia);
    return Number.isFinite(n) && Number.isFinite(g) && n > 0 && g > 0
      ? sodioCorrigido(n, g)
      : null;
  }, [naMedido, naGlicemia]);

  const agRes = useMemo(() => {
    const n = parseNum(agNa);
    const c = parseNum(agCl);
    const h = parseNum(agHco3);
    const a = parseNum(agAlb);
    return Number.isFinite(n) && Number.isFinite(c) && Number.isFinite(h)
      ? anionGap(n, c, h, Number.isFinite(a) ? a : null)
      : null;
  }, [agNa, agCl, agHco3, agAlb]);

  const caCorVal = useMemo(() => {
    const ca = parseNum(caTotal);
    const alb = parseNum(caAlb);
    return Number.isFinite(ca) && Number.isFinite(alb) && ca > 0
      ? calcioCorrigido(ca, alb)
      : null;
  }, [caTotal, caAlb]);

  const pamVal = useMemo(() => {
    const s = parseNum(pamPas);
    const d = parseNum(pamPad);
    return Number.isFinite(s) && Number.isFinite(d) && s > 0 && d > 0
      ? pressaoArterialMedia(s, d)
      : null;
  }, [pamPas, pamPad]);

  const vmRes = useMemo(() => {
    const h = parseNum(vmAlt);
    return Number.isFinite(h) && h > 100 ? pesoPreditoVm(h, vmFem) : null;
  }, [vmAlt, vmFem]);

  const gestRes = useMemo(
    () => (dumDate ? idadeGestacionalDpp(dumDate) : null),
    [dumDate],
  );

  const ckdRes = useMemo(() => {
    const c = parseNum(cgCreat);
    const i = parseNum(cgIdade);
    return Number.isFinite(c) && Number.isFinite(i) && c > 0 && i > 0
      ? ckdEpi2021(c, i, cgFem)
      : null;
  }, [cgCreat, cgIdade, cgFem]);

  const PILLS: { id: CalcSection; label: string }[] = [
    { id: "pediatria", label: "Doses Pediatria" },
    { id: "dva", label: "DVA (BIC)" },
    { id: "emergencia_go", label: "Lab / VM / G.O." },
    { id: "sinais_vitais", label: "SSVV Pediátricos" },
    { id: "escores", label: "CURB-65 & CHA₂DS₂-VA" },
    { id: "hidratacao", label: "Parkland & Holliday" },
    { id: "gerais", label: "Glasgow / Renal / IMC" },
  ];

  return (
    <div className="mx-auto w-full max-w-5xl overflow-x-clip pb-[calc(6.5rem+env(safe-area-inset-bottom))] md:pb-12">
      <div className="sticky top-0 z-20 border-b bg-background/88 px-3.5 pt-[calc(0.9rem+env(safe-area-inset-top))] pb-3.5 backdrop-blur-2xl sm:px-6 md:pt-5 md:pb-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-foreground">
              Calculadoras Clínicas
            </h1>
            <p className="text-xs text-muted-foreground">
              Cálculo instantâneo para plantão, pediatria e ambulatório
            </p>
          </div>
          <Badge variant="secondary" className="gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold">
            <WifiOff className="h-3 w-3 text-primary" /> 100% Offline
          </Badge>
        </div>

        <div className="no-scrollbar mt-3.5 flex max-w-full touch-pan-x gap-1.5 overflow-x-auto pb-0.5">
          {PILLS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSection(p.id)}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all",
                section === p.id
                  ? "border-primary bg-primary text-primary-foreground shadow-2xs"
                  : "bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-5 px-3.5 pt-4 sm:px-6 sm:pt-5">
        {/* 1. DOSES PEDIÁTRICAS POR PESO */}
        {section === "pediatria" && (
          <CalcCard
            title="Doses Pediátricas por Peso"
            subtitle="Dipirona, Paracetamol, Ibuprofeno, Amoxicilina, Cefalexina e SRO (Planos A, B e C)"
            icon={<Baby className="h-5 w-5" />}
          >
            <div className="flex flex-col gap-3 rounded-xl border bg-amber-50/70 p-3.5 sm:flex-row sm:items-end dark:bg-amber-950/30">
              <div className="min-w-0 flex-1 space-y-1">
                <Label htmlFor="ped-weight" className="text-xs font-semibold">
                  Peso da criança (kg)
                </Label>
                <Input
                  id="ped-weight"
                  inputMode="decimal"
                  value={pedWeight}
                  onChange={(e) => setPedWeight(e.target.value)}
                  placeholder="Ex: 12,5"
                  className="bg-background font-semibold"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[8, 12, 18, 25].map((w) => (
                  <Button
                    key={w}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setPedWeight(String(w))}
                    className="h-9 px-2.5 text-xs"
                  >
                    {w}kg
                  </Button>
                ))}
              </div>
            </div>

            {pedDoses.length === 0 ? (
              <p className="mt-3 text-xs text-muted-foreground">
                Informe um peso válido em kg para calcular todas as apresentações.
              </p>
            ) : (
              <div className="mt-4 space-y-2.5">
                {pedDoses.map((d) => (
                  <div
                    key={d.id}
                    className="rounded-xl border bg-background/60 p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-semibold text-foreground">
                            {d.drug}
                          </span>
                          {d.clampedByMax && (
                            <Badge variant="destructive" className="text-[10px]">
                              Teto máx.
                            </Badge>
                          )}
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                          {d.presentation}
                        </p>
                        <p className="mt-1 text-sm font-bold text-primary">
                          {d.doseSummary}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Copiar ${d.drug}`}
                        onClick={() =>
                          void copyDose(
                            d.id,
                            `${d.drug} (${d.presentation}): ${d.doseSummary}`,
                          )
                        }
                      >
                        {copiedId === d.id ? (
                          <Check className="h-4 w-4 text-primary" />
                        ) : (
                          <Copy className="h-4 w-4 text-muted-foreground" />
                        )}
                      </Button>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {d.detail}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CalcCard>
        )}

        {/* 1B. CALCULADORA DE DROGAS VASOATIVAS EM BIC (SALA VERMELHA) */}
        {section === "dva" && (
          <CalcCard
            title="Drogas Vasoativas em BIC (mL/h ⇄ Dose)"
            subtitle="Diluições padronizadas da Sala Vermelha — conversão instantânea em dois sentidos"
            icon={<Siren className="h-5 w-5 text-red-600 dark:text-red-400" />}
          >
            <div className="flex flex-wrap gap-1.5">
              {DVA_SPECS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setDvaDrugId(d.id);
                    setDvaDoseInput(String(d.defaultDose));
                  }}
                  className={cn(
                    "rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all",
                    dvaDrugId === d.id
                      ? "border-red-600 bg-red-600 text-white shadow-xs"
                      : "bg-background text-muted-foreground hover:text-foreground",
                  )}
                >
                  {d.name}
                </button>
              ))}
            </div>

            <div className="mt-3 rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-xs">
              <p className="font-semibold text-foreground">
                Diluição padrão: {activeDva.dilution}
              </p>
              <p className="mt-0.5 text-muted-foreground">
                {activeDva.titrationNote}
              </p>
            </div>

            <div className="mt-3 flex gap-1.5">
              <button
                type="button"
                onClick={() => setDvaMode("dose_to_ml")}
                className={cn(
                  "flex-1 rounded-xl border py-2 text-xs font-semibold transition-colors",
                  dvaMode === "dose_to_ml"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-background text-muted-foreground",
                )}
              >
                Dose ({activeDva.unit}) → mL/h
              </button>
              <button
                type="button"
                onClick={() => setDvaMode("ml_to_dose")}
                className={cn(
                  "flex-1 rounded-xl border py-2 text-xs font-semibold transition-colors",
                  dvaMode === "ml_to_dose"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-background text-muted-foreground",
                )}
              >
                BIC (mL/h) → Dose
              </button>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3">
              {activeDva.unit === "mcg/kg/min" && (
                <div className="space-y-1">
                  <Label htmlFor="dva-weight">Peso (kg)</Label>
                  <Input
                    id="dva-weight"
                    inputMode="decimal"
                    value={dvaWeight}
                    onChange={(e) => setDvaWeight(e.target.value)}
                  />
                </div>
              )}
              {dvaMode === "dose_to_ml" ? (
                <div className="space-y-1">
                  <Label htmlFor="dva-dose">Dose ({activeDva.unit})</Label>
                  <Input
                    id="dva-dose"
                    inputMode="decimal"
                    value={dvaDoseInput}
                    onChange={(e) => setDvaDoseInput(e.target.value)}
                  />
                </div>
              ) : (
                <div className="space-y-1">
                  <Label htmlFor="dva-ml">Vazão na BIC (mL/h)</Label>
                  <Input
                    id="dva-ml"
                    inputMode="decimal"
                    value={dvaMlInput}
                    onChange={(e) => setDvaMlInput(e.target.value)}
                  />
                </div>
              )}
            </div>

            {dvaResult.valid && (
              <ResultBox>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-base font-bold text-primary">
                      {dvaMode === "dose_to_ml"
                        ? `${dvaResult.mlH.toFixed(1)} mL/h na BIC`
                        : `${dvaResult.dose.toFixed(activeDva.unit === "mcg/min" ? 1 : 2)} ${activeDva.unit}`}
                    </p>
                    <p className="mt-0.5 text-xs opacity-90">
                      {activeDva.name}: {dvaResult.dose.toFixed(activeDva.unit === "mcg/min" ? 1 : 2)}{" "}
                      {activeDva.unit} = {dvaResult.mlH.toFixed(1)} mL/h
                      {activeDva.unit === "mcg/kg/min" ? ` (${dvaWeight} kg)` : ""}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 gap-1.5 rounded-xl bg-background text-xs"
                    onClick={() =>
                      void copyDose(
                        `dva-${activeDva.id}`,
                        `${activeDva.name} — ${activeDva.dilution} | Iniciar em BIC a ${dvaResult.mlH.toFixed(1)} mL/h (${dvaResult.dose.toFixed(2)} ${activeDva.unit}).`,
                      )
                    }
                  >
                    {copiedId === `dva-${activeDva.id}` ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    Copiar BIC
                  </Button>
                </div>
              </ResultBox>
            )}
          </CalcCard>
        )}

        {/* 1C. EMERGÊNCIA, GASOMETRIA, VM E OBSTETRÍCIA (100% OFFLINE) */}
        {section === "emergencia_go" && (
          <div className="grid gap-4 md:grid-cols-2">
            <CalcCard
              title="Sódio Corrigido pela Glicemia"
              subtitle="Essencial em CAD e EHH (Katz 1,6 e Hillier 2,4)"
              icon={<FlaskConical className="h-5 w-5" />}
            >
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Na⁺ medido (mEq/L)</Label>
                  <Input
                    inputMode="decimal"
                    value={naMedido}
                    onChange={(e) => setNaMedido(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label>Glicemia (mg/dL)</Label>
                  <Input
                    inputMode="decimal"
                    value={naGlicemia}
                    onChange={(e) => setNaGlicemia(e.target.value)}
                  />
                </div>
              </div>
              {naRes && (
                <ResultBox>
                  <p>
                    Katz (×1,6): <strong className="font-mono">{naRes.katz16.toFixed(1)} mEq/L</strong>
                  </p>
                  {naRes.usarFatorAlto && (
                    <p className="mt-1 text-xs">
                      Glicemia &gt; 400 (fator ×2,4):{" "}
                      <strong className="font-mono">{naRes.hillier24.toFixed(1)} mEq/L</strong>
                    </p>
                  )}
                </ResultBox>
              )}
            </CalcCard>

            <CalcCard
              title="Ânion Gap (com correção por Albumina)"
              subtitle="AG = Na − (Cl + HCO₃) · Normal: 8 a 12 mEq/L"
              icon={<FlaskConical className="h-5 w-5" />}
            >
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="space-y-1">
                  <Label>Na⁺</Label>
                  <Input inputMode="decimal" value={agNa} onChange={(e) => setAgNa(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label>Cl⁻</Label>
                  <Input inputMode="decimal" value={agCl} onChange={(e) => setAgCl(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label>HCO₃⁻</Label>
                  <Input inputMode="decimal" value={agHco3} onChange={(e) => setAgHco3(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label>Alb (g/dL)</Label>
                  <Input inputMode="decimal" value={agAlb} onChange={(e) => setAgAlb(e.target.value)} />
                </div>
              </div>
              {agRes && (
                <ResultBox>
                  <p>
                    AG: <strong className="font-mono">{agRes.ag.toFixed(1)}</strong>
                    {agRes.agCorrigido !== null && (
                      <>
                        {" "}· AG corrigido:{" "}
                        <strong className="font-mono">{agRes.agCorrigido.toFixed(1)} mEq/L</strong>
                      </>
                    )}
                  </p>
                  <p className="mt-1 text-xs">{agRes.status}</p>
                </ResultBox>
              )}
            </CalcCard>

            <CalcCard
              title="Ventilação Mecânica — Volume Corrente Protetor"
              subtitle="Peso predito (ARDSNet) por altura e sexo (6–8 mL/kg)"
              icon={<Wind className="h-5 w-5" />}
            >
              <div className="space-y-2">
                <div className="space-y-1">
                  <Label>Altura do paciente (cm)</Label>
                  <Input
                    inputMode="decimal"
                    value={vmAlt}
                    onChange={(e) => setVmAlt(e.target.value)}
                    placeholder="Ex: 170"
                  />
                </div>
                <CheckRow label="Sexo feminino" checked={vmFem} onChange={setVmFem} />
              </div>
              {vmRes && (
                <ResultBox>
                  <p>
                    Peso predito: <strong className="font-mono">{vmRes.pesoPreditoKg.toFixed(1)} kg</strong>
                  </p>
                  <p className="mt-1 font-mono text-xs">
                    6 mL/kg (SDRA): <strong>{vmRes.vt6Ml} mL</strong> · 7 mL/kg:{" "}
                    <strong>{vmRes.vt7Ml} mL</strong> · 8 mL/kg: <strong>{vmRes.vt8Ml} mL</strong>
                  </p>
                </ResultBox>
              )}
            </CalcCard>

            <CalcCard
              title="Idade Gestacional (IG) & DPP pela DUM"
              subtitle="Regra de Naegele (DUM + 280 dias) — Pré-natal / G.O."
              icon={<CalendarHeart className="h-5 w-5" />}
            >
              <div className="space-y-1">
                <Label htmlFor="dum-date">Data da Última Menstruação (DUM)</Label>
                <Input
                  id="dum-date"
                  type="date"
                  value={dumDate}
                  onChange={(e) => setDumDate(e.target.value)}
                />
              </div>
              {gestRes ? (
                <ResultBox>
                  <p className="font-mono text-base font-bold text-primary">
                    IG: {gestRes.semanas}s {gestRes.dias}d ({gestRes.trimestre})
                  </p>
                  <p className="mt-0.5 text-xs">
                    Data Provável do Parto (DPP): <strong className="font-mono">{gestRes.dppStr}</strong>
                  </p>
                </ResultBox>
              ) : (
                <p className="mt-2.5 text-xs text-muted-foreground">
                  Selecione a DUM para calcular IG atual em semanas/dias e DPP.
                </p>
              )}
            </CalcCard>

            <CalcCard
              title="Cálcio Corrigido & PAM"
              subtitle="Correção pela albumina + Pressão Arterial Média"
              icon={<Activity className="h-5 w-5" />}
            >
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Ca total (mg/dL)</Label>
                  <Input inputMode="decimal" value={caTotal} onChange={(e) => setCaTotal(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label>Albumina (g/dL)</Label>
                  <Input inputMode="decimal" value={caAlb} onChange={(e) => setCaAlb(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label>PAS (mmHg)</Label>
                  <Input inputMode="decimal" value={pamPas} onChange={(e) => setPamPas(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label>PAD (mmHg)</Label>
                  <Input inputMode="decimal" value={pamPad} onChange={(e) => setPamPad(e.target.value)} />
                </div>
              </div>
              <ResultBox>
                {caCorVal !== null && (
                  <p>
                    Ca²⁺ corrigido: <strong className="font-mono">{caCorVal.toFixed(2)} mg/dL</strong> (ref. 8,5–10,5)
                  </p>
                )}
                {pamVal !== null && (
                  <p className="mt-1">
                    PAM: <strong className="font-mono">{pamVal.toFixed(0)} mmHg</strong>{" "}
                    {pamVal < 65 ? "— ⚠️ Alvo de perfusão habitual ≥ 65 mmHg" : "— Adequada (≥ 65 mmHg)"}
                  </p>
                )}
              </ResultBox>
            </CalcCard>
          </div>
        )}

        {/* 2. SINAIS VITAIS PEDIÁTRICOS INTERATIVO */}
        {section === "sinais_vitais" && (
          <CalcCard
            title="Sinais Vitais Pediátricos por Idade"
            subtitle="Selecione a faixa etária para destacar FC, FR e limite de hipotensão (PALS)"
            icon={<HeartPulse className="h-5 w-5" />}
          >
            <div className="flex flex-wrap gap-1.5">
              {SINAIS_VITAIS_PEDIATRICOS.map((row) => (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => setSelectedAgeId(row.id)}
                  className={cn(
                    "rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                    selectedAgeId === row.id
                      ? "border-primary bg-primary text-primary-foreground"
                      : "bg-background text-foreground hover:bg-muted",
                  )}
                >
                  {row.ageLabel}
                </button>
              ))}
            </div>

            {(() => {
              const active =
                SINAIS_VITAIS_PEDIATRICOS.find((r) => r.id === selectedAgeId) ??
                SINAIS_VITAIS_PEDIATRICOS[0];
              if (!active) return null;
              return (
                <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <div className="rounded-lg border bg-accent/50 p-3">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      FC (acordado)
                    </p>
                    <p className="mt-0.5 text-base font-bold text-foreground">
                      {active.fcAwake}
                    </p>
                  </div>
                  <div className="rounded-lg border bg-accent/50 p-3">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      FR normal
                    </p>
                    <p className="mt-0.5 text-base font-bold text-foreground">
                      {active.frNormal}
                    </p>
                  </div>
                  <div className="rounded-lg border bg-accent/50 p-3">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      PAS habitual
                    </p>
                    <p className="mt-0.5 text-base font-bold text-foreground">
                      {active.pasNormal}
                    </p>
                  </div>
                  <div className="rounded-lg border border-red-200 bg-red-50/70 p-3 dark:border-red-900 dark:bg-red-950/30">
                    <p className="text-[11px] font-medium text-red-800 dark:text-red-300">
                      Hipotensão (PAS)
                    </p>
                    <p className="mt-0.5 text-base font-bold text-red-700 dark:text-red-200">
                      {active.hypotensionPas}
                    </p>
                  </div>
                </div>
              );
            })()}

            <div className="mt-4 overflow-x-auto rounded-lg border">
              <table className="w-full text-left text-xs">
                <thead className="bg-muted/70 text-[11px] uppercase">
                  <tr>
                    <th className="px-2.5 py-2">Idade</th>
                    <th className="px-2.5 py-2">FC</th>
                    <th className="px-2.5 py-2">FR</th>
                    <th className="px-2.5 py-2">PAS Hipotensão</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {SINAIS_VITAIS_PEDIATRICOS.map((row) => (
                    <tr
                      key={row.id}
                      onClick={() => setSelectedAgeId(row.id)}
                      className={cn(
                        "cursor-pointer transition-colors hover:bg-muted/40",
                        selectedAgeId === row.id && "bg-accent/60 font-semibold",
                      )}
                    >
                      <td className="px-2.5 py-2">{row.ageLabel}</td>
                      <td className="px-2.5 py-2">{row.fcAwake}</td>
                      <td className="px-2.5 py-2">{row.frNormal}</td>
                      <td className="px-2.5 py-2 text-red-700 dark:text-red-300">
                        {row.hypotensionPas}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CalcCard>
        )}

        {/* 3. CURB-65 E CHA2DS2-VA */}
        {section === "escores" && (
          <div className="grid gap-4 md:grid-cols-2">
            <CalcCard
              title="CURB-65 (Pneumonia)"
              subtitle="Estratificação de gravidade na PAC"
              icon={<Activity className="h-5 w-5" />}
            >
              <CheckRow
                label="Confusão mental de início recente"
                checked={curb.confusao}
                onChange={(v) => setCurb({ ...curb, confusao: v })}
              />
              <CheckRow
                label="Ureia > 43 mg/dL (BUN > 19)"
                checked={curb.ureia}
                onChange={(v) => setCurb({ ...curb, ureia: v })}
              />
              <CheckRow
                label="FR ≥ 30 irpm"
                checked={curb.fr}
                onChange={(v) => setCurb({ ...curb, fr: v })}
              />
              <CheckRow
                label="PAS < 90 ou PAD ≤ 60 mmHg"
                checked={curb.pa}
                onChange={(v) => setCurb({ ...curb, pa: v })}
              />
              <CheckRow
                label="Idade ≥ 65 anos"
                checked={curb.idade}
                onChange={(v) => setCurb({ ...curb, idade: v })}
              />
              <ResultBox>
                <p className="font-bold">{curbScore} / 5 ponto(s)</p>
                <p className="mt-0.5 text-xs">{classificaCurb65(curbScore)}</p>
              </ResultBox>
            </CalcCard>

            <CalcCard
              title="CHA₂DS₂-VA (FA — ESC 2024)"
              subtitle="Risco tromboembólico na fibrilação atrial (sem critério de sexo)"
              icon={<HeartPulse className="h-5 w-5" />}
            >
              <CheckRow
                label="Insuficiência cardíaca / disfunção VE (+1)"
                checked={cha.icc}
                onChange={(v) => setCha({ ...cha, icc: v })}
              />
              <CheckRow
                label="Hipertensão arterial (+1)"
                checked={cha.has}
                onChange={(v) => setCha({ ...cha, has: v })}
              />
              <CheckRow
                label="Idade ≥ 75 anos (+2)"
                checked={cha.idade75}
                onChange={(v) =>
                  setCha({ ...cha, idade75: v, idade65: v ? false : cha.idade65 })
                }
              />
              <CheckRow
                label="Diabetes mellitus (+1)"
                checked={cha.dm}
                onChange={(v) => setCha({ ...cha, dm: v })}
              />
              <CheckRow
                label="AVC / AIT / Tromboembolismo prévio (+2)"
                checked={cha.avc}
                onChange={(v) => setCha({ ...cha, avc: v })}
              />
              <CheckRow
                label="Doença vascular (IAM, DAP, placa aórtica) (+1)"
                checked={cha.vascular}
                onChange={(v) => setCha({ ...cha, vascular: v })}
              />
              <CheckRow
                label="Idade 65–74 anos (+1)"
                checked={cha.idade65}
                onChange={(v) =>
                  setCha({ ...cha, idade65: v, idade75: v ? false : cha.idade75 })
                }
              />
              <ResultBox>
                <p className="font-bold">{chaScore} ponto(s)</p>
                <p className="mt-0.5 text-xs">{classificaCha2ds2va(chaScore)}</p>
              </ResultBox>
            </CalcCard>
          </div>
        )}

        {/* 4. PARKLAND & HOLLIDAY-SEGAR */}
        {section === "hidratacao" && (
          <div className="grid gap-4 md:grid-cols-2">
            <CalcCard
              title="Fórmula de Parkland (Queimados)"
              subtitle="4 mL × Peso (kg) × %SCQ (Ringer Lactato em 24h)"
              icon={<Flame className="h-5 w-5" />}
            >
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="park-peso">Peso (kg)</Label>
                  <Input
                    id="park-peso"
                    inputMode="decimal"
                    placeholder="Ex: 70"
                    value={parkPeso}
                    onChange={(e) => setParkPeso(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="park-scq">% SCQ queimada</Label>
                  <Input
                    id="park-scq"
                    inputMode="decimal"
                    placeholder="Ex: 25"
                    value={parkScq}
                    onChange={(e) => setParkScq(e.target.value)}
                  />
                </div>
              </div>
              {parkResult.total24hMl > 0 && (
                <ResultBox>
                  <p className="font-bold">
                    Total 24h: {Math.round(parkResult.total24hMl)} mL de RL
                  </p>
                  <p className="mt-1 text-xs">
                    • <strong>Primeiras 8h</strong> (a partir da queimadura):{" "}
                    {Math.round(parkResult.primeiras8hMl)} mL (
                    {Math.round(parkResult.taxaPrimeiras8hMlH)} mL/h)
                  </p>
                  <p className="text-xs">
                    • <strong>Próximas 16h:</strong>{" "}
                    {Math.round(parkResult.proximas16hMl)} mL (
                    {Math.round(parkResult.taxaProximas16hMlH)} mL/h)
                  </p>
                </ResultBox>
              )}
            </CalcCard>

            <CalcCard
              title="Holliday-Segar (Manutenção Pediátrica)"
              subtitle="100 mL/kg (até 10 kg) + 50 mL/kg (10–20) + 20 mL/kg (> 20)"
              icon={<Droplets className="h-5 w-5" />}
            >
              <div className="space-y-1">
                <Label htmlFor="hs-peso">Peso da criança (kg)</Label>
                <Input
                  id="hs-peso"
                  inputMode="decimal"
                  placeholder="Ex: 16"
                  value={hsPeso}
                  onChange={(e) => setHsPeso(e.target.value)}
                />
              </div>
              {hsResult.totalMlDia > 0 && (
                <ResultBox>
                  <p className="font-bold">
                    {Math.round(hsResult.totalMlDia)} mL / 24h
                  </p>
                  <p className="mt-0.5 text-xs">
                    Velocidade de infusão:{" "}
                    <strong>{hsResult.taxaMlH.toFixed(1)} mL/h</strong> (preferir solução isotônica SF 0,9% + SG 5% conforme protocolo local)
                  </p>
                </ResultBox>
              )}
            </CalcCard>
          </div>
        )}

        {/* 5. GLASGOW / COCKCROFT-GAULT / IMC */}
        {section === "gerais" && (
          <div className="grid gap-4 md:grid-cols-2">
            <CalcCard
              title="Escala de Coma de Glasgow"
              icon={<Activity className="h-5 w-5" />}
            >
              <div className="space-y-2.5">
                <div className="space-y-1">
                  <Label>Abertura ocular</Label>
                  <select
                    aria-label="Abertura ocular"
                    className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                    value={gO}
                    onChange={(e) => setGO(Number(e.target.value))}
                  >
                    <option value={4}>4 — Espontânea</option>
                    <option value={3}>3 — Ao som</option>
                    <option value={2}>2 — À pressão</option>
                    <option value={1}>1 — Ausente</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <Label>Resposta verbal</Label>
                  <select
                    aria-label="Resposta verbal"
                    className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                    value={gV}
                    onChange={(e) => setGV(Number(e.target.value))}
                  >
                    <option value={5}>5 — Orientada</option>
                    <option value={4}>4 — Confusa</option>
                    <option value={3}>3 — Palavras</option>
                    <option value={2}>2 — Sons</option>
                    <option value={1}>1 — Ausente</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <Label>Resposta motora</Label>
                  <select
                    aria-label="Resposta motora"
                    className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                    value={gM}
                    onChange={(e) => setGM(Number(e.target.value))}
                  >
                    <option value={6}>6 — Obedece comandos</option>
                    <option value={5}>5 — Localiza dor</option>
                    <option value={4}>4 — Flexão normal</option>
                    <option value={3}>3 — Flexão anormal</option>
                    <option value={2}>2 — Extensão</option>
                    <option value={1}>1 — Ausente</option>
                  </select>
                </div>
              </div>
              <ResultBox>
                <strong>{gTotal} / 15</strong> —{" "}
                {gTotal >= 13
                  ? "TCE leve"
                  : gTotal >= 9
                    ? "TCE moderado"
                    : "TCE grave (≤ 8: avaliar proteção de via aérea / IOT)"}
              </ResultBox>
            </CalcCard>

            <div className="space-y-4">
              <CalcCard
                title="Clearance de Creatinina (Cockcroft-Gault)"
                icon={<Scale className="h-5 w-5" />}
              >
                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <Label>Idade</Label>
                    <Input
                      inputMode="decimal"
                      value={cgIdade}
                      onChange={(e) => setCgIdade(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Peso (kg)</Label>
                    <Input
                      inputMode="decimal"
                      value={cgPeso}
                      onChange={(e) => setCgPeso(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Creatinina</Label>
                    <Input
                      inputMode="decimal"
                      value={cgCreat}
                      onChange={(e) => setCgCreat(e.target.value)}
                    />
                  </div>
                </div>
                <div className="mt-2">
                  <CheckRow
                    label="Sexo feminino (× 0,85)"
                    checked={cgFem}
                    onChange={setCgFem}
                  />
                </div>
                {Number.isFinite(cgVal) && cgVal > 0 && (
                  <ResultBox>
                    <p>
                      Cockcroft-Gault: <strong className="font-mono">{cgVal.toFixed(0)} mL/min</strong>
                    </p>
                    {ckdRes && ckdRes.tfg > 0 && (
                      <p className="mt-1 text-xs">
                        CKD-EPI 2021: <strong className="font-mono">{ckdRes.tfg.toFixed(0)} mL/min/1,73m²</strong> — {ckdRes.estagio}
                      </p>
                    )}
                  </ResultBox>
                )}
              </CalcCard>

              <CalcCard title="IMC" icon={<Scale className="h-5 w-5" />}>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>Peso (kg)</Label>
                    <Input
                      inputMode="decimal"
                      value={imcPeso}
                      onChange={(e) => setImcPeso(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Altura (m ou cm)</Label>
                    <Input
                      inputMode="decimal"
                      value={imcAlt}
                      onChange={(e) => setImcAlt(e.target.value)}
                    />
                  </div>
                </div>
                {Number.isFinite(imcVal) && imcVal > 0 && (
                  <ResultBox>
                    <strong>{imcVal.toFixed(1)} kg/m²</strong> —{" "}
                    {classificaImc(imcVal)}
                  </ResultBox>
                )}
              </CalcCard>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
