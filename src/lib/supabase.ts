import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type {
  ClinicalTemplate,
  Protocol,
  TemplateCategory,
} from "@/types/clinical";

const supabaseUrl = (import.meta.env["VITE_SUPABASE_URL"] ?? "").trim();
const supabaseAnonKey = (import.meta.env["VITE_SUPABASE_ANON_KEY"] ?? "").trim();

export function isSupabaseConfigured(): boolean {
  return Boolean(
    supabaseUrl &&
      supabaseAnonKey &&
      !supabaseUrl.includes("SEU-PROJETO"),
  );
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!cachedClient) {
    cachedClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  }
  return cachedClient;
}

export async function fetchProtocolsFromSupabase(): Promise<Protocol[]> {
  const client = getSupabaseClient();
  if (!client) return [];

  const { data, error } = await client
    .from("protocols")
    .select("*")
    .order("title", { ascending: true });

  if (error) {
    throw new Error(`Erro ao carregar protocolos: ${error.message}`);
  }

  return (data ?? []) as Protocol[];
}

export async function fetchTemplatesFromSupabase(): Promise<ClinicalTemplate[]> {
  const client = getSupabaseClient();
  if (!client) return [];

  const { data, error } = await client
    .from("templates")
    .select("*")
    .order("is_custom", { ascending: false })
    .order("title", { ascending: true });

  if (error) {
    throw new Error(`Erro ao carregar modelos: ${error.message}`);
  }

  return (data ?? []) as ClinicalTemplate[];
}

export interface CreateTemplateInput {
  title: string;
  area: string;
  category: TemplateCategory;
  body: string;
  force_uppercase: boolean;
}

export async function createTemplateInSupabase(
  input: CreateTemplateInput,
): Promise<ClinicalTemplate> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      id: `local-${Date.now()}`,
      ...input,
      is_custom: true,
      created_at: new Date().toISOString(),
    };
  }

  const { data, error } = await client
    .from("templates")
    .insert({
      title: input.title,
      area: input.area,
      category: input.category,
      body: input.body,
      force_uppercase: input.force_uppercase,
      is_custom: true,
    })
    .select("*")
    .single();

  if (error) {
    throw new Error(`Erro ao salvar modelo: ${error.message}`);
  }

  return data as ClinicalTemplate;
}

export async function deleteTemplateInSupabase(id: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client || id.startsWith("local-")) return;

  const { error } = await client.from("templates").delete().eq("id", id);
  if (error) {
    throw new Error(`Erro ao excluir modelo: ${error.message}`);
  }
}

export async function invokeCleanTemplate(
  rawText: string,
  forceUppercase: boolean,
): Promise<string> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error(
      "Supabase não configurado. Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY para usar a IA.",
    );
  }

  const { data, error } = await client.functions.invoke<{
    cleaned_body?: string;
    error?: string;
  }>("clean-template", {
    body: {
      raw_text: rawText,
      force_uppercase: forceUppercase,
    },
  });

  if (error) {
    throw new Error(error.message || "Falha ao chamar função clean-template.");
  }
  if (!data?.cleaned_body) {
    throw new Error(data?.error || "Resposta inválida da função clean-template.");
  }

  return data.cleaned_body;
}

export async function invokeFillTemplate(params: {
  templateBody: string;
  notes: string;
  forceUppercase: boolean;
  keepNormalExam: boolean;
}): Promise<string> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error(
      "Supabase não configurado. Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY para usar a IA.",
    );
  }

  const { data, error } = await client.functions.invoke<{
    filled_body?: string;
    error?: string;
  }>("fill-template", {
    body: {
      template_body: params.templateBody,
      notes: params.notes,
      force_uppercase: params.forceUppercase,
      keep_normal_exam: params.keepNormalExam,
    },
  });

  if (error) {
    throw new Error(error.message || "Falha ao chamar função fill-template.");
  }
  if (!data?.filled_body) {
    throw new Error(data?.error || "Resposta inválida da função fill-template.");
  }

  return data.filled_body;
}
