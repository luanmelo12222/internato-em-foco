import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  Baby,
  BookA,
  Calculator,
  Clock,
  Cloud,
  CloudOff,
  HeartPulse,
  Moon,
  Search,
  Share,
  Siren,
  Sparkles,
  Star,
  Stethoscope,
  Sun,
  Syringe,
  UserRound,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AREAS,
  AREA_MAP,
  SETTING_LABELS,
  type AreaId,
  type Protocol,
} from "@/types/clinical";
import {
  getIosInstallDismissed,
  setIosInstallDismissed,
  type ThemeMode,
} from "@/lib/storage";
import { cn } from "@/lib/utils";

interface HomeTabProps {
  protocols: Protocol[];
  favoriteIds: string[];
  recentIds: string[];
  selectedArea: AreaId | null;
  currentRotation: AreaId | "todos";
  supabaseConnected: boolean;
  isLoading: boolean;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onSelectArea: (area: AreaId | null) => void;
  onSelectRotation: (rotation: AreaId | "todos") => void;
  onOpenProtocol: (protocol: Protocol) => void;
  onToggleFavorite: (id: string) => void;
  onJumpToSearch: () => void;
  onJumpToCalculators: () => void;
  onOpenCommand: () => void;
  onOpenQuickGuide: () => void;
  onOpenGlossary: () => void;
  onOpenAiAssistant: () => void;
  onClearRecents?: (() => void) | undefined;
}

const AREA_ICONS: Record<AreaId, typeof Stethoscope> = {
  ubs: HeartPulse,
  clinica: Stethoscope,
  pediatria: Baby,
  go: UserRound,
  dermato: Sparkles,
  upa: Syringe,
  sala_vermelha: Activity,
};

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function recipeBadgeClass(recipeType?: string): string {
  if (!recipeType) return "bg-muted text-muted-foreground";
  const u = recipeType.toUpperCase();
  if (u.includes("SALA VERMELHA") || u.includes("EMERGÊNCIA")) {
    return "bg-red-500/12 text-red-700 border-red-500/25 dark:text-red-300";
  }
  if (u.includes("ANTIMICROBIANO")) {
    return "bg-amber-500/15 text-amber-800 border-amber-500/30 dark:text-amber-300";
  }
  if (u.includes("CONTROLE") || u.includes("NOTIFICAÇÃO")) {
    return "bg-purple-500/12 text-purple-700 border-purple-500/25 dark:text-purple-300";
  }
  if (u.includes("PLANTÃO") || u.includes("PRONTO SOCORRO")) {
    return "bg-orange-500/12 text-orange-700 border-orange-500/25 dark:text-orange-300";
  }
  return "bg-emerald-500/10 text-emerald-700 border-emerald-500/25 dark:text-emerald-300";
}

