import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { BottomNav } from "@/components/internato/BottomNav";
import { CalculatorsTab } from "@/components/internato/CalculatorsTab";
import { HomeTab } from "@/components/internato/HomeTab";
import { ProtocolDetail } from "@/components/internato/ProtocolDetail";
import { SearchTab } from "@/components/internato/SearchTab";
import { TemplatesTab } from "@/components/internato/TemplatesTab";
import { STARTER_PROTOCOLS, STARTER_TEMPLATES } from "@/data/starter-data";
import {
  getCachedProtocols,
  getCachedTemplates,
  getCurrentRotation,
  getFavoriteProtocolIds,
  setCachedProtocols,
  setCachedTemplates,
  setCurrentRotation,
  setFavoriteProtocolIds,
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
          "Consulta rápida em 10 segundos no plantão e ambulatório: protocolos clínicos, doses pediátricas por peso, modelos de evolução com IA e calculadoras offline.",
      },
      { property: "og:title", content: "Internato de Bolso" },
      {
        property: "og:description",
        content:
          "Protocolos clínicos, modelos com IA e calculadoras offline para o internato médico.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: InternatoApp,
});

function InternatoApp() {
  const [activeTab, setActiveTab] = useState<NavTab>("inicio");
  const [selectedArea, setSelectedArea] = useState<AreaId | null>(null);
  const [openProtocol, setOpenProtocol] = useState<Protocol | null>(null);

  const [protocols, setProtocols] = useState<Protocol[]>(STARTER_PROTOCOLS);
  const [templates, setTemplates] = useState<ClinicalTemplate[]>(STARTER_TEMPLATES);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [currentRotation, setRotationState] = useState<AreaId | "todos">("todos");
  const [supabaseConnected, setSupabaseConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Hidrata cache local offline + busca dados reais do Supabase se configurado
  useEffect(() => {
    setFavoriteIds(getFavoriteProtocolIds());
    setRotationState(getCurrentRotation());

    const cachedP = getCachedProtocols();
    if (cachedP.length > 0) {
      setProtocols(cachedP);
    }
    const cachedT = getCachedTemplates();
    if (cachedT.length > 0) {
      setTemplates(cachedT);
    }

    if (!isSupabaseConfigured()) return;

    let cancelled = false;
    setIsLoading(true);

    Promise.allSettled([
      fetchProtocolsFromSupabase(),
      fetchTemplatesFromSupabase(),
    ])
      .then(([protoRes, tplRes]) => {
        if (cancelled) return;
        let anyOk = false;

        if (protoRes.status === "fulfilled") {
          anyOk = true;
          if (protoRes.value.length > 0) {
            setProtocols(protoRes.value);
            setCachedProtocols(protoRes.value);
          }
        }

        if (tplRes.status === "fulfilled") {
          anyOk = true;
          if (tplRes.value.length > 0) {
            setTemplates(tplRes.value);
            setCachedTemplates(tplRes.value);
          }
        }

        setSupabaseConnected(anyOk);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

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
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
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
              selectedArea={selectedArea}
              currentRotation={currentRotation}
              supabaseConnected={supabaseConnected}
              isLoading={isLoading}
              onSelectArea={setSelectedArea}
              onSelectRotation={handleSelectRotation}
              onOpenProtocol={setOpenProtocol}
              onToggleFavorite={handleToggleFavorite}
              onJumpToSearch={() => setActiveTab("buscar")}
            />
          )}

          {activeTab === "buscar" && (
            <SearchTab
              protocols={protocols}
              favoriteIds={favoriteIds}
              onOpenProtocol={setOpenProtocol}
              onToggleFavorite={handleToggleFavorite}
            />
          )}

          {activeTab === "modelos" && (
            <TemplatesTab
              templates={templates}
              onCreateTemplate={handleCreateTemplate}
              onDeleteTemplate={handleDeleteTemplate}
            />
          )}

          {activeTab === "calculadoras" && <CalculatorsTab />}
        </>
      )}

      <BottomNav activeTab={activeTab} onChange={handleTabChange} />
    </div>
  );
}
