import { useMemo, useState } from "react";
import { Baby, Filter, Search, Star, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AREAS,
  AREA_MAP,
  SETTINGS,
  SETTING_LABELS,
  type AreaId,
  type Protocol,
  type SettingId,
} from "@/types/clinical";
import { cn } from "@/lib/utils";

interface SearchTabProps {
  protocols: Protocol[];
  favoriteIds: string[];
  onOpenProtocol: (protocol: Protocol) => void;
  onToggleFavorite: (id: string) => void;
}

type RecipeTypeFilter =
  | "todos"
  | "simples"
  | "antimicrobiano"
  | "controle"
  | "emergencia";

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function SearchTab({
  protocols,
  favoriteIds,
  onOpenProtocol,
  onToggleFavorite,
}: SearchTabProps) {
  const [query, setQuery] = useState("");
  const [settingFilter, setSettingFilter] = useState<SettingId | "todos">("todos");
  const [areaFilter, setAreaFilter] = useState<AreaId | "todas">("todas");
  const [recipeFilter, setRecipeFilter] = useState<RecipeTypeFilter>("todos");
  const [pediatricOnly, setPediatricOnly] = useState(false);
  const [visibleCount, setVisibleCount] = useState(40);

  const filtered = useMemo(() => {
    const tokens = normalize(query.trim()).split(/\s+/).filter(Boolean);
    const matches: { protocol: Protocol; score: number }[] = [];

    for (const p of protocols) {
      if (areaFilter !== "todas" && p.area !== areaFilter) continue;
      if (pediatricOnly && !p.is_pediatric) continue;

      if (settingFilter !== "todos") {
        const allSettings =
          p.settings && p.settings.length > 0 ? p.settings : [p.setting];
        if (!allSettings.includes(settingFilter)) continue;
      }

      if (recipeFilter !== "todos") {
        const rt = normalize(p.recipe_type ?? "");
        if (recipeFilter === "simples" && !rt.includes("simples")) continue;
        if (recipeFilter === "antimicrobiano" && !rt.includes("antimicrobiano")) continue;
        if (
          recipeFilter === "controle" &&
          !rt.includes("controle") &&
          !rt.includes("notificacao")
        )
          continue;
        if (
          recipeFilter === "emergencia" &&
          !rt.includes("plantao") &&
          !rt.includes("pronto socorro") &&
          !rt.includes("sala vermelha")
        )
          continue;
      }

      if (tokens.length === 0) {
        matches.push({ protocol: p, score: 0 });
        continue;
      }

      const titleN = normalize(p.title);
      const cidN = normalize(p.cid10);
      const subN = normalize(p.subarea);
      const drugsN = normalize(p.prescriptions.map((r) => r.drug).join(" "));
      const hay = `${p.code ?? ""} ${titleN} ${cidN} ${subN} ${drugsN} ${normalize(p.summary)}`;

      if (tokens.every((t) => hay.includes(t))) {
        let score = 0;
        for (const t of tokens) {
          if (titleN.startsWith(t)) score += 8;
          else if (titleN.includes(t)) score += 5;
          if (cidN.includes(t)) score += 6;
          if (drugsN.includes(t)) score += 3;
          if (subN.includes(t)) score += 2;
        }
        matches.push({ protocol: p, score });
      }
    }

    if (tokens.length > 0) {
      matches.sort((a, b) => b.score - a.score);
    }
    return matches.map((m) => m.protocol);
  }, [protocols, query, settingFilter, areaFilter, recipeFilter, pediatricOnly]);

  const hasActiveFilters =
    Boolean(query.trim()) ||
    settingFilter !== "todos" ||
    areaFilter !== "todas" ||
    recipeFilter !== "todos" ||
    pediatricOnly;

  const resetFilters = () => {
    setQuery("");
    setSettingFilter("todos");
    setAreaFilter("todas");
    setRecipeFilter("todos");
    setPediatricOnly(false);
    setVisibleCount(40);
  };

  const shown = filtered.slice(0, visibleCount);

  return (
    <div className="mx-auto w-full max-w-5xl overflow-x-clip pb-[calc(6.5rem+env(safe-area-inset-bottom))] md:pb-12">
      {/* Frosted Sticky Search Bar & Facets */}
      <div className="sticky top-0 z-20 border-b bg-background/88 px-3.5 pt-[calc(0.9rem+env(safe-area-inset-top))] pb-3.5 backdrop-blur-2xl sm:px-6 md:pt-5 md:pb-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-foreground">
              Busca Global
            </h1>
            <p className="text-xs text-muted-foreground">
              Pesquise por doença, CID-10, princípio ativo, capítulo ou cenário
            </p>
          </div>
          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="h-8 gap-1 text-xs text-muted-foreground"
            >
              <X className="h-3.5 w-3.5" /> Limpar filtros
            </Button>
          )}
        </div>

        <div className="relative mt-3">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-primary" />
          <Input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleCount(40);
            }}
            placeholder="Ex: pneumonia, J18, amoxicilina, noradrenalina, candidíase, dengue..."
            aria-label="Buscar protocolos"
            className="h-11 rounded-2xl bg-card pr-10 pl-10 text-sm shadow-2xs"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Limpar busca"
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Filtro por cenário + pediátrico */}
        <div className="no-scrollbar mt-3 flex max-w-full touch-pan-x items-center gap-1.5 overflow-x-auto pb-1">
          <Filter className="mr-1 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          <button
            type="button"
            onClick={() => setSettingFilter("todos")}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition-all",
              settingFilter === "todos"
                ? "border-primary bg-primary text-primary-foreground shadow-2xs"
                : "bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            Todos cenários
          </button>
          {SETTINGS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSettingFilter(s.id)}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-all",
                settingFilter === s.id
                  ? "border-primary bg-primary text-primary-foreground shadow-2xs"
                  : "bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {s.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPediatricOnly((v) => !v)}
            className={cn(
              "ml-1 inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition-all",
              pediatricOnly
                ? "border-amber-500 bg-amber-500 text-white shadow-2xs"
                : "bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            <Baby className="h-3.5 w-3.5" /> Pediátrico
          </button>
        </div>

        {/* Filtro por área */}
        <div className="no-scrollbar mt-2 flex max-w-full touch-pan-x gap-1.5 overflow-x-auto pb-0.5">
          <button
            type="button"
            onClick={() => setAreaFilter("todas")}
            className={cn(
              "shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors",
              areaFilter === "todas"
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            Todas áreas
          </button>
          {AREAS.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setAreaFilter(a.id)}
              className={cn(
                "shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors",
                areaFilter === a.id
                  ? "bg-accent text-accent-foreground font-semibold"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {a.shortLabel}
            </button>
          ))}

          <span className="mx-1 self-center text-border">|</span>

          {(
            [
              ["todos", "Qualquer receita"],
              ["simples", "Simples"],
              ["antimicrobiano", "Antimicrobiano"],
              ["controle", "Controle Especial"],
              ["emergencia", "PS / Emergência"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setRecipeFilter(id)}
              className={cn(
                "shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors",
                recipeFilter === id
                  ? "bg-secondary text-secondary-foreground font-semibold"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Resultados */}
      <div className="px-3.5 pt-4 sm:px-6 sm:pt-5">
        <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            <strong className="font-semibold text-foreground">{filtered.length}</strong>{" "}
            protocolo(s) encontrado(s)
          </span>
          {filtered.length > shown.length && (
            <span>Exibindo {shown.length} primeiros</span>
          )}
        </div>

        {shown.length === 0 ? (
          <div className="rounded-2xl border border-dashed bg-card p-10 text-center">
            <p className="text-sm font-medium text-foreground">
              Nenhum protocolo corresponde aos filtros atuais.
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Tente remover um filtro ou pesquisar pelo princípio ativo ou código CID-10.
            </p>
            {hasActiveFilters && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={resetFilters}
                className="mt-4 rounded-xl"
              >
                Limpar todos os filtros
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {shown.map((p) => {
              const area = AREA_MAP[p.area];
              const fav = favoriteIds.includes(p.id);
              return (
                <div
                  key={p.id}
                  className="group flex min-w-0 items-start gap-2 overflow-hidden rounded-2xl border bg-card p-4 shadow-2xs transition-all active:scale-[0.99] hover:border-primary/40 hover:shadow-md sm:hover:-translate-y-0.5"
                >
                  <button
                    type="button"
                    onClick={() => onOpenProtocol(p)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge
                        variant="outline"
                        className={cn("text-[10px] font-semibold", area.badgeClass)}
                      >
                        {area.shortLabel}
                      </Badge>
                      <Badge variant="secondary" className="text-[10px]">
                        {SETTING_LABELS[p.setting]}
                      </Badge>
                      {p.cid10 && (
                        <Badge variant="outline" className="font-mono text-[10px]">
                          {p.cid10}
                        </Badge>
                      )}
                      {p.is_pediatric && (
                        <Badge className="bg-amber-500 text-[10px] text-white hover:bg-amber-500">
                          <Baby className="mr-0.5 h-3 w-3" /> Peso
                        </Badge>
                      )}
                    </div>
                    <h3 className="mt-2 text-sm leading-snug font-bold text-foreground group-hover:text-primary">
                      {p.title}
                    </h3>
                    {p.subarea && (
                      <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">
                        {p.subarea}
                      </p>
                    )}
                    {p.summary && (
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                        {p.summary}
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

        {filtered.length > visibleCount && (
          <div className="mt-6 flex justify-center">
            <Button
              type="button"
              variant="outline"
              onClick={() => setVisibleCount((prev) => prev + 40)}
              className="rounded-xl px-6"
            >
              Mostrar mais ({filtered.length - visibleCount} restantes)
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
