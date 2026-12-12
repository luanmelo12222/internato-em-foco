import { useMemo, useState } from "react";
import { Baby, Search, Star, X } from "lucide-react";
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

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    return protocols.filter((p) => {
      if (areaFilter !== "todas" && p.area !== areaFilter) return false;
      if (settingFilter !== "todos") {
        const allSettings = p.settings && p.settings.length > 0 ? p.settings : [p.setting];
        if (!allSettings.includes(settingFilter)) return false;
      }
      if (!q) return true;

      const haystack = normalize(
        [
          p.title,
          p.subarea,
          p.cid10,
          p.summary,
          p.prescriptions.map((rx) => rx.drug).join(" "),
        ].join(" "),
      );
      return haystack.includes(q);
    });
  }, [protocols, query, settingFilter, areaFilter]);

  return (
    <div className="mx-auto max-w-3xl pb-24">
      <div className="sticky top-0 z-20 border-b bg-background/95 px-4 pt-4 pb-3 backdrop-blur-md">
        <h1 className="font-serif text-xl text-foreground">Busca Rápida</h1>
        <div className="relative mt-2.5">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Título, subárea, CID-10 (ex: J18, N39) ou medicamento..."
            aria-label="Buscar protocolos"
            className="pr-9 pl-9"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Limpar busca"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Filtro por cenário */}
        <div className="mt-2.5 flex gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSettingFilter("todos")}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              settingFilter === "todos"
                ? "border-primary bg-primary text-primary-foreground"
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
                "shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                settingFilter === s.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Filtro por área */}
        <div className="mt-1.5 flex gap-1.5 overflow-x-auto pb-0.5">
          <button
            type="button"
            onClick={() => setAreaFilter("todas")}
            className={cn(
              "shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium",
              areaFilter === "todas"
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:bg-muted",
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
                "shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium",
                areaFilter === a.id
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:bg-muted",
              )}
            >
              {a.shortLabel}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2.5 px-4 pt-4">
        <p className="text-xs text-muted-foreground">
          {filtered.length} resultado(s) encontrado(s)
        </p>

        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed bg-card p-6 text-center text-sm text-muted-foreground">
            Nenhum protocolo corresponde aos filtros atuais.
          </div>
        ) : (
          filtered.map((p) => {
            const area = AREA_MAP[p.area];
            const fav = favoriteIds.includes(p.id);
            return (
              <div
                key={p.id}
                className="flex items-start gap-2 rounded-xl border bg-card p-3.5 shadow-2xs transition-colors hover:border-primary/40"
              >
                <button
                  type="button"
                  onClick={() => onOpenProtocol(p)}
                  className="min-w-0 flex-1 text-left"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge
                      variant="outline"
                      className={cn("text-[10px]", area.badgeClass)}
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
                      <Badge className="bg-amber-500 text-[10px] text-white">
                        <Baby className="mr-0.5 h-3 w-3" /> Peso
                      </Badge>
                    )}
                  </div>
                  <h3 className="mt-1.5 text-sm font-semibold text-foreground">
                    {p.title}
                  </h3>
                  {p.subarea && (
                    <p className="text-[11px] text-muted-foreground">{p.subarea}</p>
                  )}
                  {p.summary && (
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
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
                  className="shrink-0"
                >
                  <Star
                    className={cn(
                      "h-4 w-4",
                      fav ? "fill-amber-400 text-amber-500" : "text-muted-foreground",
                    )}
                  />
                </Button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
