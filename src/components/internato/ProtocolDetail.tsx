import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Baby,
  Check,
  ClipboardCheck,
  Copy,
  FileCheck2,
  HeartPulse,
  Pill,
  Scale,
  Star,
  Stethoscope,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { calcularDoseFormula } from "@/lib/calculos";
import {
  AREA_MAP,
  SETTING_LABELS,
  type Protocol,
} from "@/types/clinical";
import { cn } from "@/lib/utils";

interface ProtocolDetailProps {
  protocol: Protocol;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onBack: () => void;
}

function renderMultiline(text: string) {
  if (!text.trim()) {
    return (
      <p className="text-sm text-muted-foreground">
        Nenhuma informação específica cadastrada para esta seção.
      </p>
    );
  }
  return (
    <div className="space-y-2 text-sm leading-relaxed text-foreground">
      {text
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line, i) => (
          <p key={i} className="whitespace-pre-line">
            {line}
          </p>
        ))}
    </div>
  );
}

export function ProtocolDetail({
  protocol,
  isFavorite,
  onToggleFavorite,
  onBack,
}: ProtocolDetailProps) {
  const [weightInput, setWeightInput] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const areaMeta = AREA_MAP[protocol.area];
  const isPediatric = protocol.is_pediatric || protocol.dose_formulas.length > 0;
  const parsedWeight = parseFloat(weightInput.replace(",", "."));
  const validWeight = Number.isFinite(parsedWeight) && parsedWeight > 0 ? parsedWeight : null;

  const calculatedFormulas = useMemo(() => {
    if (!validWeight || protocol.dose_formulas.length === 0) return [];
    return protocol.dose_formulas.map((formula) => ({
      formula,
      result: calcularDoseFormula(formula, validWeight),
    }));
  }, [protocol.dose_formulas, validWeight]);

  const buildRecipeText = () => {
    const lines: string[] = [];
    lines.push(`${protocol.title.toUpperCase()}`);
    if (validWeight) {
      lines.push(`Peso de referência: ${validWeight} kg`);
    }
    lines.push("");

    if (validWeight && calculatedFormulas.length > 0) {
      lines.push("PRESCRIÇÃO CALCULADA POR PESO:");
      calculatedFormulas.forEach(({ formula, result }, idx) => {
        lines.push(`${idx + 1}. ${formula.drug}`);
        lines.push(`   ${result.displayText}${result.clampedByMax ? " [DOSE MÁXIMA ATINGIDA]" : ""}`);
        if (formula.notes) lines.push(`   Obs: ${formula.notes}`);
      });
    } else if (protocol.prescriptions.length > 0) {
      protocol.prescriptions.forEach((item, idx) => {
        const qty = item.quantity ? ` — ${item.quantity}` : "";
        lines.push(`${idx + 1}. ${item.drug} (${item.route})${qty}`);
        lines.push(`   ${item.posology}`);
        if (item.notes) lines.push(`   Obs: ${item.notes}`);
      });
    }

    return lines.join("\n").trim();
  };

  const handleCopy = async (text: string, key: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast.success(label);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      toast.error("Não foi possível copiar automaticamente.");
    }
  };

  return (
    <div className="mx-auto max-w-3xl pb-24">
      {/* Cabeçalho fixo do protocolo */}
      <div className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur-md">
        <div className="flex items-start gap-2 px-4 py-3">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onBack}
            aria-label="Voltar"
            className="mt-0.5 shrink-0"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge
                variant="outline"
                className={cn("text-[11px] font-medium", areaMeta.badgeClass)}
              >
                {areaMeta.shortLabel}
              </Badge>
              <Badge variant="secondary" className="text-[11px]">
                {SETTING_LABELS[protocol.setting]}
              </Badge>
              {protocol.cid10 && (
                <Badge variant="outline" className="font-mono text-[11px]">
                  CID {protocol.cid10}
                </Badge>
              )}
              {isPediatric && (
                <Badge className="bg-amber-500 text-[11px] text-white hover:bg-amber-500">
                  <Baby className="mr-1 h-3 w-3" />
                  Pediatria
                </Badge>
              )}
            </div>
            <h1 className="mt-1.5 font-serif text-xl leading-snug text-foreground">
              {protocol.title}
            </h1>
            {protocol.subarea && (
              <p className="text-xs text-muted-foreground">{protocol.subarea}</p>
            )}
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onToggleFavorite(protocol.id)}
            aria-label={isFavorite ? "Remover dos favoritos" : "Favoritar protocolo"}
            className="shrink-0"
          >
            <Star
              className={cn(
                "h-5 w-5 transition-colors",
                isFavorite
                  ? "fill-amber-400 text-amber-500"
                  : "text-muted-foreground",
              )}
            />
          </Button>
        </div>

        {/* Barra fixa do Modo Pediátrico */}
        {isPediatric && (
          <div className="border-t bg-amber-50/90 px-4 py-2.5 dark:bg-amber-950/30">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 text-amber-900 dark:text-amber-200">
                <Scale className="h-4 w-4 shrink-0" />
                <span className="text-xs font-semibold">Modo Pediátrico — Peso (kg):</span>
              </div>
              <Input
                type="text"
                inputMode="decimal"
                placeholder="Ex: 14,5"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                aria-label="Peso da criança em kg"
                className="h-8 w-28 bg-background text-sm font-semibold"
              />
              {validWeight && (
                <span className="text-xs font-medium text-amber-800 dark:text-amber-300">
                  Doses recalculadas
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Resumo clínico rápido (leitura em 10s) */}
      <div className="px-4 pt-4">
        {protocol.recipe_type && (
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-md bg-muted px-2.5 py-1 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
            <FileCheck2 className="h-3.5 w-3.5" />
            {protocol.recipe_type}
          </div>
        )}
        {protocol.summary && (
          <div className="rounded-xl border bg-card p-3.5 text-sm leading-relaxed text-foreground shadow-xs">
            {protocol.summary}
          </div>
        )}

        {/* Abas internas do protocolo (5 abas exigidas) */}
        <Tabs defaultValue="prescricao" className="mt-4">
          <TabsList className="grid h-auto w-full grid-cols-5 gap-1 bg-muted/70 p-1">
            <TabsTrigger value="prescricao" className="px-1.5 py-2 text-[11px] sm:text-xs">
              Prescrição
            </TabsTrigger>
            <TabsTrigger value="exames" className="px-1.5 py-2 text-[11px] sm:text-xs">
              Exames
            </TabsTrigger>
            <TabsTrigger value="orientacoes" className="px-1.5 py-2 text-[11px] sm:text-xs">
              Orientações
            </TabsTrigger>
            <TabsTrigger value="alertas" className="px-1.5 py-2 text-[11px] sm:text-xs">
              Alertas
            </TabsTrigger>
            <TabsTrigger value="sus" className="px-1.5 py-2 text-[11px] sm:text-xs">
              SUS
            </TabsTrigger>
          </TabsList>

          {/* 1. PRESCRIÇÃO */}
          <TabsContent value="prescricao" className="mt-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                <Pill className="h-4 w-4 text-primary" />
                <span>Prescrição Sugerida</span>
              </div>
              <Button
                type="button"
                size="sm"
                onClick={() =>
                  void handleCopy(
                    buildRecipeText(),
                    "full-recipe",
                    "Receita copiada para a área de transferência!",
                  )
                }
                className="gap-1.5"
              >
                {copiedKey === "full-recipe" ? (
                  <>
                    <Check className="h-3.5 w-3.5" /> Copiado
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copiar Receita
                  </>
                )}
              </Button>
            </div>

            {/* Bloco dinâmico de doses pediátricas calculadas */}
            {isPediatric && protocol.dose_formulas.length > 0 && (
              <div className="rounded-xl border border-amber-300 bg-amber-50/70 p-3.5 dark:border-amber-800 dark:bg-amber-950/30">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold tracking-wide text-amber-900 uppercase dark:text-amber-200">
                    {validWeight
                      ? `Doses Calculadas para ${validWeight} kg`
                      : "Cálculo Automático por Peso (digite o peso acima)"}
                  </span>
                </div>
                {validWeight ? (
                  <div className="space-y-2.5">
                    {calculatedFormulas.map(({ formula, result }, idx) => (
                      <div
                        key={`${formula.drug}-${idx}`}
                        className="rounded-lg border border-amber-200 bg-card p-3 shadow-2xs dark:border-amber-900"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-foreground">
                              {formula.drug}
                            </p>
                            <p className="mt-0.5 text-sm font-bold text-primary">
                              {result.displayText}
                            </p>
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-7 shrink-0 px-2 text-xs"
                            onClick={() =>
                              void handleCopy(
                                `${formula.drug} — ${result.displayText}`,
                                `dose-${idx}`,
                                "Dose copiada!",
                              )
                            }
                          >
                            {copiedKey === `dose-${idx}` ? (
                              <Check className="h-3.5 w-3.5" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </Button>
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <span>Dose diária: {Math.round(result.dailyMg)} mg/dia</span>
                          {result.clampedByMax && (
                            <Badge variant="destructive" className="text-[10px]">
                              Teto de dose máxima aplicado
                            </Badge>
                          )}
                        </div>
                        {formula.notes && (
                          <p className="mt-1 text-xs text-muted-foreground">
                            {formula.notes}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-amber-800 dark:text-amber-300">
                    Este protocolo possui {protocol.dose_formulas.length} fórmula(s) por peso. Informe o peso em kg no campo superior para obter volumes em mL e gotas automaticamente.
                  </p>
                )}
              </div>
            )}

            {/* Lista padrão de prescrições */}
            <div className="space-y-2.5">
              {protocol.prescriptions.map((item, idx) => (
                <div
                  key={`${item.drug}-${idx}`}
                  className="rounded-xl border bg-card p-3.5 shadow-2xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex items-center gap-2">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-foreground">
                        {idx + 1}
                      </span>
                      <h3 className="text-sm font-semibold text-foreground">
                        {item.drug}
                      </h3>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {item.group && (
                        <Badge variant="secondary" className="text-[10px]">
                          {item.group}
                        </Badge>
                      )}
                      <Badge variant="outline" className="text-[10px] font-semibold">
                        {item.route}
                      </Badge>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-foreground">{item.posology}</p>
                  {(item.quantity || item.notes) && (
                    <div className="mt-2 space-y-1 border-t pt-2 text-xs text-muted-foreground">
                      {item.quantity && (
                        <p>
                          <strong className="text-foreground">Dispensar:</strong>{" "}
                          {item.quantity}
                        </p>
                      )}
                      {item.notes && <p>{item.notes}</p>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </TabsContent>

          {/* 2. EXAMES & CRITÉRIOS */}
          <TabsContent value="exames" className="mt-4">
            <div className="rounded-xl border bg-card p-4 shadow-2xs">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
                <Stethoscope className="h-4 w-4 text-primary" />
                <span>Exames, Critérios Diagnósticos & Escores</span>
              </div>
              {renderMultiline(protocol.exams)}
            </div>
          </TabsContent>

          {/* 3. ORIENTAÇÕES */}
          <TabsContent value="orientacoes" className="mt-4">
            <div className="rounded-xl border bg-card p-4 shadow-2xs">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <ClipboardCheck className="h-4 w-4 text-primary" />
                  <span>Orientações ao Paciente</span>
                </div>
                {protocol.patient_guidance && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 gap-1 text-xs"
                    onClick={() =>
                      void handleCopy(
                        protocol.patient_guidance,
                        "guidance",
                        "Orientações copiadas!",
                      )
                    }
                  >
                    <Copy className="h-3 w-3" /> Copiar
                  </Button>
                )}
              </div>
              {renderMultiline(protocol.patient_guidance)}
            </div>
          </TabsContent>

          {/* 4. ALERTAS / ENCAMINHAR */}
          <TabsContent value="alertas" className="mt-4">
            <div className="rounded-xl border border-red-200 bg-red-50/60 p-4 dark:border-red-900 dark:bg-red-950/30">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-red-800 dark:text-red-300">
                <AlertTriangle className="h-4 w-4" />
                <span>Sinais de Alarme, Internação & Encaminhamento</span>
              </div>
              {renderMultiline(protocol.red_flags)}
            </div>
          </TabsContent>

          {/* 5. ALTERNATIVA SUS */}
          <TabsContent value="sus" className="mt-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 dark:border-emerald-900 dark:bg-emerald-950/30">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-emerald-900 dark:text-emerald-300">
                <HeartPulse className="h-4 w-4" />
                <span>Alternativa SUS / RENAME (se faltar na unidade)</span>
              </div>
              {renderMultiline(protocol.sus_alternative)}
            </div>
          </TabsContent>
        </Tabs>

        {protocol.source_file && (
          <p className="mt-5 text-[11px] text-muted-foreground">
            Fonte: {protocol.source_file}
            {protocol.source_page ? ` (p. ${protocol.source_page})` : ""}
          </p>
        )}
      </div>
    </div>
  );
}
