import {
  BookA,
  BookOpen,
  Calculator,
  Cloud,
  CloudOff,
  FileText,
  Moon,
  Search,
  Siren,
  Sparkles,
  Stethoscope,
  Sun,
} from "lucide-react";
import type { NavTab } from "@/types/clinical";
import type { ThemeMode } from "@/lib/storage";
import { cn } from "@/lib/utils";

interface BottomNavProps {
  activeTab: NavTab;
  onChange: (tab: NavTab) => void;
  totalProtocols?: number | undefined;
  supabaseConnected?: boolean | undefined;
  theme?: ThemeMode | undefined;
  onToggleTheme?: (() => void) | undefined;
  onOpenCommand?: (() => void) | undefined;
  onOpenQuickGuide?: (() => void) | undefined;
  onOpenGlossary?: (() => void) | undefined;
  onOpenAiAssistant?: (() => void) | undefined;
}

const ITEMS: {
  id: NavTab;
  label: string;
  desc: string;
  icon: typeof BookOpen;
}[] = [
  { id: "inicio", label: "Início", desc: "Especialidades e favoritos", icon: BookOpen },
  { id: "buscar", label: "Buscar", desc: "Busca em 840+ protocolos", icon: Search },
  { id: "modelos", label: "Modelos", desc: "Evolução e IA anti-alucinação", icon: FileText },
  { id: "calculadoras", label: "Calculadoras", desc: "Doses, escores e SSVV", icon: Calculator },
];

export function BottomNav({
  activeTab,
  onChange,
  totalProtocols = 0,
  supabaseConnected = false,
  theme = "light",
  onToggleTheme,
  onOpenCommand,
  onOpenQuickGuide,
  onOpenGlossary,
  onOpenAiAssistant,
}: BottomNavProps) {
  return (
    <>
      {/* Desktop Sidebar Rail (md+) */}
      <aside
        aria-label="Navegação lateral"
        className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar/95 backdrop-blur-xl md:flex"
      >
        {/* Brand */}
        <div className="flex items-center gap-3 px-5 pt-6 pb-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-700 text-white shadow-md shadow-teal-600/25">
            <Stethoscope className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate font-serif text-lg leading-tight font-semibold text-sidebar-foreground">
              Internato de Bolso
            </p>
            <p className="text-[11px] font-medium text-muted-foreground">
              {totalProtocols > 0 ? `${totalProtocols} protocolos offline` : "Guia clínico rápido"}
            </p>
          </div>
        </div>

        {/* Command Palette Trigger */}
        {onOpenCommand && (
          <div className="px-4 pb-3">
            <button
              type="button"
              onClick={onOpenCommand}
              className="group flex w-full items-center justify-between gap-2 rounded-xl border bg-background/80 px-3 py-2 text-left text-xs text-muted-foreground shadow-2xs transition-all hover:border-primary/40 hover:bg-background hover:text-foreground"
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="h-3.5 w-3.5 text-primary" />
                <span className="truncate">Busca instantânea...</span>
              </span>
              <kbd className="rounded-md border bg-muted px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
                ⌘K
              </kbd>
            </button>
          </div>
        )}

        {/* Primary Links */}
        <nav className="flex-1 space-y-1 px-3 py-2" aria-label="Menu principal">
          <p className="px-2.5 pb-1.5 text-[10px] font-semibold tracking-wider text-muted-foreground/80 uppercase">
            Workspace Clínico
          </p>
          {ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChange(item.id)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all",
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-2xs ring-1 ring-primary/15"
                    : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors",
                    active
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "bg-muted/80 text-muted-foreground group-hover:bg-background group-hover:text-foreground",
                  )}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold leading-tight">
                    {item.label}
                  </p>
                  <p className="truncate text-[11px] opacity-75">{item.desc}</p>
                </div>
              </button>
            );
          })}

          {/* Plantão Quick Tools */}
          {(onOpenAiAssistant || onOpenQuickGuide || onOpenGlossary) && (
            <div className="pt-5">
              <p className="px-2.5 pb-1.5 text-[10px] font-semibold tracking-wider text-muted-foreground/80 uppercase">
                Atalhos de Plantão
              </p>
              <div className="space-y-1">
                {onOpenAiAssistant && (
                  <button
                    type="button"
                    onClick={onOpenAiAssistant}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-primary transition-colors hover:bg-primary/10"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                      <Sparkles className="h-3.5 w-3.5" />
                    </span>
                    <span className="truncate">Assistente Clínico IA</span>
                  </button>
                )}
                {onOpenQuickGuide && (
                  <button
                    type="button"
                    onClick={onOpenQuickGuide}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-red-700 transition-colors hover:bg-red-500/10 dark:text-red-300"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-red-500/15 text-red-600 dark:text-red-400">
                      <Siren className="h-3.5 w-3.5" />
                    </span>
                    <span className="truncate">Guia Rápido DVA & IOT</span>
                  </button>
                )}
                {onOpenGlossary && (
                  <button
                    type="button"
                    onClick={onOpenGlossary}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <BookA className="h-3.5 w-3.5" />
                    </span>
                    <span className="truncate">Siglas Médicas (139)</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </nav>

        {/* Sidebar Footer */}
        <div className="border-t border-sidebar-border p-3.5">
          <div className="flex items-center justify-between gap-2 rounded-xl bg-muted/60 px-3 py-2">
            <div className="flex items-center gap-2 text-[11px] font-medium text-muted-foreground">
              {supabaseConnected ? (
                <>
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <Cloud className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Sync ativo</span>
                </>
              ) : (
                <>
                  <span className="h-2 w-2 rounded-full bg-teal-500" />
                  <CloudOff className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                  <span>100% Offline</span>
                </>
              )}
            </div>
            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={theme === "dark" ? "Ativar modo claro" : "Ativar modo escuro"}
                title={theme === "dark" ? "Modo claro" : "Modo escuro (plantão noturno)"}
                className="flex h-7 w-7 items-center justify-center rounded-lg border bg-background text-muted-foreground transition-colors hover:text-foreground"
              >
                {theme === "dark" ? (
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                ) : (
                  <Moon className="h-3.5 w-3.5" />
                )}
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile iPhone WA Liquid-Glass Dock (< md) */}
      <nav
        aria-label="Navegação principal"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-40 w-full max-w-full px-3.5 pb-[calc(0.6rem+env(safe-area-inset-bottom))] md:hidden"
      >
        <div className="pointer-events-auto mx-auto grid w-full max-w-[420px] grid-cols-4 gap-1 rounded-[26px] border border-border/75 bg-card/88 p-1.5 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.22)] ring-1 ring-white/40 backdrop-blur-2xl dark:bg-card/85 dark:ring-white/10 dark:shadow-[0_14px_36px_-8px_rgba(0,0,0,0.65)]">
          {ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChange(item.id)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-[20px] px-1 py-1.5 text-[10.5px] font-semibold transition-all duration-150 active:scale-95",
                  active
                    ? "bg-primary text-primary-foreground shadow-sm shadow-primary/30"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                )}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={active ? 2.4 : 2} />
                <span className="max-w-full truncate leading-none">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
