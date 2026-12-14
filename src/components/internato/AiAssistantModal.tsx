import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Bot,
  Check,
  Copy,
  KeyRound,
  Loader2,
  Send,
  Settings2,
  Sparkles,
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
import {
  askClinicalAssistant,
  getAiStatusSummary,
  testGeminiApiKey,
  type AiEngineUsed,
} from "@/lib/ai-engine";
import {
  getStoredAiMode,
  getStoredGeminiApiKey,
  setStoredAiMode,
  setStoredGeminiApiKey,
  type AiEngineMode,
} from "@/lib/storage";
import { AREA_MAP, type Protocol } from "@/types/clinical";
import { cn } from "@/lib/utils";

interface AiAssistantModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  protocols: Protocol[];
  onOpenProtocol: (protocol: Protocol) => void;
  initialView?: "chat" | "settings" | undefined;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  engine?: AiEngineUsed | undefined;
  engineLabel?: string | undefined;
  matchedProtocols?: Protocol[] | undefined;
}

const SUGGESTED_QUESTIONS = [
  "Dose de amoxicilina para criança de 15 kg com OMA",
  "Como diluir noradrenalina na bomba e titular?",
  "Tratamento de ITU (cistite) em gestante na UBS",
  "Conduta inicial no IAM com supra de ST na Sala Vermelha",
  "Qual o esquema de tratamento da Dengue Grupo C?",
];

function renderSimpleMarkdown(text: string) {
  return text.split("\n").map((line, i) => {
    const trimmed = line.trim();
    if (!trimmed) return <div key={i} className="h-1.5" />;

    // Render **bold** inline segments safely
    const parts = trimmed.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p key={i} className="leading-relaxed break-words [overflow-wrap:anywhere]">
        {parts.map((part, pi) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return (
              <strong key={pi} className="font-bold text-foreground">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return <span key={pi}>{part}</span>;
        })}
      </p>
    );
  });
}

