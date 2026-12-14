import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AiAssistantModal } from "@/components/internato/AiAssistantModal";
import { BottomNav } from "@/components/internato/BottomNav";
import { CalculatorsTab } from "@/components/internato/CalculatorsTab";
import { CommandSearch } from "@/components/internato/CommandSearch";
import { HomeTab } from "@/components/internato/HomeTab";
import { ProtocolDetail } from "@/components/internato/ProtocolDetail";
import {
  GlossaryModal,
  QuickGuideModal,
} from "@/components/internato/ReferenceModals";
import { SearchTab } from "@/components/internato/SearchTab";
import { TemplatesTab } from "@/components/internato/TemplatesTab";
import { getInitialProtocols, loadFullCatalog } from "@/data/catalog";
import { STARTER_TEMPLATES } from "@/data/starter-data";
import {
  clearRecentProtocolIds,
  getCachedTemplates,
  getCurrentRotation,
  getFavoriteProtocolIds,
  getRecentProtocolIds,
  getStoredTheme,
  pushRecentProtocolId,
  setCachedTemplates,
  setCurrentRotation,
  setFavoriteProtocolIds,
  setStoredTheme,
  type ThemeMode,
} from "@/lib/storage";
import {
  createTemplateInSupabase,
  deleteTemplateInSupabase,
  fetchProtocolsFromSupabase,
  fetchTemplatesFromSupabase,
  isSupabaseConfigured,
} from "@/lib/supabase";
import type {
  AreaId,
  ClinicalTemplate,
  NavTab,
  Protocol,
  TemplateCategory,
} from "@/types/clinical";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Internato de Bolso — Protocolos, Modelos e Calculadoras" },
      {
        name: "description",
        content:
          "Consulta rápida em 10 segundos no plantão e ambulatório: 840+ protocolos clínicos completos dos 8 manuais, assistente IA, doses pediátricas por peso, modelos de evolução e calculadoras offline.",
      },
      { property: "og:title", content: "Internato de Bolso" },
      {
        property: "og:description",
        content:
          "840+ protocolos clínicos completos, assistente IA, modelos e calculadoras offline para o internato médico.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: InternatoApp,
});

function mergeProtocols(base: Protocol[], remote: Protocol[]): Protocol[] {
  if (remote.length === 0) return base;
  const map = new Map<string, Protocol>();
  for (const p of base) map.set(p.slug, p);
  for (const p of remote) map.set(p.slug, p);
  return Array.from(map.values());
}

function mergeTemplates(
  base: ClinicalTemplate[],
  extra: ClinicalTemplate[],
): ClinicalTemplate[] {
  if (extra.length === 0) return base;
  const map = new Map<string, ClinicalTemplate>();
  for (const t of base) map.set(t.slug ?? t.id, t);
  for (const t of extra) map.set(t.slug ?? t.id, t);
  return Array.from(map.values()).sort(
    (a, b) => Number(b.is_custom) - Number(a.is_custom),
  );
}

