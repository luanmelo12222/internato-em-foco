import { useMemo, useState } from "react";
import {
  BookA,
  Check,
  Copy,
  Search,
  Siren,
  Syringe,
  X,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  IOT_DRUGS,
  MEDICAL_ABBREVIATIONS,
  QUICK_GUIDES,
  VASOACTIVE_DRUGS,
  WEIGHT_COLUMNS,
} from "@/data/catalog";
import { cn } from "@/lib/utils";

interface QuickGuideModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function QuickGuideModal({ open, onOpenChange }: QuickGuideModalProps) {
  const [selectedWeight, setSelectedWeight] = useState<number>(70);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      toast.success("Diluição copiada!");
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      toast.error("Não foi possível copiar.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[86dvh] w-[calc(100vw-1.25rem)] max-w-3xl flex-col gap-0 overflow-hidden rounded-[26px] p-0">
        <DialogHeader className="border-b bg-gradient-to-r from-red-500/10 via-rose-500/5 to-transparent px-5 pt-5 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-600 text-white shadow-sm shadow-red-600/30">
              <Siren className="h-5 w-5" />
            </span>
            <div>
              <DialogTitle className="font-serif text-xl">
                Guia Rápido — Sala Vermelha (DVA & IOT)
              </DialogTitle>
              <DialogDescription className="text-xs">
                Diluições padronizadas, taxas em mL/h e doses de sequência rápida por peso (Ficha Amarela/Vermelha p. 258–265).
              </DialogDescription>
            </div>
          </div>

          {/* Seletor rápido de peso */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-semibold text-foreground">
              Peso do paciente:
            </span>
            {WEIGHT_COLUMNS.map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setSelectedWeight(w)}
                className={cn(
                  "rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold transition-all",
                  selectedWeight === w
                    ? "border-red-600 bg-red-600 text-white shadow-xs"
                    : "bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground",
                )}
              >
                {w} kg
              </button>
            ))}
          </div>
        </DialogHeader>

        <Tabs defaultValue="dva" className="flex min-h-0 flex-1 flex-col">
          <div className="border-b px-5 py-2.5">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="dva" className="text-xs">
                Drogas Vasoativas
              </TabsTrigger>
              <TabsTrigger value="iot" className="text-xs">
                IOT · Indução & BNM
              </TabsTrigger>
              <TabsTrigger value="verbatim" className="text-xs">
                Texto Integral PDF
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4">
            <TabsContent value="dva" className="mt-0 space-y-3">
              {VASOACTIVE_DRUGS.map((drug) => (
                <div
                  key={drug.name}
                  className="rounded-2xl border bg-card p-4 shadow-2xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-foreground">
                          {drug.name}
                        </h3>
                        <Badge
                          variant="outline"
                          className="font-mono text-[10px] text-red-700 dark:text-red-300"
                        >
                          {drug.concentration}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs font-medium text-foreground/90">
                        {drug.dilution}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {drug.doseRange} · {drug.titration}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-7 gap-1 text-xs"
                      onClick={() =>
                        void handleCopy(
                          `${drug.name}\nDiluição: ${drug.dilution} (${drug.concentration})\n${drug.doseRange}\n${drug.titration}`,
                          drug.name,
                        )
                      }
                    >
                      {copiedId === drug.name ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      Copiar
                    </Button>
                  </div>

                  {/* Highlighted rates for selectedWeight + mini table */}
                  <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
                    {drug.rows.map((row) => (
                      <div
                        key={row.doseLabel}
                        className="flex items-center justify-between rounded-xl border border-red-500/20 bg-red-500/5 px-3 py-2 text-xs"
                      >
                        <span className="font-medium text-muted-foreground">
                          {row.doseLabel}
                        </span>
                        <span className="font-mono text-sm font-bold text-red-700 dark:text-red-300">
                          {row.rates[selectedWeight]?.includes("mL/h")
                            ? row.rates[selectedWeight]
                            : `${row.rates[selectedWeight]} mL/h`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </TabsContent>

            <TabsContent value="iot" className="mt-0 space-y-3">
              {IOT_DRUGS.map((drug) => (
                <div
                  key={drug.name}
                  className="rounded-2xl border bg-card p-4 shadow-2xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Syringe className="h-4 w-4 text-primary" />
                        <h3 className="text-sm font-bold text-foreground">
                          {drug.name}
                        </h3>
                        <Badge variant="secondary" className="text-[10px]">
                          {drug.role}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs font-medium text-foreground/90">
                        {drug.presentation}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {drug.doseFormula}
                      </p>
                    </div>
                    <div className="rounded-xl border border-primary/25 bg-accent px-3 py-1.5 text-right">
                      <p className="text-[10px] font-semibold text-muted-foreground uppercase">
                        Para {selectedWeight} kg
                      </p>
                      <p className="font-mono text-base font-bold text-primary">
                        {drug.mlByWeight[selectedWeight]}
                      </p>
                    </div>
                  </div>
                  <p className="mt-2 border-t pt-2 text-[11px] text-muted-foreground">
                    {drug.notes}
                  </p>
                </div>
              ))}
            </TabsContent>

            <TabsContent value="verbatim" className="mt-0 space-y-4">
              {QUICK_GUIDES.map((sec) => (
                <div key={sec.id} className="rounded-2xl border bg-card p-4">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-foreground">
                      {sec.title}
                    </h3>
                    <Badge variant="outline" className="font-mono text-[10px]">
                      {sec.pages}
                    </Badge>
                  </div>
                  <pre className="break-words whitespace-pre-wrap font-mono text-xs leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
                    {sec.content}
                  </pre>
                </div>
              ))}
            </TabsContent>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

interface GlossaryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GlossaryModal({ open, onOpenChange }: GlossaryModalProps) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return MEDICAL_ABBREVIATIONS;
    return MEDICAL_ABBREVIATIONS.filter(
      (item) =>
        item.abbr.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[84dvh] w-[calc(100vw-1.25rem)] max-w-2xl flex-col gap-0 overflow-hidden rounded-[26px] p-0">
        <DialogHeader className="border-b px-5 pt-5 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <BookA className="h-5 w-5" />
            </span>
            <div>
              <DialogTitle className="font-serif text-xl">
                Dicionário de Siglas e Abreviaturas
              </DialogTitle>
              <DialogDescription className="text-xs">
                {MEDICAL_ABBREVIATIONS.length} siglas clínicas do pronto-socorro e enfermaria (consulta offline).
              </DialogDescription>
            </div>
          </div>

          <div className="relative mt-3">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filtrar sigla ou significado (ex: BIC, BAVT, TRALI, LOTE)..."
              className="pr-9 pl-9"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Limpar filtro"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-5 py-3">
          {filtered.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              Nenhuma sigla encontrada para "{query}".
            </p>
          ) : (
            <div className="divide-y rounded-xl border bg-card">
              {filtered.map((item) => (
                <div
                  key={`${item.abbr}-${item.meaning.slice(0, 12)}`}
                  className="flex items-baseline gap-3 px-3.5 py-2.5"
                >
                  <span className="w-20 shrink-0 font-mono text-xs font-bold text-primary">
                    {item.abbr}
                  </span>
                  <span className="text-xs leading-relaxed text-foreground">
                    {item.meaning}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
