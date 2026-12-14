import { useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  Eraser,
  FileText,
  Loader2,
  Mic,
  MicOff,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  WifiOff,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  cleanTemplateWithAi,
  fillTemplateWithAi,
  getAiStatusSummary,
} from "@/lib/ai-engine";
import {
  TEMPLATE_AREAS,
  TEMPLATE_CATEGORIES,
  TEMPLATE_CATEGORY_LABELS,
  type ClinicalTemplate,
  type TemplateCategory,
} from "@/types/clinical";
import { cn } from "@/lib/utils";

interface TemplatesTabProps {
  templates: ClinicalTemplate[];
  onCreateTemplate: (input: {
    title: string;
    area: string;
    category: TemplateCategory;
    body: string;
    force_uppercase: boolean;
  }) => Promise<void>;
  onDeleteTemplate: (id: string) => Promise<void>;
  onOpenAiSettings?: (() => void) | undefined;
}

function countPendingPlaceholders(text: string): number {
  const matches = text.match(/\[PREENCHER\]/gi);
  return matches ? matches.length : 0;
}

export function TemplatesTab({
  templates,
  onCreateTemplate,
  onDeleteTemplate,
  onOpenAiSettings,
}: TemplatesTabProps) {
  const [categoryFilter, setCategoryFilter] = useState<TemplateCategory | "todos">("todos");
  const [areaFilter, setAreaFilter] = useState<string>("todas");
  const [selectedTemplate, setSelectedTemplate] = useState<ClinicalTemplate | null>(null);

  // Estado da tela de uso do modelo (LGPD: apenas em memória da tela, nunca salvo)
  const [manualText, setManualText] = useState("");
  const [rawNotes, setRawNotes] = useState("");
  const [keepNormalExam, setKeepNormalExam] = useState(true);
  const [aiResult, setAiResult] = useState("");
  const [aiEngineLabel, setAiEngineLabel] = useState<string | null>(null);
  const [isFillingAi, setIsFillingAi] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isDictating, setIsDictating] = useState(false);
  const manualTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  const jumpToNextPlaceholder = () => {
    const el = manualTextareaRef.current;
    if (!el) return;
    const token = "[PREENCHER]";
    const upperText = manualText.toUpperCase();
    const startSearch = el.selectionEnd ?? 0;
    let idx = upperText.indexOf(token, startSearch);
    if (idx === -1) idx = upperText.indexOf(token, 0);
    if (idx === -1) {
      toast.success("Todos os [PREENCHER] já foram preenchidos!");
      return;
    }
    el.focus();
    el.setSelectionRange(idx, idx + token.length);
  };

  const toggleVoiceDictation = () => {
    if (typeof window === "undefined") return;
    if (isDictating && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsDictating(false);
      return;
    }

    type SpeechRecognitionCtor = new () => {
      lang: string;
      continuous: boolean;
      interimResults: boolean;
      onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      onerror: (() => void) | null;
      onend: (() => void) | null;
      start: () => void;
      stop: () => void;
    };

    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Rec = win.SpeechRecognition ?? win.webkitSpeechRecognition;
    if (!Rec) {
      toast.error("Ditado por voz não suportado neste navegador. Use o microfone do teclado do iPhone.");
      return;
    }

    const rec = new Rec();
    rec.lang = "pt-BR";
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (event) => {
      let chunk = "";
      for (let i = 0; i < event.results.length; i += 1) {
        const res = event.results[i];
        if (res?.[0]?.transcript) {
          chunk += `${res[0].transcript} `;
        }
      }
      if (chunk.trim()) {
        setRawNotes((prev) => `${prev ? `${prev.trim()} ` : ""}${chunk.trim()}`);
      }
    };
    rec.onerror = () => {
      setIsDictating(false);
      toast.error("Não foi possível captar áudio. Verifique permissão do microfone.");
    };
    rec.onend = () => {
      setIsDictating(false);
    };

    recognitionRef.current = rec;
    setIsDictating(true);
    rec.start();
    toast.info("Ditado ativo em pt-BR — fale os achados clínicos.");
  };

  // Estado do modal "+ Novo Modelo"
  const [newOpen, setNewOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newArea, setNewArea] = useState("ubs");
  const [newCategory, setNewCategory] = useState<TemplateCategory>("soap");
  const [newUppercase, setNewUppercase] = useState(false);
  const [newBody, setNewBody] = useState("");
  const [isCleaningAi, setIsCleaningAi] = useState(false);
  const [isSavingNew, setIsSavingNew] = useState(false);

  const filteredTemplates = useMemo(() => {
    return templates.filter((t) => {
      if (categoryFilter !== "todos" && t.category !== categoryFilter) return false;
      if (areaFilter !== "todas" && t.area !== areaFilter) return false;
      return true;
    });
  }, [templates, categoryFilter, areaFilter]);

  const openTemplate = (tpl: ClinicalTemplate) => {
    setSelectedTemplate(tpl);
    setManualText(tpl.body);
    setRawNotes("");
    setAiResult("");
    setKeepNormalExam(true);
  };

  const handleCopy = async (text: string, id: string, message: string) => {
    const finalOutput =
      selectedTemplate?.force_uppercase ? text.toLocaleUpperCase("pt-BR") : text;
    try {
      await navigator.clipboard.writeText(finalOutput);
      setCopiedId(id);
      toast.success(message);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      toast.error("Não foi possível copiar para a área de transferência.");
    }
  };

  const handleCleanWithAi = async () => {
    if (!newBody.trim()) {
      toast.error("Cole um exemplo de evolução ou admissão no campo de texto primeiro.");
      return;
    }
    setIsCleaningAi(true);
    try {
      const res = await cleanTemplateWithAi(newBody, newUppercase);
      setNewBody(res.text);
      toast.success(`Exemplo limpo (${res.engineLabel})! Revise e salve o esqueleto.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao limpar com IA.");
    } finally {
      setIsCleaningAi(false);
    }
  };

  const handleSaveNewTemplate = async () => {
    if (!newTitle.trim() || !newBody.trim()) {
      toast.error("Preencha o título e o esqueleto do modelo.");
      return;
    }
    setIsSavingNew(true);
    try {
      const finalBody = newUppercase
        ? newBody.trim().toLocaleUpperCase("pt-BR")
        : newBody.trim();
      await onCreateTemplate({
        title: newTitle.trim(),
        area: newArea,
        category: newCategory,
        body: finalBody,
        force_uppercase: newUppercase,
      });
      toast.success("Modelo salvo e disponível offline!");
      setNewOpen(false);
      setNewTitle("");
      setNewBody("");
      setNewUppercase(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao salvar modelo.");
    } finally {
      setIsSavingNew(false);
    }
  };

  const handleFillWithAi = async () => {
    if (!selectedTemplate) return;
    if (!rawNotes.trim()) {
      toast.error("Digite ou cole as anotações do atendimento primeiro.");
      return;
    }
    setIsFillingAi(true);
    try {
      const res = await fillTemplateWithAi({
        templateBody: selectedTemplate.body,
        notes: rawNotes,
        forceUppercase: selectedTemplate.force_uppercase,
        keepNormalExam,
      });
      setAiResult(res.text);
      setAiEngineLabel(res.engineLabel);
      const pending = countPendingPlaceholders(res.text);
      if (pending > 0) {
        toast.info(
          `Gerado via ${res.engineLabel}: ${pending} campo(s) marcado(s) como [PREENCHER].`,
        );
      } else {
        toast.success(`Prontuário preenchido via ${res.engineLabel}!`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao preencher com IA.");
    } finally {
      setIsFillingAi(false);
    }
  };

  // Tela de uso de um modelo específico (Manual Offline + IA)
  if (selectedTemplate) {
    const manualPending = countPendingPlaceholders(manualText);
    const aiPending = countPendingPlaceholders(aiResult);

    return (
      <div className="mx-auto w-full max-w-4xl overflow-x-clip pb-[calc(6.5rem+env(safe-area-inset-bottom))] md:pb-12">
        <div className="sticky top-0 z-20 border-b bg-background/88 px-3.5 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-3 backdrop-blur-2xl sm:px-6 md:py-3.5">
          <div className="flex items-start gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setSelectedTemplate(null)}
              aria-label="Voltar para lista de modelos"
              className="shrink-0"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant="secondary" className="text-[10px]">
                  {TEMPLATE_CATEGORY_LABELS[selectedTemplate.category]}
                </Badge>
                {selectedTemplate.force_uppercase && (
                  <Badge className="bg-slate-800 text-[10px] text-white">
                    CAPS LOCK
                  </Badge>
                )}
              </div>
              <h1 className="mt-1 font-serif text-lg leading-snug text-foreground">
                {selectedTemplate.title}
              </h1>
            </div>
            {selectedTemplate.is_custom && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Excluir modelo customizado"
                onClick={() => {
                  void onDeleteTemplate(selectedTemplate.id).then(() => {
                    toast.success("Modelo excluído.");
                    setSelectedTemplate(null);
                  });
                }}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            )}
          </div>
        </div>

        <div className="px-4 pt-4">
          <div className="mb-3 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-[11px] text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>
              LGPD: suas anotações ficam apenas nesta tela temporária e nunca são gravadas no banco.
            </span>
          </div>

          <Tabs defaultValue="manual">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="manual" className="gap-1.5 text-xs sm:text-sm">
                <WifiOff className="h-3.5 w-3.5" />
                Manual (Offline)
              </TabsTrigger>
              <TabsTrigger value="ia" className="gap-1.5 text-xs sm:text-sm">
                <Sparkles className="h-3.5 w-3.5" />
                Preencher com IA
              </TabsTrigger>
            </TabsList>

            {/* MODO MANUAL (100% OFFLINE) */}
            <TabsContent value="manual" className="mt-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-muted-foreground">
                  Edite diretamente abaixo e copie em 1 clique — funciona sem internet.
                </span>
                {manualPending > 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={jumpToNextPlaceholder}
                    className="h-7 gap-1.5 rounded-lg border-amber-400/60 bg-amber-500/10 px-2.5 text-[11px] font-semibold text-amber-800 hover:bg-amber-500/20 dark:text-amber-200"
                  >
                    <Target className="h-3 w-3" />
                    Próximo [PREENCHER] ({manualPending})
                  </Button>
                )}
              </div>

              <Textarea
                ref={manualTextareaRef}
                value={manualText}
                onChange={(e) =>
                  setManualText(
                    selectedTemplate.force_uppercase
                      ? e.target.value.toLocaleUpperCase("pt-BR")
                      : e.target.value,
                  )
                }
                rows={16}
                className={cn(
                  "font-mono text-xs leading-relaxed sm:text-sm",
                  selectedTemplate.force_uppercase && "uppercase",
                )}
                aria-label="Editor manual do modelo"
              />

              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  onClick={() =>
                    void handleCopy(manualText, "manual", "Prontuário copiado!")
                  }
                  className="flex-1 gap-1.5"
                >
                  {copiedId === "manual" ? (
                    <>
                      <Check className="h-4 w-4" /> Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" /> Copiar Prontuário
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setManualText(selectedTemplate.body);
                    toast.info("Esqueleto restaurado.");
                  }}
                  className="gap-1.5"
                >
                  <RotateCcw className="h-4 w-4" /> Restaurar
                </Button>
              </div>
            </TabsContent>

            {/* MODO PREENCHER COM IA */}
            <TabsContent value="ia" className="mt-4 space-y-4">
              <div className="space-y-2 rounded-2xl border bg-card p-3.5 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Label htmlFor="ai-notes" className="text-sm font-semibold">
                    Anotações brutas ou ditadas por voz
                  </Label>
                  <Button
                    type="button"
                    variant={isDictating ? "destructive" : "outline"}
                    size="sm"
                    onClick={toggleVoiceDictation}
                    className="h-7 gap-1.5 rounded-lg px-2.5 text-xs"
                  >
                    {isDictating ? (
                      <>
                        <MicOff className="h-3.5 w-3.5" /> Parar ditado
                      </>
                    ) : (
                      <>
                        <Mic className="h-3.5 w-3.5" /> Ditar (voz)
                      </>
                    )}
                  </Button>
                </div>
                <Textarea
                  id="ai-notes"
                  rows={5}
                  placeholder="Ex: masc 54a, HAS e DM2 em uso de losartana 50 e metformina 850. Veio por tosse produtiva há 4 dias e febre 38,3. PA 130x80, FC 92, FR 20, Sat 96% AA. Ausculta com crepitações em base direita. Nega alergias. Conduta: RX tórax e amox+clav + azitro..."
                  value={rawNotes}
                  onChange={(e) => setRawNotes(e.target.value)}
                />

                <div className="flex items-center justify-between gap-3 rounded-lg bg-muted/60 px-3 py-2.5">
                  <div className="space-y-0.5">
                    <Label
                      htmlFor="keep-normal-exam"
                      className="cursor-pointer text-xs font-semibold"
                    >
                      Manter exame físico padrão onde não citado
                    </Label>
                    <p className="text-[11px] text-muted-foreground">
                      Mantém sistemas normais do modelo e altera apenas o que você descreveu. Sinais vitais não citados sempre viram [PREENCHER].
                    </p>
                  </div>
                  <Switch
                    id="keep-normal-exam"
                    checked={keepNormalExam}
                    onCheckedChange={setKeepNormalExam}
                  />
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <Button
                    type="button"
                    disabled={isFillingAi}
                    onClick={() => void handleFillWithAi()}
                    className="flex-1 gap-1.5"
                  >
                    {isFillingAi ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Gerando...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" /> Gerar no formato do modelo
                      </>
                    )}
                  </Button>
                  {rawNotes && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setRawNotes("");
                        setAiResult("");
                      }}
                      className="gap-1.5"
                    >
                      <Eraser className="h-4 w-4" /> Limpar
                    </Button>
                  )}
                </div>
              </div>

              {aiResult && (
                <div className="space-y-2.5 rounded-xl border bg-card p-3.5 shadow-2xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-foreground">
                        Resultado gerado (editável)
                      </span>
                      {aiEngineLabel && (
                        <Badge variant="secondary" className="text-[10px]">
                          ⚡ {aiEngineLabel}
                        </Badge>
                      )}
                    </div>
                    {aiPending > 0 && (
                      <Badge
                        variant="outline"
                        className="gap-1 border-amber-300 bg-amber-50 text-[11px] text-amber-900"
                      >
                        <AlertCircle className="h-3 w-3" />
                        {aiPending} [PREENCHER] para revisar
                      </Badge>
                    )}
                  </div>
                  <Textarea
                    value={aiResult}
                    onChange={(e) =>
                      setAiResult(
                        selectedTemplate.force_uppercase
                          ? e.target.value.toLocaleUpperCase("pt-BR")
                          : e.target.value,
                      )
                    }
                    rows={14}
                    className={cn(
                      "font-mono text-xs leading-relaxed sm:text-sm",
                      selectedTemplate.force_uppercase && "uppercase",
                    )}
                    aria-label="Resultado preenchido pela IA"
                  />
                  <Button
                    type="button"
                    onClick={() =>
                      void handleCopy(
                        aiResult,
                        "ai-result",
                        "Evolução gerada copiada!",
                      )
                    }
                    className="w-full gap-1.5"
                  >
                    {copiedId === "ai-result" ? (
                      <>
                        <Check className="h-4 w-4" /> Copiado!
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" /> Copiar Evolução
                      </>
                    )}
                  </Button>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    );
  }

  // Lista principal de Modelos
  return (
    <div className="mx-auto w-full max-w-5xl overflow-x-clip pb-[calc(6.5rem+env(safe-area-inset-bottom))] md:pb-12">
      <div className="sticky top-0 z-20 border-b bg-background/88 px-3.5 pt-[calc(0.9rem+env(safe-area-inset-top))] pb-3.5 backdrop-blur-2xl sm:px-6 md:pt-5 md:pb-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-foreground">
              Modelos de Prontuário
            </h1>
            <p className="text-xs text-muted-foreground">
              Esqueletos offline + preenchimento assistido por IA com trava anti-alucinação
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {onOpenAiSettings && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onOpenAiSettings}
                className="gap-1.5 rounded-xl text-xs"
                title={getAiStatusSummary().detail}
              >
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                <span className="hidden sm:inline">Configurar IA</span>
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              onClick={() => setNewOpen(true)}
              className="gap-1.5 rounded-xl shadow-xs"
            >
              <Plus className="h-4 w-4" /> Novo Modelo
            </Button>
          </div>
        </div>

        {/* Filtro por categoria */}
        <div className="no-scrollbar mt-3 flex max-w-full touch-pan-x gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setCategoryFilter("todos")}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition-all",
              categoryFilter === "todos"
                ? "border-primary bg-primary text-primary-foreground shadow-2xs"
                : "bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            Todos
          </button>
          {TEMPLATE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-all",
                categoryFilter === cat.id
                  ? "border-primary bg-primary text-primary-foreground shadow-2xs"
                  : "bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Filtro por área */}
        <div className="no-scrollbar mt-2 flex max-w-full touch-pan-x gap-1.5 overflow-x-auto">
          <button
            type="button"
            onClick={() => setAreaFilter("todas")}
            className={cn(
              "shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors",
              areaFilter === "todas"
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:bg-muted",
            )}
          >
            Todas áreas
          </button>
          {TEMPLATE_AREAS.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setAreaFilter(a.id)}
              className={cn(
                "shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors",
                areaFilter === a.id
                  ? "bg-accent text-accent-foreground font-semibold"
                  : "text-muted-foreground hover:bg-muted",
              )}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 px-3.5 pt-4 sm:grid-cols-2 sm:px-6 sm:pt-5">
        {filteredTemplates.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">
            Nenhum modelo encontrado para este filtro. Toque em{" "}
            <strong>+ Novo Modelo</strong> para cadastrar o esqueleto do seu rodízio.
          </div>
        ) : (
          filteredTemplates.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => openTemplate(tpl)}
              className="w-full rounded-xl border bg-card p-3.5 text-left shadow-2xs transition-colors hover:border-primary/40"
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 text-primary" />
                <Badge variant="secondary" className="text-[10px]">
                  {TEMPLATE_CATEGORY_LABELS[tpl.category]}
                </Badge>
                {tpl.force_uppercase && (
                  <Badge className="bg-slate-800 text-[10px] text-white">
                    CAPS LOCK
                  </Badge>
                )}
                {tpl.is_custom && (
                  <Badge variant="outline" className="text-[10px]">
                    Meu rodízio
                  </Badge>
                )}
              </div>
              <h3 className="mt-1.5 text-sm font-semibold text-foreground">
                {tpl.title}
              </h3>
              <p className="mt-1 line-clamp-2 font-mono text-[11px] text-muted-foreground">
                {tpl.body}
              </p>
            </button>
          ))
        )}
      </div>

      {/* Modal "+ Novo Modelo do Rodízio" */}
      <Dialog open={newOpen} onOpenChange={setNewOpen}>
        <DialogContent className="max-h-[86dvh] w-[calc(100vw-1.25rem)] overflow-x-hidden overflow-y-auto rounded-[26px] sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">
              Novo Modelo do Rodízio
            </DialogTitle>
            <DialogDescription className="text-xs">
              Cole o modelo do seu rodízio ou um exemplo de veterano e use a IA para remover qualquer dado de paciente automaticamente.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3.5 pt-1">
            <div className="space-y-1">
              <Label htmlFor="tpl-title">Título do modelo</Label>
              <Input
                id="tpl-title"
                placeholder="Ex: Evolução Enfermaria Pediatria — Hospital X"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="tpl-area">Área</Label>
                <select
                  id="tpl-area"
                  value={newArea}
                  onChange={(e) => setNewArea(e.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-background px-2.5 text-sm"
                >
                  {TEMPLATE_AREAS.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="tpl-category">Categoria</Label>
                <select
                  id="tpl-category"
                  value={newCategory}
                  onChange={(e) =>
                    setNewCategory(e.target.value as TemplateCategory)
                  }
                  className="h-9 w-full rounded-md border border-input bg-background px-2.5 text-sm"
                >
                  {TEMPLATE_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-3 py-2">
              <div>
                <Label htmlFor="tpl-caps" className="cursor-pointer text-xs font-semibold">
                  Forçar CAPS LOCK
                </Label>
                <p className="text-[11px] text-muted-foreground">
                  Ideal para sistemas de UPA/PS que exigem tudo em maiúsculas.
                </p>
              </div>
              <Switch
                id="tpl-caps"
                checked={newUppercase}
                onCheckedChange={setNewUppercase}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="tpl-body">Esqueleto ou exemplo colado</Label>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={isCleaningAi}
                  onClick={() => void handleCleanWithAi()}
                  className="h-7 gap-1 text-xs"
                >
                  {isCleaningAi ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" /> Limpando...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" /> Limpar exemplo com IA
                    </>
                  )}
                </Button>
              </div>
              <Textarea
                id="tpl-body"
                rows={10}
                placeholder="Cole aqui o esqueleto em branco ou uma evolução de exemplo e clique em 'Limpar exemplo com IA'..."
                value={newBody}
                onChange={(e) => setNewBody(e.target.value)}
                className={cn("font-mono text-xs", newUppercase && "uppercase")}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setNewOpen(false)}
              >
                Cancelar
              </Button>
              <Button
                type="button"
                disabled={isSavingNew}
                onClick={() => void handleSaveNewTemplate()}
              >
                {isSavingNew ? "Salvando..." : "Salvar Modelo"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