export function HomeTab({
  protocols,
  favoriteIds,
  recentIds,
  selectedArea,
  currentRotation,
  supabaseConnected,
  isLoading,
  theme,
  onToggleTheme,
  onSelectArea,
  onSelectRotation,
  onOpenProtocol,
  onToggleFavorite,
  onJumpToSearch,
  onJumpToCalculators,
  onOpenCommand,
  onOpenQuickGuide,
  onOpenGlossary,
  onOpenAiAssistant,
  onClearRecents,
}: HomeTabProps) {
  const [selectedSubarea, setSelectedSubarea] = useState<string>("todas");
  const [areaQuery, setAreaQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(40);
  const [showIosTip, setShowIosTip] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const ua = window.navigator.userAgent;
    const isIos = /iPhone|iPad|iPod/i.test(ua);
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
    if (isIos && !isStandalone && !getIosInstallDismissed()) {
      setShowIosTip(true);
    }
  }, []);

  useEffect(() => {
    setSelectedSubarea("todas");
    setAreaQuery("");
    setVisibleCount(40);
  }, [selectedArea]);

  const countsByArea = useMemo(() => {
    const map: Record<AreaId, number> = {
      ubs: 0,
      clinica: 0,
      pediatria: 0,
      go: 0,
      dermato: 0,
      upa: 0,
      sala_vermelha: 0,
    };
    for (const p of protocols) {
      map[p.area] = (map[p.area] ?? 0) + 1;
    }
    return map;
  }, [protocols]);

  const favoriteProtocols = useMemo(() => {
    const favSet = new Set(favoriteIds);
    return protocols.filter(
      (p) =>
        favSet.has(p.id) &&
        (currentRotation === "todos" || p.area === currentRotation),
    );
  }, [protocols, favoriteIds, currentRotation]);

  const recentProtocols = useMemo(() => {
    const byId = new Map(protocols.map((p) => [p.id, p]));
    return recentIds
      .map((id) => byId.get(id))
      .filter((p): p is Protocol => Boolean(p))
      .slice(0, 4);
  }, [protocols, recentIds]);

  const areaProtocols = useMemo(() => {
    if (!selectedArea) return [];
    return protocols.filter((p) => p.area === selectedArea);
  }, [protocols, selectedArea]);

  const subareaCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of areaProtocols) {
      const key = p.subarea || "Geral";
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return Array.from(counts.entries());
  }, [areaProtocols]);

  const filteredAreaProtocols = useMemo(() => {
    const q = normalize(areaQuery.trim());
    return areaProtocols.filter((p) => {
      if (selectedSubarea !== "todas" && (p.subarea || "Geral") !== selectedSubarea) {
        return false;
      }
      if (!q) return true;
      const hay = normalize(
        `${p.code ?? ""} ${p.title} ${p.cid10} ${p.subarea} ${p.summary} ${p.prescriptions.map((r) => r.drug).join(" ")}`,
      );
      return q.split(/\s+/).every((tok) => hay.includes(tok));
    });
  }, [areaProtocols, selectedSubarea, areaQuery]);

  // Vista detalhada da Especialidade selecionada
  if (selectedArea) {
    const areaMeta = AREA_MAP[selectedArea];
    const AreaIcon = AREA_ICONS[selectedArea];
    const shown = filteredAreaProtocols.slice(0, visibleCount);

    return (
      <div className="mx-auto w-full max-w-5xl overflow-x-clip px-3.5 pt-[calc(0.85rem+env(safe-area-inset-top))] pb-[calc(6.5rem+env(safe-area-inset-bottom))] sm:px-6 md:pt-8 md:pb-12">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onSelectArea(null)}
            className="-ml-2 gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar às áreas
          </Button>
          <span className="font-mono text-xs text-muted-foreground">
            {filteredAreaProtocols.length} de {areaProtocols.length} protocolo(s)
          </span>
        </div>

        {/* Specialty Hero Card */}
        <div
          className={cn(
            "mt-3 overflow-hidden rounded-3xl border bg-card p-5 shadow-xs sm:p-6",
            "bg-gradient-to-br",
            areaMeta.gradientClass,
          )}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3.5">
              <div
                className={cn(
                  "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-md",
                  areaMeta.iconBgClass,
                )}
              >
                <AreaIcon className="h-6 w-6" />
              </div>
              <div>
                <h1 className="font-serif text-2xl leading-tight font-semibold text-foreground sm:text-3xl">
                  {areaMeta.label}
                </h1>
                <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                  {areaMeta.subtitle}
                </p>
              </div>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={areaQuery}
                onChange={(e) => {
                  setAreaQuery(e.target.value);
                  setVisibleCount(40);
                }}
                placeholder={`Filtrar em ${areaMeta.shortLabel}...`}
                className="h-10 rounded-xl bg-background/90 pr-8 pl-9 text-sm"
              />
              {areaQuery && (
                <button
                  type="button"
                  onClick={() => setAreaQuery("")}
                  aria-label="Limpar filtro"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Chapter / Subarea filter chips */}
          {subareaCounts.length > 1 && (
            <div className="no-scrollbar mt-4 flex max-w-full touch-pan-x gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => {
                  setSelectedSubarea("todas");
                  setVisibleCount(40);
                }}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all",
                  selectedSubarea === "todas"
                    ? "border-primary bg-primary text-primary-foreground shadow-xs"
                    : "bg-background/80 text-muted-foreground hover:border-foreground/20 hover:text-foreground",
                )}
              >
                Todos ({areaProtocols.length})
              </button>
              {subareaCounts.map(([sub, cnt]) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => {
                    setSelectedSubarea(sub);
                    setVisibleCount(40);
                  }}
                  className={cn(
                    "shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-all",
                    selectedSubarea === sub
                      ? "border-primary bg-primary text-primary-foreground shadow-xs"
                      : "bg-background/80 text-muted-foreground hover:border-foreground/20 hover:text-foreground",
                  )}
                >
                  {sub} <span className="opacity-70">({cnt})</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Protocol Cards Grid */}
        {shown.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed bg-card p-10 text-center text-sm text-muted-foreground">
            Nenhum protocolo corresponde ao filtro atual em {areaMeta.label}.
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {shown.map((p) => {
              const fav = favoriteIds.includes(p.id);
              return (
                <div
                  key={p.id}
                  className="group relative flex min-w-0 items-start gap-2 overflow-hidden rounded-2xl border bg-card p-4 shadow-2xs transition-all active:scale-[0.99] hover:border-primary/40 hover:shadow-md sm:hover:-translate-y-0.5"
                >
                  <button
                    type="button"
                    onClick={() => onOpenProtocol(p)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      {p.code && (
                        <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] font-semibold text-muted-foreground">
                          {p.code}
                        </span>
                      )}
                      {p.cid10 && (
                        <Badge
                          variant="outline"
                          className="font-mono text-[10px] font-medium"
                        >
                          {p.cid10}
                        </Badge>
                      )}
                      {p.recipe_type && (
                        <span
                          className={cn(
                            "rounded-md border px-1.5 py-0.5 text-[10px] font-semibold",
                            recipeBadgeClass(p.recipe_type),
                          )}
                        >
                          {p.recipe_type.split("·")[0]?.trim()}
                        </span>
                      )}
                      {p.is_pediatric && (
                        <Badge className="bg-amber-500 text-[10px] text-white hover:bg-amber-500">
                          Peso (kg)
                        </Badge>
                      )}
                    </div>

                    <h3 className="mt-2 text-sm leading-snug font-bold text-foreground transition-colors group-hover:text-primary">
                      {p.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {p.summary || p.subarea}
                    </p>
                    {p.prescriptions[0]?.drug && (
                      <p className="mt-2 truncate font-mono text-[11px] text-primary/90">
                        Rx: {p.prescriptions[0].drug}
                        {p.prescriptions.length > 1
                          ? ` +${p.prescriptions.length - 1}`
                          : ""}
                      </p>
                    )}
                  </button>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => onToggleFavorite(p.id)}
                    aria-label="Favoritar protocolo"
                    className="h-8 w-8 shrink-0 rounded-xl"
                  >
                    <Star
                      className={cn(
                        "h-4 w-4 transition-colors",
                        fav
                          ? "fill-amber-400 text-amber-500"
                          : "text-muted-foreground/70 hover:text-amber-500",
                      )}
                    />
                  </Button>
                </div>
              );
            })}
          </div>
        )}

        {filteredAreaProtocols.length > visibleCount && (
          <div className="mt-6 flex justify-center">
            <Button
              type="button"
              variant="outline"
              onClick={() => setVisibleCount((prev) => prev + 40)}
              className="rounded-xl px-6"
            >
              Carregar mais ({filteredAreaProtocols.length - visibleCount} restantes)
            </Button>
          </div>
        )}
      </div>
    );
  }

  // Vista Principal (Bento Home — modelo iPhone WA)
  return (
    <div className="mx-auto w-full max-w-5xl overflow-x-clip px-3.5 pt-[calc(0.85rem+env(safe-area-inset-top))] pb-[calc(6.5rem+env(safe-area-inset-bottom))] sm:px-6 md:pt-8 md:pb-12">
      {/* Modern Atmospheric Hero Banner */}
      <header className="hero-mesh relative overflow-hidden rounded-[28px] p-5 text-white shadow-xl shadow-teal-950/15 sm:rounded-3xl sm:p-8">
        {/* Decorative subtle glow orbs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-teal-400/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-12 h-56 w-56 rounded-full bg-sky-400/15 blur-3xl"
        />

        <div className="relative z-10">
          {/* Top badges & mobile theme toggle */}
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wide backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
              <span>{protocols.length} protocolos · Consulta em 10s</span>
            </div>

            <div className="flex items-center gap-2">
              <span
                className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-medium backdrop-blur-md sm:inline-flex"
                title={
                  supabaseConnected
                    ? "Conectado ao Supabase + cache offline ativo"
                    : "Base completa embarcada 100% offline"
                }
              >
                {supabaseConnected ? (
                  <>
                    <Cloud className="h-3.5 w-3.5 text-emerald-300" /> Sync ativo
                  </>
                ) : (
                  <>
                    <CloudOff className="h-3.5 w-3.5 text-teal-200" /> 100% Offline
                  </>
                )}
              </span>

              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={theme === "dark" ? "Ativar modo claro" : "Ativar modo escuro"}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/20 md:hidden"
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4 text-amber-300" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="mt-4 max-w-2xl">
            <h1 className="font-serif text-3xl leading-[1.12] font-semibold tracking-tight sm:text-4xl">
              Internato de Bolso
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-white/80 sm:text-base">
              Todos os 8 manuais completos: UBS de Bolso, Clínica Médica, Pediatria PS, G.O., Dermatologia, Guia da UPA, Ficha Verde e Sala Vermelha — 100% offline.
            </p>
          </div>

          {/* Search trigger bar */}
          <div className="mt-5 flex min-w-0 flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={onOpenCommand}
              className="group flex min-h-[46px] min-w-0 flex-1 items-center justify-between gap-3 rounded-2xl border border-white/20 bg-white/95 px-4 py-3 text-left text-sm text-slate-600 shadow-lg shadow-black/15 transition-all active:scale-[0.99] hover:bg-white dark:bg-slate-950/85 dark:text-slate-300 dark:hover:bg-slate-950"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <Search className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
                <span className="truncate">
                  Buscar doença, CID-10 ou fármaco...
                </span>
              </span>
              <kbd className="hidden shrink-0 rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-500 sm:inline-block dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                ⌘K
              </kbd>
            </button>
            <Button
              type="button"
              onClick={onJumpToSearch}
              className="h-11 rounded-2xl border border-white/20 bg-white/15 px-5 text-sm font-semibold text-white backdrop-blur-md active:scale-[0.98] hover:bg-white/25 sm:h-auto sm:py-3"
            >
              Filtros avançados
            </Button>
          </div>

          {/* Plantão Quick Action Pills */}
          <div className="no-scrollbar mt-4 flex max-w-full touch-pan-x gap-2 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible">
            <button
              type="button"
              onClick={onOpenAiAssistant}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl border border-emerald-300/40 bg-emerald-400/25 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition-all active:scale-95 hover:bg-emerald-400/35"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-emerald-200" />
              Assistente IA
            </button>
            <button
              type="button"
              onClick={onOpenQuickGuide}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl border border-red-300/35 bg-red-500/25 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition-all active:scale-95 hover:bg-red-500/35"
            >
              <Siren className="h-3.5 w-3.5 shrink-0 text-red-200" />
              DVA & IOT
            </button>
            <button
              type="button"
              onClick={onOpenGlossary}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition-all active:scale-95 hover:bg-white/20"
            >
              <BookA className="h-3.5 w-3.5 shrink-0 text-teal-200" />
              Siglas (139)
            </button>
            <button
              type="button"
              onClick={onJumpToCalculators}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition-all active:scale-95 hover:bg-white/20"
            >
              <Calculator className="h-3.5 w-3.5 shrink-0 text-sky-200" />
              Calculadoras
            </button>
          </div>
        </div>
      </header>

      <div className="mt-7 space-y-8">
        {/* Dica discreta de instalação como Web App no iPhone (aparece só no Safari iOS fora do modo app) */}
        {showIosTip && (
          <div className="flex items-start justify-between gap-3 rounded-2xl border border-primary/25 bg-accent/60 px-4 py-3 text-xs text-foreground shadow-2xs">
            <div className="flex items-start gap-2.5">
              <Share className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <p className="leading-relaxed">
                <strong className="font-bold">Usar como app no iPhone:</strong>{" "}
                toque em <strong>Compartilhar</strong> na barra do Safari e depois em{" "}
                <strong>Adicionar à Tela de Início</strong> para abrir em tela cheia e 100% offline.
              </p>
            </div>
            <button
              type="button"
              aria-label="Fechar dica"
              onClick={() => {
                setIosInstallDismissed();
                setShowIosTip(false);
              }}
              className="rounded-lg p-1 text-muted-foreground hover:bg-background/60 hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Recentes + Favoritos Row */}
        {recentProtocols.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-bold tracking-tight text-foreground">
                  Acessados Recentemente
                </h2>
              </div>
              {onClearRecents && (
                <button
                  type="button"
                  onClick={onClearRecents}
                  className="text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  Limpar
                </button>
              )}
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {recentProtocols.map((p) => {
                const area = AREA_MAP[p.area];
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onOpenProtocol(p)}
                    className="group flex flex-col justify-between rounded-2xl border bg-card p-3.5 text-left shadow-2xs transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge
                        variant="outline"
                        className={cn("text-[10px]", area.badgeClass)}
                      >
                        {area.shortLabel}
                      </Badge>
                      {p.cid10 && (
                        <span className="font-mono text-[10px] text-muted-foreground">
                          {p.cid10}
                        </span>
                      )}
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs font-bold text-foreground group-hover:text-primary">
                      {p.title}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Favoritos do Rodízio Atual */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
              <h2 className="text-sm font-bold tracking-tight text-foreground">
                Favoritos do Rodízio Atual
              </h2>
            </div>
            <select
              aria-label="Rodízio atual"
              value={currentRotation}
              onChange={(e) =>
                onSelectRotation(e.target.value as AreaId | "todos")
              }
              className="rounded-xl border bg-card px-3 py-1.5 text-xs font-semibold text-foreground shadow-2xs outline-none focus:border-primary"
            >
              <option value="todos">Todos os rodízios</option>
              {AREAS.map((a) => (
                <option key={a.id} value={a.id}>
                  Rodízio: {a.shortLabel}
                </option>
              ))}
            </select>
          </div>

          {favoriteProtocols.length === 0 ? (
            <div className="rounded-2xl border border-dashed bg-card/70 px-4 py-4 text-xs text-muted-foreground">
              Toque na estrela <Star className="inline h-3.5 w-3.5 text-amber-500" /> em qualquer protocolo para fixá-lo aqui durante o seu rodízio (salvo 100% offline no dispositivo).
            </div>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {favoriteProtocols.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onOpenProtocol(p)}
                  className="group flex items-center justify-between gap-3 rounded-2xl border bg-card px-4 py-3 text-left shadow-2xs transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-foreground group-hover:text-primary">
                      {p.title}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                      {AREA_MAP[p.area].shortLabel} · {SETTING_LABELS[p.setting]}
                      {p.cid10 ? ` · ${p.cid10}` : ""}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Bento Grid das 7 Grandes Áreas */}
        <section className="space-y-3.5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold tracking-tight text-foreground">
                Especialidades e Manuais
              </h2>
              <p className="text-xs text-muted-foreground">
                Selecione uma grande área para navegar por capítulos e condutas completas
              </p>
            </div>
            {isLoading && (
              <span className="text-xs text-muted-foreground">Sincronizando...</span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {AREAS.map((area, idx) => {
              const Icon = AREA_ICONS[area.id];
              const count = countsByArea[area.id];
              const isFeatured = idx === 0;
              return (
                <button
                  key={area.id}
                  type="button"
                  onClick={() => onSelectArea(area.id)}
                  className={cn(
                    "group relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-card p-5 text-left shadow-2xs transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg",
                    "bg-gradient-to-br",
                    area.gradientClass,
                    isFeatured && "sm:col-span-2 lg:col-span-2",
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={cn(
                        "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl shadow-md transition-transform duration-200 group-hover:scale-105",
                        area.iconBgClass,
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full border bg-background/80 px-2.5 py-0.5 font-mono text-xs font-bold text-foreground shadow-2xs">
                        {count}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                    </div>
                  </div>

                  <div className="mt-4">
                    <h3 className="text-base font-bold tracking-tight text-foreground group-hover:text-primary">
                      {area.label}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {area.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <footer className="rounded-2xl border bg-card/60 px-4 py-3 text-center text-[11px] text-muted-foreground">
          Ferramenta de apoio clínico educacional. Confirme sempre condutas e doses com o preceptor. Zero dados identificáveis de pacientes salvos (LGPD).
        </footer>
      </div>
    </div>
  );
}
