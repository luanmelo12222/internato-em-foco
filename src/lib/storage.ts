// Armazenamento local (localStorage) para uso offline, favoritos do rodízio
// e cache de protocolos e modelos em branco.
// LGPD: NUNCA armazena dados identificáveis ou anotações de pacientes.

import type { AreaId, ClinicalTemplate, Protocol } from "@/types/clinical";

const KEYS = {
  protocolsCache: "internato_bolso_v1_protocols",
  templatesCache: "internato_bolso_v1_templates",
  favoriteProtocols: "internato_bolso_v1_favorite_protocols",
  currentRotation: "internato_bolso_v1_current_rotation",
} as const;

function hasStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readJson<T>(key: string, fallback: T): T {
  if (!hasStorage()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignora cota excedida em navegação privada
  }
}

export function getCachedProtocols(): Protocol[] {
  return readJson<Protocol[]>(KEYS.protocolsCache, []);
}

export function setCachedProtocols(protocols: Protocol[]): void {
  writeJson(KEYS.protocolsCache, protocols);
}

export function getCachedTemplates(): ClinicalTemplate[] {
  return readJson<ClinicalTemplate[]>(KEYS.templatesCache, []);
}

export function setCachedTemplates(templates: ClinicalTemplate[]): void {
  writeJson(KEYS.templatesCache, templates);
}

export function getFavoriteProtocolIds(): string[] {
  return readJson<string[]>(KEYS.favoriteProtocols, []);
}

export function setFavoriteProtocolIds(ids: string[]): void {
  writeJson(KEYS.favoriteProtocols, ids);
}

export function getCurrentRotation(): AreaId | "todos" {
  return readJson<AreaId | "todos">(KEYS.currentRotation, "todos");
}

export function setCurrentRotation(area: AreaId | "todos"): void {
  writeJson(KEYS.currentRotation, area);
}
