import { useEffect, useMemo, useState } from "react";
import {
  BookA,
  Calculator,
  FileText,
  Search,
  Siren,
  Sparkles,
  X,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { AREA_MAP, type NavTab, type Protocol } from "@/types/clinical";
import { cn } from "@/lib/utils";

interface CommandSearchProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  protocols: Protocol[];
  onSelectProtocol: (protocol: Protocol) => void;
  onNavigateTab: (tab: NavTab) => void;
  onOpenQuickGuide: () => void;
  onOpenGlossary: () => void;
  onOpenAiAssistant: () => void;
}

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function CommandSearch({
  open,
  onOpenChange,
  protocols,
  onSelectProtocol,
  onNavigateTab,
  onOpenQuickGuide,
  onOpenGlossary,
  onOpenAiAssistant,
}: CommandSearchProps) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const results = useMemo(() => {
    const tokens = normalize(query.trim()).split(/\s+/).filter(Boolean);
    if (tokens.length === 0) {
      return protocols.slice(0, 12);
    }
    const matched: { protocol: Protocol; score: number }[] = [];
    for (const p of protocols) {
      const titleNorm = normalize(p.title);
      const cidNorm = normalize(p.cid10);
      const subNorm = normalize(p.subarea);
      const drugNorm = normalize(p.prescriptions.map((r) => r.drug).join(" "));
      const fullNorm = `${titleNorm} ${cidNorm} ${subNorm} ${drugNorm} ${normalize(p.summary)}`;
      if (tokens.every((t) => fullNorm.includes(t))) {
        let score = 0;
        for (const t of tokens) {
          if (titleNorm.startsWith(t)) score += 6;
          else if (titleNorm.includes(t)) score += 4;
          if (cidNorm.includes(t)) score += 5;
          if (drugNorm.includes(t)) score += 2;
        }
        matched.push({ protocol: p, score });
      }
    }
    matched.sort((a, b) => b.score - a.score);
    return matched.slice(0, 20).map((m) => m.protocol);
  }, [protocols, query]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100vw-1.25rem)] max-w-xl gap-0 overflow-hidden rounded-[26px] border p-0 shadow-2xl">
        <DialogTitle className="sr-only">Busca rápida de protocolos</DialogTitle>
        <div className="flex items-center gap-2.5 border-b px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-primary" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Digite doença, CID-10 (ex: I10, J18), medicamento ou conduta..."
            className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="Limpar busca"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-2">
          {/* Quick Actions */}
          {!query.trim() && (
            <div className="mb-3">
              <p className="px-2.5 py-1.5 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
                Atalhos Rápidos
              </p>
              <div className="grid grid-cols-2 gap-1.5 px-1">
                <button
                  type="button"
                  onClick={() => {
                    onOpenChange(false);
                    onOpenAiAssistant();
                  }}
                  className="col-span-2 flex items-center gap-2.5 rounded-xl border border-primary/25 bg-primary/10 px-3 py-2.5 text-left text-xs font-bold text-primary transition-colors hover:bg-primary/15"
                >
                  <Sparkles className="h-4 w-4 shrink-0" />
                  <span className="truncate">Perguntar ao Assistente Clínico IA (842 protocolos)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOpenChange(false);
                    onOpenQuickGuide();
                  }}
                  className="flex items-center gap-2.5 rounded-xl border bg-red-500/8 px-3 py-2.5 text-left text-xs font-semibold text-red-700 transition-colors hover:bg-red-500/15 dark:text-red-300"
                >
                  <Siren className="h-4 w-4 shrink-0" />
                  <span className="truncate">Drogas Vasoativas & IOT</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOpenChange(false);
                    onOpenGlossary();
                  }}
                  className="flex items-center gap-2.5 rounded-xl border bg-muted/50 px-3 py-2.5 text-left text-xs font-semibold text-foreground transition-colors hover:bg-muted"
                >
                  <BookA className="h-4 w-4 shrink-0 text-primary" />
                  <span className="truncate">Siglas Médicas (139)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOpenChange(false);
                    onNavigateTab("modelos");
                  }}
                  className="flex items-center gap-2.5 rounded-xl border bg-muted/50 px-3 py-2.5 text-left text-xs font-semibold text-foreground transition-colors hover:bg-muted"
                >
                  <FileText className="h-4 w-4 shrink-0 text-primary" />
                  <span className="truncate">Modelos de Evolução + IA</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOpenChange(false);
                    onNavigateTab("calculadoras");
                  }}
                  className="flex items-center gap-2.5 rounded-xl border bg-muted/50 px-3 py-2.5 text-left text-xs font-semibold text-foreground transition-colors hover:bg-muted"
                >
                  <Calculator className="h-4 w-4 shrink-0 text-primary" />
                  <span className="truncate">Calculadoras Offline</span>
                </button>
              </div>
            </div>
          )}

          {/* Protocol Results */}
          <p className="px-2.5 py-1.5 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
            {query.trim()
              ? `${results.length} protocolo(s) encontrado(s)`
              : "Protocolos em Destaque"}
          </p>

          {results.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground">
              Nenhum protocolo encontrado para "{query}".
            </div>
          ) : (
            <div className="space-y-1">
              {results.map((p) => {
                const area = AREA_MAP[p.area];
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onOpenChange(false);
                      onSelectProtocol(p);
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-accent/70"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        {p.code && (
                          <span className="font-mono text-[10px] font-semibold text-muted-foreground">
                            {p.code}
                          </span>
                        )}
                        <span className="truncate text-sm font-semibold text-foreground">
                          {p.title}
                        </span>
                      </div>
                      <p className="truncate text-[11px] text-muted-foreground">
                        {p.subarea}
                        {p.prescriptions[0]?.drug ? ` · ${p.prescriptions[0].drug}` : ""}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {p.cid10 && (
                        <Badge variant="outline" className="font-mono text-[10px]">
                          {p.cid10}
                        </Badge>
                      )}
                      <Badge
                        variant="outline"
                        className={cn("text-[10px] font-medium", area.badgeClass)}
                      >
                        {area.shortLabel}
                      </Badge>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t bg-muted/40 px-4 py-2 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Sparkles className="h-3 w-3 text-primary" />
            {protocols.length} protocolos indexados offline
          </span>
          <span>ESC para fechar</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
