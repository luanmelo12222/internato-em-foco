// Armazenamento local (localStorage) para uso offline, favoritos do rodízio
// e cache de protocolos e modelos em branco.
// LGPD: NUNCA armazena dados identificáveis ou anotações de pacientes.

import type { AreaId, ClinicalTemplate, Protocol } from "@/types/clinical";

const KEYS = {
  protocolsCache: "internato_bolso_v2_protocols",
  templatesCache: "internato_bolso_v3_templates",
  favoriteProtocols: "internato_bolso_v1_favorite_protocols",
  currentRotation: "internato_bolso_v1_current_rotation",
  theme: "internato_bolso_v1_theme",
  recentProtocols: "internato_bolso_v1_recent_protocols",
  protocolNotes: "internato_bolso_v1_protocol_notes",
  iosInstallDismissed: "internato_bolso_v1_ios_install_dismissed",
  geminiApiKey: "internato_bolso_v1_gemini_api_key",
  aiMode: "internato_bolso_v1_ai_mode",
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

export type ThemeMode = "light" | "dark";

export function getStoredTheme(): ThemeMode {
  if (!hasStorage()) return "light";
  const raw = window.localStorage.getItem(KEYS.theme);
  if (raw === "dark" || raw === "light") return raw;
  return "light";
}

export function setStoredTheme(theme: ThemeMode): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(KEYS.theme, theme);
  } catch {
    // Ignora falha em navegação privada
  }
}

export function getRecentProtocolIds(): string[] {
  return readJson<string[]>(KEYS.recentProtocols, []);
}

export function pushRecentProtocolId(id: string): string[] {
  const prev = getRecentProtocolIds().filter((item) => item !== id);
  const next = [id, ...prev].slice(0, 8);
  writeJson(KEYS.recentProtocols, next);
  return next;
}

export function clearRecentProtocolIds(): void {
  writeJson(KEYS.recentProtocols, []);
}

/** Anotações pessoais de estudo/preferência do preceptor por protocolo (100% local, sem dados de pacientes) */
export function getProtocolNote(protocolId: string): string {
  const all = readJson<Record<string, string>>(KEYS.protocolNotes, {});
  return all[protocolId] ?? "";
}

export function setProtocolNote(protocolId: string, note: string): void {
  const all = readJson<Record<string, string>>(KEYS.protocolNotes, {});
  const trimmed = note.trim();
  if (!trimmed) {
    delete all[protocolId];
  } else {
    all[protocolId] = note;
  }
  writeJson(KEYS.protocolNotes, all);
}

export function getIosInstallDismissed(): boolean {
  if (!hasStorage()) return true;
  return window.localStorage.getItem(KEYS.iosInstallDismissed) === "1";
}

export function setIosInstallDismissed(): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(KEYS.iosInstallDismissed, "1");
  } catch {
    // Ignora falha em navegação privada
  }
}

export type AiEngineMode = "auto" | "local";

export function getStoredGeminiApiKey(): string {
  if (!hasStorage()) return "";
  return (window.localStorage.getItem(KEYS.geminiApiKey) ?? "").trim();
}

export function setStoredGeminiApiKey(key: string): void {
  if (!hasStorage()) return;
  try {
    const trimmed = key.trim();
    if (!trimmed) {
      window.localStorage.removeItem(KEYS.geminiApiKey);
    } else {
      window.localStorage.setItem(KEYS.geminiApiKey, trimmed);
    }
  } catch {
    // Ignora falha em navegação privada
  }
}

export function getStoredAiMode(): AiEngineMode {
  if (!hasStorage()) return "auto";
  const v = window.localStorage.getItem(KEYS.aiMode);
  return v === "local" ? "local" : "auto";
}

export function setStoredAiMode(mode: AiEngineMode): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(KEYS.aiMode, mode);
  } catch {
    // Ignora falha em navegação privada
  }
}
