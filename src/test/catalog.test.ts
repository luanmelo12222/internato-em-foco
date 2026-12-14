import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  CATALOG_SHARDS,
  IOT_DRUGS,
  MEDICAL_ABBREVIATIONS,
  QUICK_GUIDES,
  VASOACTIVE_DRUGS,
} from "@/data/catalog";
import { AREAS, type Protocol } from "@/types/clinical";

function loadAllCatalogShardsFromPublic(): Protocol[] {
  const publicDir = path.resolve(process.cwd(), "public");
  const all: Protocol[] = [];
  for (const rel of CATALOG_SHARDS) {
    const filePath = path.join(publicDir, rel.replace(/^\//, ""));
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf8")) as Protocol[];
    all.push(...parsed);
  }
  return all;
}

describe("Catálogo clínico completo dos 8 PDFs (static shards em public/data)", () => {
  const FULL_CATALOG_PROTOCOLS = loadAllCatalogShardsFromPublic();

  it("contém todos os protocolos esperados de cada um dos 8 PDFs e cobre as 7 grandes áreas", () => {
    expect(FULL_CATALOG_PROTOCOLS.length).toBeGreaterThanOrEqual(840);

    const byArea = new Map<string, number>();
    for (const p of FULL_CATALOG_PROTOCOLS) {
      byArea.set(p.area, (byArea.get(p.area) ?? 0) + 1);
    }

    expect(byArea.get("clinica")).toBe(200);
    expect(byArea.get("go")).toBe(120);
    expect(byArea.get("dermato")).toBe(120);
    expect(byArea.get("ubs")).toBeGreaterThanOrEqual(120);
    expect(byArea.get("pediatria")).toBeGreaterThanOrEqual(55);
    expect(byArea.get("upa")).toBeGreaterThanOrEqual(160);
    expect(byArea.get("sala_vermelha")).toBeGreaterThanOrEqual(55);

    for (const area of AREAS) {
      expect(byArea.get(area.id) ?? 0).toBeGreaterThan(0);
    }
  });

  it("não contém dados pessoais, marcas d'água ou rodapés promocionais nos protocolos", () => {
    const serialized = JSON.stringify(FULL_CATALOG_PROTOCOLS);
    expect(serialized).not.toContain("02397299275");
    expect(serialized).not.toContain("Marcos -");
    expect(serialized).not.toContain("Não Compre Drive");
    expect(serialized).not.toContain("NUNCA COMPRE DRIVE");
  });

  it("garante integridade estrutural (id, slug único, título e prescrição) em todos os protocolos", () => {
    const slugs = new Set<string>();
    for (const p of FULL_CATALOG_PROTOCOLS) {
      expect(p.id.length).toBeGreaterThan(0);
      expect(p.title.length).toBeGreaterThan(2);
      expect(p.prescriptions.length).toBeGreaterThan(0);
      expect(slugs.has(p.slug)).toBe(false);
      slugs.add(p.slug);
    }
  });

  it("inclui Guias Rápidos (DVA & IOT) e Dicionário de Siglas completo", () => {
    expect(QUICK_GUIDES.length).toBe(3);
    expect(VASOACTIVE_DRUGS.length).toBeGreaterThanOrEqual(6);
    expect(IOT_DRUGS.length).toBeGreaterThanOrEqual(6);
    expect(MEDICAL_ABBREVIATIONS.length).toBeGreaterThanOrEqual(130);
    expect(
      MEDICAL_ABBREVIATIONS.some(
        (a) => a.abbr === "AAS" && a.meaning.includes("Acetilsalicílico"),
      ),
    ).toBe(true);
  });
});
