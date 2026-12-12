import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Baby,
  BookOpenCheck,
  Check,
  ClipboardCheck,
  Copy,
  FileCheck2,
  HeartPulse,
  NotebookPen,
  Pill,
  Scale,
  Share2,
  Star,
  Stethoscope,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { calcularDoseFormula } from "@/lib/calculos";
import { getProtocolNote, setProtocolNote } from "@/lib/storage";
import {
  AREA_MAP,
  SETTING_LABELS,
  type PrescriptionItem,
  type Protocol,
} from "@/types/clinical";
import { cn } from "@/lib/utils";

interface ProtocolDetailProps {
  protocol: Protocol;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onBack: () => void;
}

const PRESET_PED_WEIGHTS = [10, 15, 20, 25, 30];

function renderFormattedText(text: string) {
  if (!text.trim()) {
    return (
      <p className="text-sm text-muted-foreground">
        Nenhuma informação específica cadastrada para esta seção.
      </p>
    );
  }
  const paragraphs = text
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <div className="space-y-3 text-sm leading-relaxed text-foreground break-words [overflow-wrap:anywhere]">
      {paragraphs.map((block, idx) => {
        const lines = block
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean);
        const first = lines[0] ?? "";
        const isHeading =
          first.startsWith("• ") &&
          first.endsWith(":") &&
          lines.length > 1;
        const isWarning = first.startsWith("⚠️");

        if (isWarning) {
          return (
            <div
              key={idx}
              className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm font-semibold text-red-800 dark:text-red-200"
            >
              {lines.join(" ")}
            </div>
          );
        }

        if (isHeading) {
          return (
            <div
              key={idx}
              className="rounded-xl border bg-muted/40 p-3.5"
            >
              <p className="text-xs font-bold tracking-wide text-primary uppercase">
                {first.replace(/^•\s*/, "").replace(/:$/, "")}
              </p>
              <div className="mt-1.5 space-y-1 text-sm text-foreground/95">
                {lines.slice(1).map((line, li) => (
                  <p key={li}>{line}</p>
                ))}
              </div>
            </div>
          );
        }

        return (
          <div key={idx} className="space-y-1.5">
            {lines.map((line, li) => (
              <p
                key={li}
                className={cn(
                  line === line.toUpperCase() &&
                    line.length > 4 &&
                    line.length < 70 &&
                    /[A-ZÁÉÍÓÚÃÕÇ]/.test(line)
                    ? "pt-1.5 text-xs font-bold tracking-wide text-primary uppercase"
                    : "whitespace-pre-line",
                )}
              >
                {line}
              </p>
            ))}
          </div>
        );
      })}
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
  const [personalNote, setPersonalNote] = useState("");
  const [noteOpen, setNoteOpen] = useState(false);

  useEffect(() => {
    const saved = getProtocolNote(protocol.id);
    setPersonalNote(saved);
    setNoteOpen(saved.length > 0);
  }, [protocol.id]);

  const handleNoteChange = (val: string) => {
    setPersonalNote(val);
    setProtocolNote(protocol.id, val);
  };

  const handleShare = async () => {
    const text = buildRecipeText();
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: protocol.title,
          text,
        });
        return;
      } catch {
        // Usuário cancelou ou ambiente bloqueou share nativo
      }
    }
    await handleCopy(text, "share-recipe", "Receita copiada para compartilhar!");
  };

  const areaMeta = AREA_MAP[protocol.area];
  const isPediatric =
    protocol.is_pediatric || protocol.dose_formulas.length > 0;
  const parsedWeight = parseFloat(weightInput.replace(",", "."));
  const validWeight =
    Number.isFinite(parsedWeight) && parsedWeight > 0 ? parsedWeight : null;

  const calculatedFormulas = useMemo(() => {
    if (!validWeight || protocol.dose_formulas.length === 0) return [];
    return protocol.dose_formulas.map((formula) => ({
      formula,
      result: calcularDoseFormula(formula, validWeight),
    }));
  }, [protocol.dose_formulas, validWeight]);

  // Agrupa prescrições por cenário/bloco quando houver múltiplos grupos
  const groupedPrescriptions = useMemo(() => {
    const groups: { name: string | null; items: { item: PrescriptionItem; index: number }[] }[] = [];
    protocol.prescriptions.forEach((item, index) => {
      const grp = item.group?.trim() || null;
      const last = groups.at(-1);
      if (last && last.name === grp) {
        last.items.push({ item, index });
      } else {
        groups.push({ name: grp, items: [{ item, index }] });
      }
    });
    return groups;
  }, [protocol.prescriptions]);

  const buildRecipeText = () => {
    const lines: string[] = [];
    lines.push(`${protocol.title.toUpperCase()}`);
    if (protocol.cid10) lines.push(`CID-10: ${protocol.cid10}`);
    if (validWeight) lines.push(`Peso de referência: ${validWeight} kg`);
    lines.push("");

    if (validWeight && calculatedFormulas.length > 0) {
      lines.push("PRESCRIÇÃO CALCULADA POR PESO:");
      calculatedFormulas.forEach(({ formula, result }, idx) => {
        lines.push(`${idx + 1}. ${formula.drug}`);
        lines.push(
          `   ${result.displayText}${result.clampedByMax ? " [DOSE MÁXIMA ATINGIDA]" : ""}`,
        );
        if (formula.notes) lines.push(`   Obs: ${formula.notes}`);
      });
    } else if (protocol.prescriptions.length > 0) {
      protocol.prescriptions.forEach((item, idx) => {
        const qty = item.quantity ? ` — ${item.quantity}` : "";
        const grp = item.group ? `[${item.group}] ` : "";
        lines.push(`${idx + 1}. ${grp}${item.drug} (${item.route})${qty}`);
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
    <div className="mx-auto w-full max-w-4xl overflow-x-clip pb-[calc(6.5rem+env(safe-area-inset-bottom))] md:pb-14">
      {/* Frosted Sticky Header — respeita Notch / Dynamic Island do iPhone */}
      <div className="sticky top-0 z-30 border-b bg-background/88 pt-[env(safe-area-inset-top)] backdrop-blur-2xl">
        <div className="flex items-start gap-2.5 px-3.5 py-3 sm:px-6">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={onBack}
            aria-label="Voltar"
            className="mt-0.5 h-9 w-9 shrink-0 rounded-xl"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              {protocol.code && (
                <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] font-bold text-muted-foreground">
                  {protocol.code}
                </span>
              )}
              <Badge
                variant="outline"
                className={cn("text-[11px] font-semibold", areaMeta.badgeClass)}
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
                  <Baby className="mr-1 h-3 w-3" /> Pediatria
                </Badge>
              )}
            </div>
            <h1 className="mt-1.5 font-serif text-xl leading-snug font-semibold text-foreground sm:text-2xl">
              {protocol.title}
            </h1>
            {protocol.subarea && (
              <p className="text-xs font-medium text-muted-foreground">
                {protocol.subarea}
              </p>
            )}
          </div>

          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => onToggleFavorite(protocol.id)}
            aria-label={
              isFavorite ? "Remover dos favoritos" : "Favoritar protocolo"
            }
            className="h-9 w-9 shrink-0 rounded-xl"
          >
            <Star
              className={cn(
                "h-4 w-4 transition-colors",
                isFavorite
                  ? "fill-amber-400 text-amber-500"
                  : "text-muted-foreground",
              )}
            />
          </Button>
        </div>

        {/* Barra fixa do Modo Pediátrico */}
        {isPediatric && (
          <div className="border-t bg-amber-500/10 px-4 py-2.5 sm:px-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1.5 text-amber-800 dark:text-amber-300">
                <Scale className="h-4 w-4 shrink-0" />
                <span className="text-xs font-bold">Peso (kg):</span>
              </div>
              <Input
                type="text"
                inputMode="decimal"
                placeholder="Ex: 14,5"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                aria-label="Peso da criança em kg"
                className="h-8 w-24 rounded-lg bg-background font-mono text-sm font-bold"
              />
              <div className="flex flex-wrap gap-1">
                {PRESET_PED_WEIGHTS.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setWeightInput(String(w))}
                    className={cn(
                      "rounded-lg border px-2 py-0.5 font-mono text-[11px] font-semibold transition-colors",
                      validWeight === w
                        ? "border-amber-500 bg-amber-500 text-white"
                        : "bg-background/80 text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {w}kg
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Conteúdo */}
      <div className="px-3.5 pt-4 sm:px-6 sm:pt-5">
        {/* Recipe type & Clinical Summary */}
        <div className="rounded-2xl border bg-card p-4 shadow-2xs sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {protocol.recipe_type ? (
              <span className="inline-flex max-w-full items-center gap-1.5 rounded-lg bg-accent px-2.5 py-1 text-[11px] font-bold tracking-wide text-accent-foreground uppercase">
                <FileCheck2 className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{protocol.recipe_type}</span>
              </span>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void handleShare()}
                aria-label="Compartilhar receita"
                className="h-8 gap-1.5 rounded-xl px-2.5 active:scale-95"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Enviar</span>
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() =>
                  void handleCopy(
                    buildRecipeText(),
                    "top-recipe",
                    "Receita copiada para a área de transferência!",
                  )
                }
                className="h-8 gap-1.5 rounded-xl shadow-xs active:scale-95"
              >
                {copiedKey === "top-recipe" ? (
                  <>
                    <Check className="h-3.5 w-3.5" /> Copiado!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copiar Receita
                  </>
                )}
              </Button>
            </div>
          </div>
          {protocol.summary && (
            <p className="mt-3 text-sm leading-relaxed text-foreground/90 break-words">
              {protocol.summary}
            </p>
          )}
        </div>

        {/* 5 Abas Clínicas — barra segmentada estilo iOS sem esmagar no iPhone */}
        <Tabs defaultValue="prescricao" className="mt-4 sm:mt-5">
          <TabsList className="no-scrollbar flex h-auto w-full max-w-full touch-pan-x justify-start gap-1 overflow-x-auto rounded-2xl bg-muted/80 p-1.5 sm:grid sm:grid-cols-5">
            <TabsTrigger
              value="prescricao"
              className="min-h-[36px] shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold sm:px-1.5"
            >
              Prescrição
            </TabsTrigger>
            <TabsTrigger
              value="exames"
              className="min-h-[36px] shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold sm:px-1.5"
            >
              Exames
            </TabsTrigger>
            <TabsTrigger
              value="orientacoes"
              className="min-h-[36px] shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold sm:px-1.5"
            >
              Orientações
            </TabsTrigger>
            <TabsTrigger
              value="alertas"
              className="min-h-[36px] shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold sm:px-1.5"
            >
              Alertas
            </TabsTrigger>
            <TabsTrigger
              value="sus"
              className="min-h-[36px] shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold sm:px-1.5"
            >
              SUS
            </TabsTrigger>
          </TabsList>

          {/* 1. PRESCRIÇÃO */}
          <TabsContent value="prescricao" className="mt-4 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-foreground">
                <Pill className="h-4 w-4 text-primary" />
                <span>
                  Prescrição ({protocol.prescriptions.length}{" "}
                  {protocol.prescriptions.length === 1 ? "item" : "itens"})
                </span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  void handleCopy(
                    buildRecipeText(),
                    "full-recipe",
                    "Receita completa copiada!",
                  )
                }
                className="gap-1.5 rounded-xl"
              >
                {copiedKey === "full-recipe" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" /> Copiado
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copiar tudo
                  </>
                )}
              </Button>
            </div>

            {/* Bloco dinâmico de doses pediátricas calculadas */}
            {isPediatric && protocol.dose_formulas.length > 0 && (
              <div className="rounded-2xl border border-amber-500/35 bg-amber-500/8 p-4">
                <p className="text-xs font-bold tracking-wide text-amber-800 uppercase dark:text-amber-300">
                  {validWeight
                    ? `Doses Calculadas para ${validWeight} kg`
                    : "Cálculo Automático por Peso — digite o peso acima"}
                </p>

                {validWeight ? (
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    {calculatedFormulas.map(({ formula, result }, idx) => (
                      <div
                        key={`${formula.drug}-${idx}`}
                        className="rounded-xl border border-amber-500/25 bg-card p-3.5 shadow-2xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-bold text-foreground">
                              {formula.drug}
                            </p>
                            <p className="mt-1 font-mono text-sm font-bold text-primary">
                              {result.displayText}
                            </p>
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-7 shrink-0 rounded-lg px-2 text-xs"
                            onClick={() =>
                              void handleCopy(
                                `${formula.drug} — ${result.displayText}`,
                                `dose-${idx}`,
                                "Dose copiada!",
                              )
                            }
                          >
                            {copiedKey === `dose-${idx}` ? (
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </Button>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <span className="font-mono">
                            {Math.round(result.dailyMg)} mg/dia
                          </span>
                          {result.clampedByMax && (
                            <Badge variant="destructive" className="text-[10px]">
                              Teto de dose máxima
                            </Badge>
                          )}
                        </div>
                        {formula.notes && (
                          <p className="mt-1.5 text-xs text-muted-foreground">
                            {formula.notes}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1.5 text-xs text-amber-800/90 dark:text-amber-200/90">
                    Este protocolo possui {protocol.dose_formulas.length} fórmula(s) por peso. Selecione um peso acima para recalcular mL e gotas instantaneamente.
                  </p>
                )}
              </div>
            )}

            {/* Prescrições agrupadas */}
            <div className="space-y-4">
              {groupedPrescriptions.map((group, gIdx) => (
                <div key={`${group.name ?? "default"}-${gIdx}`} className="space-y-2.5">
                  {group.name && (
                    <div className="flex items-center gap-2 pt-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                      <h3 className="text-xs font-bold tracking-wider text-primary uppercase">
                        {group.name}
                      </h3>
                    </div>
                  )}
                  {group.items.map(({ item, index }) => {
                    const itemText = `${item.drug} (${item.route})${item.quantity ? ` — ${item.quantity}` : ""}\n${item.posology}`;
                    const copyId = `rx-${index}`;
                    return (
                      <div
                        key={`${item.drug}-${index}`}
                        className="overflow-hidden rounded-2xl border bg-card p-4 shadow-2xs transition-colors hover:border-primary/35"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="flex min-w-0 flex-1 items-start gap-2.5">
                            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-accent font-mono text-xs font-bold text-accent-foreground">
                              {index + 1}
                            </span>
                            <div className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                              <h4 className="text-sm leading-snug font-bold text-foreground">
                                {item.drug}
                              </h4>
                              <p className="mt-1.5 text-sm leading-relaxed text-foreground/90">
                                {item.posology}
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-1.5">
                            <Badge
                              variant="outline"
                              className="font-mono text-[10px] font-semibold"
                            >
                              {item.route}
                            </Badge>
                            <button
                              type="button"
                              onClick={() =>
                                void handleCopy(itemText, copyId, "Item copiado!")
                              }
                              aria-label="Copiar item"
                              className="flex h-7 w-7 items-center justify-center rounded-lg border bg-background text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                            >
                              {copiedKey === copyId ? (
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        </div>

                        {(item.quantity || item.notes) && (
                          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t pt-2.5 text-xs text-muted-foreground">
                            {item.quantity && (
                              <span>
                                <strong className="font-semibold text-foreground">
                                  Dispensar:
                                </strong>{" "}
                                <span className="font-mono">{item.quantity}</span>
                              </span>
                            )}
                            {item.notes && <span>{item.notes}</span>}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </TabsContent>

          {/* 2. EXAMES & CRITÉRIOS / CONDUTA */}
          <TabsContent value="exames" className="mt-4">
            <div className="rounded-2xl border bg-card p-5 shadow-2xs">
              <div className="mb-4 flex items-center gap-2 text-sm font-bold text-foreground">
                <Stethoscope className="h-4 w-4 text-primary" />
                <span>Exames, Critérios Diagnósticos, Conduta & Seguimento</span>
              </div>
              {renderFormattedText(protocol.exams)}
            </div>
          </TabsContent>

          {/* 3. ORIENTAÇÕES */}
          <TabsContent value="orientacoes" className="mt-4">
            <div className="rounded-2xl border bg-card p-5 shadow-2xs">
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold text-foreground">
                  <ClipboardCheck className="h-4 w-4 text-primary" />
                  <span>Orientações ao Paciente</span>
                </div>
                {protocol.patient_guidance && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 gap-1.5 rounded-xl text-xs"
                    onClick={() =>
                      void handleCopy(
                        protocol.patient_guidance,
                        "guidance",
                        "Orientações copiadas!",
                      )
                    }
                  >
                    {copiedKey === "guidance" ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    Copiar
                  </Button>
                )}
              </div>
              {renderFormattedText(protocol.patient_guidance)}
            </div>
          </TabsContent>

          {/* 4. ALERTAS / ENCAMINHAR */}
          <TabsContent value="alertas" className="mt-4">
            <div className="rounded-2xl border border-red-500/25 bg-red-500/5 p-5">
              <div className="mb-4 flex items-center gap-2 text-sm font-bold text-red-700 dark:text-red-300">
                <AlertTriangle className="h-4 w-4" />
                <span>Sinais de Alarme, Populações Especiais & Encaminhamento</span>
              </div>
              {renderFormattedText(protocol.red_flags)}
            </div>
          </TabsContent>

          {/* 5. ALTERNATIVA SUS & REFERÊNCIA */}
          <TabsContent value="sus" className="mt-4">
            <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-5">
              <div className="mb-4 flex items-center gap-2 text-sm font-bold text-emerald-800 dark:text-emerald-300">
                <HeartPulse className="h-4 w-4" />
                <span>Alternativa SUS / Se faltar na unidade & Referência</span>
              </div>
              {renderFormattedText(protocol.sus_alternative)}
            </div>
          </TabsContent>
        </Tabs>

        {/* Anotações pessoais do rodízio (100% local offline — sem dados de pacientes) */}
        <div className="mt-5 rounded-2xl border bg-card p-4 shadow-2xs">
          <button
            type="button"
            onClick={() => setNoteOpen((v) => !v)}
            className="flex w-full items-center justify-between gap-2 text-left"
          >
            <span className="flex items-center gap-2 text-xs font-bold text-foreground">
              <NotebookPen className="h-4 w-4 text-primary" />
              Minhas anotações do rodízio
              {personalNote.trim().length > 0 && (
                <Badge variant="secondary" className="text-[10px]">
                  Salva offline
                </Badge>
              )}
            </span>
            <span className="text-[11px] font-medium text-muted-foreground">
              {noteOpen ? "Ocultar" : "Adicionar nota"}
            </span>
          </button>

          {noteOpen && (
            <div className="mt-3 space-y-2">
              <Textarea
                rows={3}
                value={personalNote}
                onChange={(e) => handleNoteChange(e.target.value)}
                placeholder="Ex: Conduta preferida do preceptor, código de exame na unidade ou dica de estudo (LGPD: nunca escreva nomes ou dados de pacientes)."
                className="rounded-xl text-sm"
              />
              <p className="text-[11px] text-muted-foreground">
                Salvo automaticamente apenas neste aparelho.
              </p>
            </div>
          )}
        </div>

        {protocol.source_file && (
          <div className="mt-6 flex items-center gap-2 rounded-xl border bg-muted/40 px-3.5 py-2.5 text-[11px] text-muted-foreground">
            <BookOpenCheck className="h-3.5 w-3.5 shrink-0 text-primary" />
            <span>
              Fonte: <strong className="font-medium text-foreground/80">{protocol.source_file}</strong>
              {protocol.source_page ? ` · p. ${protocol.source_page}` : ""}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
