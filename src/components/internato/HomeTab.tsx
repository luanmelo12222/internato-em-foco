import { useMemo } from "react";
import {
  Activity,
  Baby,
  ChevronRight,
  Cloud,
  CloudOff,
  HeartPulse,
  Search,
  Sparkles,
  Star,
  Stethoscope,
  Syringe,
  UserRound,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AREAS,
  AREA_MAP,
  SETTING_LABELS,
  type AreaId,
  type Protocol,
} from "@/types/clinical";
import { cn } from "@/lib/utils";

interface HomeTabProps {
  protocols: Protocol[];
  favoriteIds: string[];
  selectedArea: AreaId | null;
  currentRotation: AreaId | "todos";
  supabaseConnected: boolean;
  isLoading: boolean;
  onSelectArea: (area: AreaId | null) => void;
  onSelectRotation: (rotation: AreaId | "todos") => void;
  onOpenProtocol: (protocol: Protocol) => void;
  onToggleFavorite: (id: string) => void;
  onJumpToSearch: () => void;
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

export function HomeTab({
  protocols,
  favoriteIds,
  selectedArea,
  currentRotation,
  supabaseConnected,
  isLoading,
  onSelectArea,
  onSelectRotation,
  onOpenProtocol,
  onToggleFavorite,
  onJumpToSearch,
}: HomeTabProps) {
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

  const areaProtocols = useMemo(() => {
    if (!selectedArea) return [];
    return protocols.filter((p) => p.area === selectedArea);
  }, [protocols, selectedArea]);

  return (
    <div className="mx-auto max-w-3xl pb-24">
      {/* Header compacto clínico */}
      <header className="bg-primary px-4 pt-6 pb-5 text-primary-foreground">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold tracking-widest uppercase opacity-80">
              Consulta em 10 segundos
            </p>
            <h1 className="mt-0.5 font-serif text-2xl leading-tight sm:text-3xl">
              Internato de Bolso
            </h1>
          </div>
          <span
            className="inline-flex items-center gap-1 rounded-full bg-primary-foreground/15 px-2.5 py-1 text-[11px] font-medium"
            title={
              supabaseConnected
                ? "Conectado ao Supabase + cache offline ativo"
                : "Modo local/offline (configure o Supabase no .env para sincronizar os PDFs)"
            }
          >
            {supabaseConnected ? (
              <>
                <Cloud className="h-3.5 w-3.5" /> Sync ativo
              </>
            ) : (
              <>
                <CloudOff className="h-3.5 w-3.5" /> Modo Offline
              </>
            )}
          </span>
        </div>

        {/* Barra de atalho para busca */}
        <button
          type="button"
          onClick={onJumpToSearch}
          className="mt-4 flex w-full items-center gap-2.5 rounded-xl bg-background/95 px-3.5 py-2.5 text-left text-sm text-muted-foreground shadow-sm transition-colors hover:bg-background"
        >
          <Search className="h-4 w-4 shrink-0 text-primary" />
          <span className="truncate">
            Buscar protocolo, doença, sintoma ou CID-10...
          </span>
        </button>
      </header>

      <div className="space-y-6 px-4 pt-5">
        {/* Vista de Área Selecionada */}
        {selectedArea ? (
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-xl text-foreground">
                  {AREA_MAP[selectedArea].label}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {areaProtocols.length} protocolo(s) disponível(is)
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onSelectArea(null)}
              >
                Todas as áreas
              </Button>
            </div>

            {areaProtocols.length === 0 ? (
              <div className="rounded-xl border border-dashed bg-card p-6 text-center text-sm text-muted-foreground">
                Nenhum protocolo carregado nesta área ainda. Execute{" "}
                <code>scripts/ingest_pdfs.py</code> para popular os protocolos dos seus PDFs.
              </div>
            ) : (
              <div className="space-y-2.5">
                {areaProtocols.map((p) => {
                  const fav = favoriteIds.includes(p.id);
                  return (
                    <div
                      key={p.id}
                      className="flex items-center gap-2 rounded-xl border bg-card p-3.5 shadow-2xs transition-colors hover:border-primary/40"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenProtocol(p)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-semibold text-foreground">
                            {p.title}
                          </span>
                          {p.cid10 && (
                            <Badge variant="outline" className="font-mono text-[10px]">
                              {p.cid10}
                            </Badge>
                          )}
                          {p.is_pediatric && (
                            <Badge className="bg-amber-500 text-[10px] text-white">
                              Peso (kg)
                            </Badge>
                          )}
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                          {p.summary || p.subarea}
                        </p>
                      </button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => onToggleFavorite(p.id)}
                        aria-label="Favoritar"
                        className="shrink-0"
                      >
                        <Star
                          className={cn(
                            "h-4 w-4",
                            fav
                              ? "fill-amber-400 text-amber-500"
                              : "text-muted-foreground",
                          )}
                        />
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        ) : (
          <>
            {/* Favoritos do Rodízio Atual */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                  <h2 className="text-sm font-semibold text-foreground">
                    Favoritos do Rodízio Atual
                  </h2>
                </div>
                <select
                  aria-label="Rodízio atual"
                  value={currentRotation}
                  onChange={(e) =>
                    onSelectRotation(e.target.value as AreaId | "todos")
                  }
                  className="rounded-md border bg-card px-2 py-1 text-xs font-medium text-foreground"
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
                <div className="rounded-xl border border-dashed bg-card/70 px-4 py-3 text-xs text-muted-foreground">
                  Toque na estrela <Star className="inline h-3.5 w-3.5" /> em qualquer protocolo para fixá-lo aqui durante o seu rodízio atual (salvo offline no dispositivo).
                </div>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  {favoriteProtocols.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onOpenProtocol(p)}
                      className="flex items-center justify-between gap-2 rounded-xl border bg-card px-3.5 py-2.5 text-left shadow-2xs transition-colors hover:border-primary/50"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {p.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          {AREA_MAP[p.area].shortLabel} · {SETTING_LABELS[p.setting]}
                          {p.cid10 ? ` · ${p.cid10}` : ""}
                        </p>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* Grandes Áreas (7 áreas obrigatórias) */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-foreground">
                  Grandes Áreas Clínicas
                </h2>
                {isLoading && (
                  <span className="text-xs text-muted-foreground">
                    Sincronizando...
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {AREAS.map((area) => {
                  const Icon = AREA_ICONS[area.id];
                  const count = countsByArea[area.id];
                  return (
                    <button
                      key={area.id}
                      type="button"
                      onClick={() => onSelectArea(area.id)}
                      className={cn(
                        "group flex items-center gap-3 rounded-xl border border-l-4 bg-card p-3.5 text-left shadow-2xs transition-all hover:border-primary/40 hover:shadow-sm",
                        area.accentClass,
                      )}
                    >
                      <div
                        className={cn(
                          "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border",
                          area.badgeClass,
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-foreground">
                            {area.label}
                          </span>
                          <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                            {count}
                          </span>
                        </div>
                        <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                          {area.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </>
        )}

        <p className="pt-2 text-center text-[11px] text-muted-foreground">
          Ferramenta de apoio clínico. Confirme sempre condutas e doses com o preceptor. Zero dados de pacientes salvos no banco (LGPD).
        </p>
      </div>
    </div>
  );
}