function InternatoApp() {
  const [activeTab, setActiveTab] = useState<NavTab>("inicio");
  const [selectedArea, setSelectedArea] = useState<AreaId | null>(null);
  const [openProtocol, setOpenProtocol] = useState<Protocol | null>(null);

  const [protocols, setProtocols] = useState<Protocol[]>(() =>
    getInitialProtocols(),
  );
  const [templates, setTemplates] =
    useState<ClinicalTemplate[]>(STARTER_TEMPLATES);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [currentRotation, setRotationState] = useState<AreaId | "todos">("todos");
  const [supabaseConnected, setSupabaseConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [theme, setTheme] = useState<ThemeMode>("light");
  const [commandOpen, setCommandOpen] = useState(false);
  const [quickGuideOpen, setQuickGuideOpen] = useState(false);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiInitialView, setAiInitialView] = useState<"chat" | "settings">("chat");

  // Hidrata preferências locais + carrega os 842 protocolos em paralelo (bundle inicial ultraleve!)
  useEffect(() => {
    setFavoriteIds(getFavoriteProtocolIds());
    setRecentIds(getRecentProtocolIds());
    setRotationState(getCurrentRotation());

    const storedTheme = getStoredTheme();
    setTheme(storedTheme);
    document.documentElement.classList.toggle("dark", storedTheme === "dark");

    const cachedT = getCachedTemplates();
    if (cachedT.length > 0) {
      setTemplates(mergeTemplates(STARTER_TEMPLATES, cachedT));
    }

    let cancelled = false;
    setIsLoading(true);

    const catalogPromise = loadFullCatalog();
    const supabasePromises = isSupabaseConfigured()
      ? Promise.allSettled([
          fetchProtocolsFromSupabase(),
          fetchTemplatesFromSupabase(),
        ])
      : Promise.resolve(null);

    Promise.all([catalogPromise, supabasePromises])
      .then(([fullCatalog, supaRes]) => {
        if (cancelled) return;
        let nextProtocols = fullCatalog;

        if (supaRes) {
          const [protoRes, tplRes] = supaRes;
          let anyOk = false;

          if (protoRes.status === "fulfilled") {
            anyOk = true;
            if (protoRes.value.length > 0) {
              nextProtocols = mergeProtocols(fullCatalog, protoRes.value);
            }
          }

          if (tplRes.status === "fulfilled") {
            anyOk = true;
            if (tplRes.value.length > 0) {
              const merged = mergeTemplates(STARTER_TEMPLATES, tplRes.value);
              setTemplates(merged);
              setCachedTemplates(merged);
            }
          }

          setSupabaseConnected(anyOk);
        }

        setProtocols(nextProtocols);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Atalho Escape no desktop fecha protocolo aberto quando nenhum modal está ativo
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "Escape" &&
        openProtocol &&
        !commandOpen &&
        !quickGuideOpen &&
        !glossaryOpen &&
        !aiOpen
      ) {
        setOpenProtocol(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openProtocol, commandOpen, quickGuideOpen, glossaryOpen, aiOpen]);

  const handleOpenAi = (view: "chat" | "settings" = "chat") => {
    setAiInitialView(view);
    setAiOpen(true);
  };

  const handleClearRecents = () => {
    clearRecentProtocolIds();
    setRecentIds([]);
    toast.info("Histórico recente limpo.");
  };

  const handleToggleTheme = () => {
    setTheme((prev) => {
      const next: ThemeMode = prev === "dark" ? "light" : "dark";
      setStoredTheme(next);
      document.documentElement.classList.toggle("dark", next === "dark");
      return next;
    });
  };

  const handleOpenProtocol = (protocol: Protocol) => {
    setOpenProtocol(protocol);
    setRecentIds(pushRecentProtocolId(protocol.id));
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleToggleFavorite = (id: string) => {
    setFavoriteIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      setFavoriteProtocolIds(next);
      toast.success(
        exists ? "Removido dos favoritos." : "Fixado em Favoritos do Rodízio!",
      );
      return next;
    });
  };

  const handleSelectRotation = (rotation: AreaId | "todos") => {
    setRotationState(rotation);
    setCurrentRotation(rotation);
  };

  const handleCreateTemplate = async (input: {
    title: string;
    area: string;
    category: TemplateCategory;
    body: string;
    force_uppercase: boolean;
  }) => {
    const created = await createTemplateInSupabase(input);
    setTemplates((prev) => {
      const next = [created, ...prev];
      setCachedTemplates(next);
      return next;
    });
  };

  const handleDeleteTemplate = async (id: string) => {
    await deleteTemplateInSupabase(id);
    setTemplates((prev) => {
      const next = prev.filter((item) => item.id !== id);
      setCachedTemplates(next);
      return next;
    });
  };

  const handleTabChange = (tab: NavTab) => {
    setOpenProtocol(null);
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="subtle-grid min-h-[100dvh] w-full max-w-full overflow-x-clip bg-background text-foreground">
      <BottomNav
        activeTab={activeTab}
        onChange={handleTabChange}
        totalProtocols={protocols.length}
        supabaseConnected={supabaseConnected}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenCommand={() => setCommandOpen(true)}
        onOpenQuickGuide={() => setQuickGuideOpen(true)}
        onOpenGlossary={() => setGlossaryOpen(true)}
        onOpenAiAssistant={() => handleOpenAi("chat")}
      />

      <main className="min-h-[100dvh] w-full max-w-full overflow-x-clip md:pl-64">
        {openProtocol ? (
          <ProtocolDetail
            protocol={openProtocol}
            isFavorite={favoriteIds.includes(openProtocol.id)}
            onToggleFavorite={handleToggleFavorite}
            onBack={() => setOpenProtocol(null)}
          />
        ) : (
          <>
            {activeTab === "inicio" && (
              <HomeTab
                protocols={protocols}
                favoriteIds={favoriteIds}
                recentIds={recentIds}
                selectedArea={selectedArea}
                currentRotation={currentRotation}
                supabaseConnected={supabaseConnected}
                isLoading={isLoading}
                theme={theme}
                onToggleTheme={handleToggleTheme}
                onSelectArea={setSelectedArea}
                onSelectRotation={handleSelectRotation}
                onOpenProtocol={handleOpenProtocol}
                onToggleFavorite={handleToggleFavorite}
                onJumpToSearch={() => handleTabChange("buscar")}
                onJumpToCalculators={() => handleTabChange("calculadoras")}
                onOpenCommand={() => setCommandOpen(true)}
                onOpenQuickGuide={() => setQuickGuideOpen(true)}
                onOpenGlossary={() => setGlossaryOpen(true)}
                onOpenAiAssistant={() => handleOpenAi("chat")}
                onClearRecents={handleClearRecents}
              />
            )}

            {activeTab === "buscar" && (
              <SearchTab
                protocols={protocols}
                favoriteIds={favoriteIds}
                onOpenProtocol={handleOpenProtocol}
                onToggleFavorite={handleToggleFavorite}
              />
            )}

            {activeTab === "modelos" && (
              <TemplatesTab
                templates={templates}
                onCreateTemplate={handleCreateTemplate}
                onDeleteTemplate={handleDeleteTemplate}
                onOpenAiSettings={() => handleOpenAi("settings")}
              />
            )}

            {activeTab === "calculadoras" && <CalculatorsTab />}
          </>
        )}
      </main>

      {/* Modais globais: Busca ⌘K, Assistente IA, Guia Rápido DVA & IOT e Siglas Médicas */}
      <CommandSearch
        open={commandOpen}
        onOpenChange={setCommandOpen}
        protocols={protocols}
        onSelectProtocol={handleOpenProtocol}
        onNavigateTab={handleTabChange}
        onOpenQuickGuide={() => setQuickGuideOpen(true)}
        onOpenGlossary={() => setGlossaryOpen(true)}
        onOpenAiAssistant={() => handleOpenAi("chat")}
      />
      <AiAssistantModal
        open={aiOpen}
        onOpenChange={setAiOpen}
        protocols={protocols}
        onOpenProtocol={handleOpenProtocol}
        initialView={aiInitialView}
      />
      <QuickGuideModal
        open={quickGuideOpen}
        onOpenChange={setQuickGuideOpen}
      />
      <GlossaryModal open={glossaryOpen} onOpenChange={setGlossaryOpen} />
    </div>
  );
}