export function AiAssistantModal({
  open,
  onOpenChange,
  protocols,
  onOpenProtocol,
  initialView = "chat",
}: AiAssistantModalProps) {
  const [view, setView] = useState<"chat" | "settings">(initialView);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Settings state
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [aiMode, setAiMode] = useState<AiEngineMode>("auto");
  const [isTestingKey, setIsTestingKey] = useState(false);
  const [statusTick, setStatusTick] = useState(0);

  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      setView(initialView);
      setApiKeyInput(getStoredGeminiApiKey());
      setAiMode(getStoredAiMode());
    }
  }, [open, initialView]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isThinking]);

  // Recalcula resumo do motor ativo sempre que settings mudam
  const aiStatus = (() => {
    void statusTick;
    return getAiStatusSummary();
  })();

  const handleAsk = async (questionText?: string) => {
    const q = (questionText ?? input).trim();
    if (!q || isThinking) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: q,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsThinking(true);

    try {
      const res = await askClinicalAssistant({
        question: q,
        protocols,
      });
      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        text: res.text,
        engine: res.engine,
        engineLabel: res.engineLabel,
        matchedProtocols: res.matchedProtocols,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      toast.error("Não foi possível gerar resposta agora. Tente novamente.");
    } finally {
      setIsThinking(false);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      toast.success("Resposta copiada!");
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      toast.error("Falha ao copiar.");
    }
  };

  const handleSaveSettings = () => {
    setStoredGeminiApiKey(apiKeyInput);
    setStoredAiMode(aiMode);
    setStatusTick((t) => t + 1);
    toast.success("Configurações de IA salvas neste aparelho!");
    setView("chat");
  };

  const handleTestKey = async () => {
    if (!apiKeyInput.trim()) {
      toast.error("Cole sua chave Google Gemini (AIza...) primeiro.");
      return;
    }
    setIsTestingKey(true);
    try {
      const result = await testGeminiApiKey(apiKeyInput);
      if (result.ok) {
        setStoredGeminiApiKey(apiKeyInput);
        setStoredAiMode("auto");
        setAiMode("auto");
        setStatusTick((t) => t + 1);
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    } finally {
      setIsTestingKey(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-[86dvh] w-[calc(100vw-1.25rem)] max-w-2xl flex-col gap-0 overflow-hidden rounded-[26px] p-0">
        {/* Header */}
        <DialogHeader className="border-b bg-gradient-to-r from-emerald-500/12 via-teal-500/8 to-transparent px-4 pt-4 pb-3.5 sm:px-5">
          <div className="flex items-center justify-between gap-2 pr-7">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm shadow-teal-600/25">
                <Sparkles className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <DialogTitle className="truncate font-serif text-lg sm:text-xl">
                  Assistente Clínico IA
                </DialogTitle>
                <DialogDescription className="truncate text-[11px]">
                  {aiStatus.label} · Baseado nos {protocols.length} protocolos do app
                </DialogDescription>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              {messages.length > 0 && view === "chat" && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Limpar conversa"
                  onClick={() => setMessages([])}
                  className="h-8 w-8 rounded-xl text-muted-foreground"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
              <Button
                type="button"
                variant={view === "settings" ? "default" : "outline"}
                size="sm"
                onClick={() => setView(view === "chat" ? "settings" : "chat")}
                className="h-8 gap-1.5 rounded-xl px-2.5 text-xs"
              >
                <Settings2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">
                  {view === "settings" ? "Voltar ao Chat" : "Configurar IA"}
                </span>
              </Button>
            </div>
          </div>
        </DialogHeader>

        {/* SETTINGS VIEW */}
        {view === "settings" ? (
          <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-5">
            <div className="rounded-2xl border bg-accent/50 p-4 text-xs leading-relaxed">
              <p className="font-bold text-foreground">
                Status atual: {aiStatus.label}
              </p>
              <p className="mt-1 text-muted-foreground">{aiStatus.detail}</p>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Modo de funcionamento
              </Label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setAiMode("auto")}
                  className={cn(
                    "rounded-2xl border p-3.5 text-left transition-all",
                    aiMode === "auto"
                      ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                      : "bg-card hover:bg-muted/50",
                  )}
                >
                  <div className="flex items-center gap-2 text-sm font-bold text-foreground">
                    <Sparkles className="h-4 w-4 text-primary" />
                    Automático (Recomendado)
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Usa Gemini (se chave salva) → IA Online Gratuita → Motor Clínico Offline se estiver sem sinal.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setAiMode("local")}
                  className={cn(
                    "rounded-2xl border p-3.5 text-left transition-all",
                    aiMode === "local"
                      ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                      : "bg-card hover:bg-muted/50",
                  )}
                >
                  <div className="flex items-center gap-2 text-sm font-bold text-foreground">
                    <WifiOff className="h-4 w-4 text-primary" />
                    100% Offline (Instantâneo)
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Responde na hora direto dos 842 protocolos e preenche modelos sem precisar de internet.
                  </p>
                </button>
              </div>
            </div>

            <div className="space-y-2.5 rounded-2xl border bg-card p-4">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-primary" />
                <Label htmlFor="gemini-key" className="text-sm font-bold">
                  Chave Google Gemini (Opcional — Grátis)
                </Label>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Para respostas ainda mais completas com <strong>Gemini 2.5 Flash</strong> nos modelos de evolução e no chat clínico, crie uma chave gratuita em{" "}
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-primary underline"
                >
                  aistudio.google.com/apikey
                </a>{" "}
                e cole abaixo. Ela fica salva <strong>apenas no seu aparelho</strong>.
              </p>

              <Input
                id="gemini-key"
                type="password"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="AIzaSy..."
                className="font-mono"
              />

              <div className="flex flex-wrap gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isTestingKey}
                  onClick={() => void handleTestKey()}
                  className="gap-1.5 rounded-xl"
                >
                  {isTestingKey ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Check className="h-3.5 w-3.5" />
                  )}
                  Testar chave
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleSaveSettings}
                  className="flex-1 rounded-xl"
                >
                  Salvar configurações
                </Button>
              </div>
            </div>

            <p className="text-center text-[11px] text-muted-foreground">
              LGPD: nunca envie nomes completos, CPF ou prontuário de pacientes para nenhuma IA.
            </p>
          </div>
        ) : (
          /* CHAT VIEW */
          <>
            <div className="flex-1 space-y-3.5 overflow-y-auto px-4 py-4 sm:px-5">
              {messages.length === 0 ? (
                <div className="space-y-4 py-3">
                  <div className="rounded-2xl border bg-card p-4 text-center shadow-2xs">
                    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-accent text-primary">
                      <Bot className="h-5 w-5" />
                    </div>
                    <h3 className="mt-2.5 font-serif text-lg font-semibold text-foreground">
                      Pergunte qualquer conduta do plantão
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      Eu consulto automaticamente os <strong>{protocols.length} protocolos</strong> dos seus 8 manuais, calculo doses pediátricas se você informar o peso e cito os protocolos exatos para abrir em 1 toque.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <p className="px-1 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                      Sugestões rápidas
                    </p>
                    <div className="grid gap-2">
                      {SUGGESTED_QUESTIONS.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => void handleAsk(q)}
                          className="rounded-xl border bg-card px-3.5 py-2.5 text-left text-xs font-medium text-foreground transition-all active:scale-[0.99] hover:border-primary/40 hover:bg-accent/40"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex flex-col gap-1.5",
                      msg.role === "user" ? "items-end" : "items-start",
                    )}
                  >
                    <div
                      className={cn(
                        "max-w-[92%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm",
                        msg.role === "user"
                          ? "bg-primary text-primary-foreground shadow-xs"
                          : "border bg-card text-foreground shadow-2xs",
                      )}
                    >
                      {msg.role === "user" ? (
                        <p className="leading-relaxed">{msg.text}</p>
                      ) : (
                        <div className="space-y-1">
                          {renderSimpleMarkdown(msg.text)}
                        </div>
                      )}
                    </div>

                    {msg.role === "assistant" && (
                      <div className="w-full max-w-[92%] space-y-2">
                        <div className="flex items-center justify-between gap-2 px-1">
                          {msg.engineLabel && (
                            <span className="text-[10px] font-medium text-muted-foreground">
                              ⚡ {msg.engineLabel}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => void handleCopy(msg.id, msg.text)}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="h-3 w-3 text-emerald-600" /> Copiado
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" /> Copiar
                              </>
                            )}
                          </button>
                        </div>

                        {msg.matchedProtocols && msg.matchedProtocols.length > 0 && (
                          <div className="grid gap-1.5 sm:grid-cols-2">
                            {msg.matchedProtocols.slice(0, 4).map((p) => {
                              const area = AREA_MAP[p.area];
                              return (
                                <button
                                  key={p.id}
                                  type="button"
                                  onClick={() => {
                                    onOpenChange(false);
                                    onOpenProtocol(p);
                                  }}
                                  className="group flex items-center justify-between gap-2 rounded-xl border bg-background/80 px-3 py-2 text-left transition-all hover:border-primary/40 hover:bg-accent/50"
                                >
                                  <div className="min-w-0">
                                    <p className="truncate text-xs font-bold text-foreground group-hover:text-primary">
                                      {p.title}
                                    </p>
                                    <div className="mt-0.5 flex items-center gap-1">
                                      <Badge
                                        variant="outline"
                                        className={cn("px-1.5 py-0 text-[9px]", area.badgeClass)}
                                      >
                                        {area.shortLabel}
                                      </Badge>
                                      {p.cid10 && (
                                        <span className="font-mono text-[10px] text-muted-foreground">
                                          {p.cid10}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground group-hover:text-primary" />
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}

              {isThinking && (
                <div className="flex items-center gap-2 rounded-2xl border bg-card px-3.5 py-2.5 text-xs text-muted-foreground">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                  Consultando os {protocols.length} protocolos...
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleAsk();
              }}
              className="border-t bg-background/95 p-3 sm:p-4"
            >
              <div className="flex items-center gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ex: dose de amoxicilina 14 kg, conduta CAD, diluição nora..."
                  className="h-11 rounded-xl bg-card"
                  disabled={isThinking}
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={isThinking || !input.trim()}
                  aria-label="Enviar pergunta"
                  className="h-11 w-11 shrink-0 rounded-xl shadow-xs"
                >
                  {isThinking ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
