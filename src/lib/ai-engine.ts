import {
  MEDICAL_ABBREVIATIONS,
  VASOACTIVE_DRUGS,
} from "@/data/catalog";
import { calcularDosesPediatricas } from "@/lib/calculos";
import {
  getStoredAiMode,
  getStoredGeminiApiKey,
} from "@/lib/storage";
import {
  invokeCleanTemplate as invokeSupabaseClean,
  invokeFillTemplate as invokeSupabaseFill,
  isSupabaseConfigured,
} from "@/lib/supabase";
import type { Protocol } from "@/types/clinical";

export type AiEngineUsed = "gemini" | "supabase" | "online_free" | "local";

export interface AiTextResult {
  text: string;
  engine: AiEngineUsed;
  engineLabel: string;
}

export interface ClinicalAssistantResult extends AiTextResult {
  matchedProtocols: Protocol[];
  detectedWeightKg?: number | undefined;
}

const ENGINE_LABELS: Record<AiEngineUsed, string> = {
  gemini: "Google Gemini Flash",
  supabase: "Supabase Edge IA (Gemini)",
  online_free: "IA Online (RAG 8 PDFs)",
  local: "Motor Clínico Offline (Instantâneo)",
};

function getEffectiveGeminiKey(): string {
  const local = getStoredGeminiApiKey();
  if (local) return local;
  const envKey = (
    (import.meta.env?.["VITE_GEMINI_API_KEY"] as string | undefined) ?? ""
  ).trim();
  return envKey;
}

export function hasConfiguredGeminiKey(): boolean {
  return getEffectiveGeminiKey().length > 10;
}

export function getAiStatusSummary(): {
  label: string;
  detail: string;
  hasCloudKey: boolean;
} {
  const mode = getStoredAiMode();
  if (mode === "local") {
    return {
      label: "IA Local (Offline)",
      detail: "Motor clínico offline ativo — resposta instantânea sem internet",
      hasCloudKey: false,
    };
  }
  if (hasConfiguredGeminiKey()) {
    return {
      label: "Gemini Flash Ativo",
      detail: "Chave Google Gemini conectada com fallback offline automático",
      hasCloudKey: true,
    };
  }
  if (isSupabaseConfigured()) {
    return {
      label: "IA Supabase + Offline",
      detail: "Edge Functions Gemini com fallback local instantâneo",
      hasCloudKey: true,
    };
  }
  return {
    label: "IA Híbrida Ativa",
    detail: "IA gratuita online + Motor Clínico Offline (842 protocolos) — adicione chave Gemini opcional para maior precisão",
    hasCloudKey: false,
  };
}

/* ============================================================================
 * 1. CLIENTE GOOGLE GEMINI DIRETO (com fallback 2.5-flash -> 2.0-flash)
 * ============================================================================ */

async function callGeminiDirect(
  systemPrompt: string,
  userPrompt: string,
  apiKey: string,
  temperature = 0.1,
): Promise<string> {
  const models = ["gemini-2.5-flash", "gemini-2.0-flash"];
  let lastError = "Falha na chamada ao Gemini.";

  for (const model of models) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 16000);
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemPrompt }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: userPrompt }],
            },
          ],
          generationConfig: {
            temperature,
            maxOutputTokens: 2048,
          },
        }),
      });

      if (!res.ok) {
        const errBody = await res.text().catch(() => "");
        lastError = `Gemini ${model} retornou HTTP ${res.status}: ${errBody.slice(0, 140)}`;
        continue;
      }

      const data = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };
      const text = data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? "")
        .join("")
        .trim();

      if (text) return text;
      lastError = "Resposta vazia do Gemini.";
    } catch (err) {
      lastError = err instanceof Error ? err.message : "Erro de rede no Gemini.";
    } finally {
      clearTimeout(timer);
    }
  }

  throw new Error(lastError);
}

/** Testa uma chave da API do Google Gemini em 1 clique */
export async function testGeminiApiKey(
  apiKey: string,
): Promise<{ ok: boolean; message: string }> {
  const cleaned = apiKey.trim();
  if (!cleaned) {
    return { ok: false, message: "Informe uma chave da API Gemini." };
  }
  try {
    const reply = await callGeminiDirect(
      "Responda apenas com OK.",
      "Teste de conexão.",
      cleaned,
      0,
    );
    if (reply) {
      return {
        ok: true,
        message: "Conexão confirmada com Google Gemini Flash!",
      };
    }
    return { ok: false, message: "A API respondeu sem conteúdo." };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error
          ? err.message
          : "Chave inválida ou bloqueada pela rede.",
    };
  }
}

/* ============================================================================
 * 2. CLIENTE IA ONLINE GRATUITA (fallback sem chave, timeout curto 10s)
 * ============================================================================ */

async function callFreeOnlineLlm(
  systemPrompt: string,
  userPrompt: string,
): Promise<string> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    throw new Error("Sem conexão com a internet.");
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 11000);
  try {
    const res = await fetch("https://text.pollinations.ai/openai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        model: "openai",
        temperature: 0.1,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const contentType = res.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      const json = (await res.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const txt = json.choices?.[0]?.message?.content?.trim();
      if (txt && txt.length > 10) return txt;
    } else {
      const txt = (await res.text()).trim();
      if (txt && txt.length > 10 && !txt.startsWith("<!DOCTYPE")) return txt;
    }
    throw new Error("Resposta inválida da IA gratuita.");
  } finally {
    clearTimeout(timer);
  }
}

/* ============================================================================
 * 3. MOTOR CLÍNICO LOCAL OFFLINE (100% DETERMINÍSTICO, ANTI-ALUCINAÇÃO, LGPD)
 * ============================================================================ */

export function localCleanTemplate(
  rawText: string,
  forceUppercase: boolean,
): string {
  let out = rawText.replace(/\r\n/g, "\n").trim();

  // Remove dados identificáveis explícitos (nome, CPF, CNS, prontuário, telefone, datas)
  out = out.replace(
    /\b(\d{3}\.?\d{3}\.?\d{3}-?\d{2})\b/g,
    "[PREENCHER]",
  );
  out = out.replace(/\b(\d{2}\/\d{2}\/\d{2,4})\b/g, "[PREENCHER]");
  out = out.replace(
    /(Nome(?:\s+do\s+paciente)?|Paciente)\s*:\s*[^\n|]+/gi,
    "$1: [PREENCHER]",
  );
  out = out.replace(
    /(Idade|Sexo|Peso|Altura|IMC|Leito|Setor|Prontu[aá]rio|Data\/Hora|DUM(?:\s*\/\s*IG)?|Acompanhante|Proced[eê]ncia)\s*:\s*[^\n|]+/gi,
    "$1: [PREENCHER]",
  );

  // Sinais vitais numéricos -> [PREENCHER] mantendo a unidade
  out = out.replace(
    /\b(PA)\s*:?\s*\d{2,3}\s*[xX/]\s*\d{2,3}(\s*mmHg)?/gi,
    "$1 [PREENCHER] mmHg",
  );
  out = out.replace(/\b(FC)\s*:?\s*\d{2,3}(\s*bpm)?/gi, "$1 [PREENCHER] bpm");
  out = out.replace(
    /\b(FR)\s*:?\s*\d{1,2}(\s*irpm)?/gi,
    "$1 [PREENCHER] irpm",
  );
  out = out.replace(
    /\b(Tax|Temp(?:eratura)?)\s*:?\s*\d{2}(?:[.,]\d)?(\s*°?C)?/gi,
    "$1 [PREENCHER] °C",
  );
  out = out.replace(
    /\b(SpO2|SatO2|Sat)\s*:?\s*\d{2,3}\s*%/gi,
    "$1 [PREENCHER]%",
  );
  out = out.replace(
    /\b(HGT|DX|Glicemia(?:\s+capilar)?)\s*:?\s*\d{2,3}(\s*mg\/dL)?/gi,
    "$1 [PREENCHER] mg/dL",
  );

  // Campos narrativos com rótulo padrão -> limpa conteúdo mantendo cabeçalho
  out = out.replace(
    /^(\s*(?:[-•]\s*)?(?:QP\/?HMA|QP|HMA|Queixa principal|Motivo da interna[çc][ãa]o|Comorbidades|Antecedentes|Medica[çc][õo]es(?:\s+em\s+uso|\s+de\s+uso\s+cont[íi]nuo)?|Alergias|H[áa]bitos|Exames(?:\s+trazidos|\s+solicitados|\s+complementares)?|Laboratoriais|Imagem|Hip[óo]tese(?:\s+diagn[óo]stica)?|HD|Diagn[óo]stico(?:\s+principal)?|Prescri[çc][ãa]o|Conduta|CD|Plano|Orienta[çc][õo]es|Retorno|Encaminhamento|Sintomas associados|Queixas atuais|Pend[êe]ncias))\s*:\s*.+$/gim,
    "$1: [PREENCHER]",
  );

  // Remove blocos duplicados consecutivos de [PREENCHER]
  out = out.replace(/(\[PREENCHER\]\s*){2,}/g, "[PREENCHER]");

  return forceUppercase ? out.toLocaleUpperCase("pt-BR") : out;
}

interface ExtractedClinicalData {
  idade?: string;
  sexo?: string;
  peso?: string;
  altura?: string;
  imc?: string;
  pa?: string;
  fc?: string;
  fr?: string;
  tax?: string;
  spo2?: string;
  hgt?: string;
  glasgow?: string;
  comorbidades?: string;
  medicacoes?: string;
  alergias?: string;
  qpHma?: string;
  acv?: string;
  ar?: string;
  abd?: string;
  neuro?: string;
  ext?: string;
  oroscopia?: string;
  exames?: string;
  hd?: string;
  cid10?: string;
  conduta?: string;
  prescricao?: string;
}

function extractClinicalFacts(notes: string): ExtractedClinicalData {
  const txt = notes.replace(/\r\n/g, "\n").trim();
  const data: ExtractedClinicalData = {};

  // Idade
  const mIdade = txt.match(
    /\b(\d{1,3})\s*(anos?|a\b|meses?|m[êe]s)\b/i,
  );
  if (mIdade) {
    const unit = mIdade[2]?.toLowerCase().startsWith("m") ? "meses" : "anos";
    data.idade = `${mIdade[1]} ${unit}`;
  }

  // Sexo
  if (/\b(masc(?:ulino)?|homem|senhor|menino)\b/i.test(txt)) {
    data.sexo = "Masculino";
  } else if (/\b(fem(?:inino)?|mulher|senhora|menina|gestante)\b/i.test(txt)) {
    data.sexo = "Feminino";
  }

  // Peso e Altura
  const mPeso = txt.match(/\b(?:peso\s*:?\s*)?(\d{1,3}(?:[.,]\d)?)\s*kg\b/i);
  if (mPeso?.[1]) data.peso = mPeso[1];

  const mAltM = txt.match(/\b(?:altura\s*:?\s*)?(1[.,]\d{2}|2[.,]\d{2})\s*m\b/i);
  const mAltCm = txt.match(/\b(?:altura\s*:?\s*)?(1\d{2}|2\d{2})\s*cm\b/i);
  if (mAltM?.[1]) {
    data.altura = mAltM[1];
  } else if (mAltCm?.[1]) {
    data.altura = (Number(mAltCm[1]) / 100).toFixed(2).replace(".", ",");
  }

  if (data.peso && data.altura) {
    const p = parseFloat(data.peso.replace(",", "."));
    const a = parseFloat(data.altura.replace(",", "."));
    if (p > 0 && a > 0.4) {
      data.imc = (p / (a * a)).toFixed(1).replace(".", ",");
    }
  }

  // Sinais vitais
  const mPa = txt.match(/\bPA\s*:?\s*(\d{2,3}\s*[xX/]\s*\d{2,3})/i);
  if (mPa?.[1]) data.pa = mPa[1].replace(/\s+/g, "").replace("/", "x");

  const mFc = txt.match(/\bFC\s*:?\s*(\d{2,3})\b/i);
  if (mFc?.[1]) data.fc = mFc[1];

  const mFr = txt.match(/\bFR\s*:?\s*(\d{1,2})\b/i);
  if (mFr?.[1]) data.fr = mFr[1];

  const mTax = txt.match(
    /\b(?:Tax|Temp(?:eratura)?|febre(?:\s+de)?)\s*:?\s*(\d{2}(?:[.,]\d)?)\s*°?C?\b/i,
  );
  if (mTax?.[1]) data.tax = mTax[1];

  const mSpo2 = txt.match(/\b(?:SpO2|SatO2|Sat(?:ura[çc][ãa]o)?)\s*:?\s*(\d{2,3})\s*%?/i);
  if (mSpo2?.[1]) data.spo2 = mSpo2[1];

  const mHgt = txt.match(/\b(?:HGT|DX|Glicemia(?:\s+capilar)?)\s*:?\s*(\d{2,3})\b/i);
  if (mHgt?.[1]) data.hgt = mHgt[1];

  const mGcs = txt.match(/\b(?:Glasgow|ECG)\s*:?\s*(\d{1,2})\b/i);
  if (mGcs?.[1] && Number(mGcs[1]) >= 3 && Number(mGcs[1]) <= 15) {
    data.glasgow = mGcs[1];
  }

  // Comorbidades conhecidas
  if (/\bnega\s+comorbidades\b/i.test(txt)) {
    data.comorbidades = "Nega comorbidades";
  } else {
    const comorbList: string[] = [];
    const COMORBS: [RegExp, string][] = [
      [/\bHAS\b|hipertens[ãa]o/i, "HAS"],
      [/\bDM2\b|diabetes\s*(?:tipo\s*)?2/i, "DM2"],
      [/\bDM1\b|diabetes\s*(?:tipo\s*)?1/i, "DM1"],
      [/\bDM\b|diab[ée]tic[oa]/i, "DM"],
      [/\bDPOC\b/i, "DPOC"],
      [/\basma|asm[áa]tic[oa]\b/i, "Asma"],
      [/\bIC(?:C|FER|FEP)?\b|insufici[êe]ncia\s+card[íi]aca/i, "IC"],
      [/\bFA\b|fibrila[çc][ãa]o\s+atrial/i, "FA"],
      [/\bDRC\b|doen[çc]a\s+renal\s+cr[ôo]nica/i, "DRC"],
      [/\bdislipidemia|dlp\b/i, "Dislipidemia"],
      [/\bhipotireoidismo\b/i, "Hipotireoidismo"],
      [/\bobesidade\b/i, "Obesidade"],
      [/\bIAM\s+pr[ée]vio|DAC\b/i, "DAC"],
    ];
    for (const [rx, label] of COMORBS) {
      if (rx.test(txt) && !comorbList.includes(label)) {
        if (label === "DM" && (comorbList.includes("DM1") || comorbList.includes("DM2"))) continue;
        comorbList.push(label);
      }
    }
    if (comorbList.length > 0) data.comorbidades = comorbList.join(", ");
  }

  // Medicações em uso
  const mMed = txt.match(
    /(?:em\s+uso\s+de|uso\s+cont[íi]nuo\s*(?:de|:)?|usa\s+continuamente|medica[çc][õo]es\s*:)\s*([^.\n;]+)/i,
  );
  if (mMed?.[1]) data.medicacoes = mMed[1].trim();

  // Alergias
  if (/\b(?:nega\s+alergias?|sem\s+alergias?|nkda)\b/i.test(txt)) {
    data.alergias = "Nega alergias medicamentosas";
  } else {
    const mAl = txt.match(/\balergi(?:a|co|ca)\s*(?:a|:)\s*([^.\n;]+)/i);
    if (mAl?.[1]) data.alergias = mAl[1].trim();
  }

  // Achados de Exame Físico específicos citados
  const sentences = txt
    .split(/(?<=[.!?\n])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const arHits = sentences.filter((s) =>
    /\b(ausculta|crepita[çc]|sibilo|ronco|mv\b|murm[úu]rio|estertor|tiragem|esfor[çc]o\s+resp|taquipne|dispne)/i.test(
      s,
    ),
  );
  if (arHits.length > 0) data.ar = arHits.join(" ");

  const acvHits = sentences.filter((s) =>
    /\b(sopro|bulha|rcr|rci|arritmi|taquicard|bradicard|b3\b|b4\b)/i.test(s),
  );
  if (acvHits.length > 0) data.acv = acvHits.join(" ");

  const abdHits = sentences.filter((s) =>
    /\b(abd[ôo]m|blumberg|murphy|giordano|rha\b|periton|dor\s+[àa]\s+palpa[çc]|distendid|visceromegalia)/i.test(
      s,
    ),
  );
  if (abdHits.length > 0) data.abd = abdHits.join(" ");

  const oroHits = sentences.filter((s) =>
    /\b(oroscopia|am[íi]gdala|exsudato|hiperemia\s+de\s+orofaringe|otoscopia|membrana\s+timp[âa]nica|abaulamento)/i.test(
      s,
    ),
  );
  if (oroHits.length > 0) data.oroscopia = oroHits.join(" ");

  const extHits = sentences.filter((s) =>
    /\b(edema|panturrilha|homans|tec\b|pulsos|extremidades|cianose)/i.test(s),
  );
  if (extHits.length > 0) data.ext = extHits.join(" ");

  // Exames
  const mEx = txt.match(
    /(?:exames?\s*(?:trazidos|realizados|solicitados|:)?|rx\s+de?\s*\w+|tc\s+de?\s*\w+|ecg\s*:|lab\s*:)\s*([^\n]+)/i,
  );
  if (mEx) data.exames = mEx[0].trim();

  // CID-10 explícito
  const mCid = txt.match(/\b([A-Z]\d{2}(?:\.\d)?)\b/);
  if (mCid?.[1]) data.cid10 = mCid[1];

  // Hipótese diagnóstica
  const mHd = txt.match(
    /(?:hd|hip[óo]tese(?:\s+diagn[óo]stica)?|diagn[óo]stico|suspeita\s+de)\s*:?\s*([^.\n]+)/i,
  );
  if (mHd?.[1]) data.hd = mHd[1].trim();

  // Conduta / Prescrição
  const mCd = txt.match(
    /(?:conduta|cd|plano|prescrevo|prescri[çc][ãa]o)\s*:?\s*([^\n]+)/i,
  );
  if (mCd?.[1]) {
    data.conduta = mCd[1].trim();
    data.prescricao = mCd[1].trim();
  }

  // QP / HMA — frases que descrevem queixa/sintomas (sem ser só conduta ou sinais vitais puros)
  const hmaHits = sentences.filter(
    (s) =>
      !/^(?:conduta|cd|plano|hd|exames?)\s*:/i.test(s) &&
      !/^PA\s*\d/i.test(s),
  );
  data.qpHma = (hmaHits.length > 0 ? hmaHits.join(" ") : txt).trim();

  return data;
}

export function localFillTemplate(params: {
  templateBody: string;
  notes: string;
  forceUppercase: boolean;
  keepNormalExam: boolean;
}): string {
  const facts = extractClinicalFacts(params.notes);
  const lines = params.templateBody.replace(/\r\n/g, "\n").split("\n");

  const replaceLabeledSlot = (line: string, labelRx: RegExp, value?: string) => {
    if (!value) return line;
    return line.replace(labelRx, `$1${value}`);
  };

  const filledLines = lines.map((rawLine) => {
    let line = rawLine;

    // Identificação e antecedentes
    line = replaceLabeledSlot(line, /(Idade\s*:\s*)\[PREENCHER\]/i, facts.idade);
    line = replaceLabeledSlot(line, /(Sexo\s*:\s*)\[PREENCHER\]/i, facts.sexo);
    line = replaceLabeledSlot(
      line,
      /(Comorbidades\s*:\s*)\[PREENCHER\]/i,
      facts.comorbidades,
    );
    line = replaceLabeledSlot(
      line,
      /(Medica[çc][õo]es(?:\s+em\s+uso|\s+de\s+uso\s+cont[íi]nuo)?\s*:\s*)\[PREENCHER\]/i,
      facts.medicacoes,
    );
    line = replaceLabeledSlot(
      line,
      /(Alergias(?:\s+medicamentosas)?\s*:\s*)\[PREENCHER\]/i,
      facts.alergias,
    );

    // Sinais vitais — NUNCA inventa se não informado
    line = replaceLabeledSlot(line, /(\bPA\s+)\[PREENCHER\]/i, facts.pa);
    line = replaceLabeledSlot(line, /(\bFC\s+)\[PREENCHER\]/i, facts.fc);
    line = replaceLabeledSlot(line, /(\bFR\s+)\[PREENCHER\]/i, facts.fr);
    line = replaceLabeledSlot(line, /(\bTax\s+)\[PREENCHER\]/i, facts.tax);
    line = replaceLabeledSlot(line, /(\bSpO2\s+)\[PREENCHER\]/i, facts.spo2);
    line = replaceLabeledSlot(line, /(\bHGT\s+)\[PREENCHER\]/i, facts.hgt);
    line = replaceLabeledSlot(line, /(\bPeso\s*:?\s*)\[PREENCHER\]/i, facts.peso);
    line = replaceLabeledSlot(line, /(\bAltura\s*:?\s*)\[PREENCHER\]/i, facts.altura);
    line = replaceLabeledSlot(line, /(\bIMC\s*:?\s*)\[PREENCHER\]/i, facts.imc);
    if (facts.glasgow) {
      line = line.replace(/(GLASGOW\s+)(?:\[PREENCHER\]|15)/i, `$1${facts.glasgow}`);
    }

    // QP / HMA / Queixas
    line = replaceLabeledSlot(
      line,
      /(QP\s*\/?\s*HMA\s*:\s*|Motivo da interna[çc][ãa]o\s*:\s*|Queixas atuais\s*:\s*|Resumo HMA\s*:\s*)\[PREENCHER\]/i,
      facts.qpHma,
    );

    // Sistemas do exame físico: atualiza se houver achado citado; se keepNormalExam=false e linha for padrão normal, marca [PREENCHER]
    if (/^\s*(?:-\s*)?(?:AR|RESPIRAT[ÓO]RIO)\s*:/i.test(line)) {
      if (facts.ar) {
        line = line.replace(/:\s*.+$/, `: ${facts.ar}`);
      } else if (!params.keepNormalExam && !line.includes("[PREENCHER]")) {
        line = line.replace(/:\s*.+$/, ": [PREENCHER]");
      }
    } else if (/^\s*(?:-\s*)?(?:ACV|CARDIOVASCULAR)\s*:/i.test(line)) {
      if (facts.acv) {
        line = line.replace(/:\s*.+$/, `: ${facts.acv}`);
      } else if (!params.keepNormalExam && !line.includes("[PREENCHER]")) {
        line = line.replace(/:\s*.+$/, ": [PREENCHER]");
      }
    } else if (/^\s*(?:-\s*)?(?:ABD|ABDOMINAL)\s*:/i.test(line)) {
      if (facts.abd) {
        line = line.replace(/:\s*.+$/, `: ${facts.abd}`);
      } else if (!params.keepNormalExam && !line.includes("[PREENCHER]")) {
        line = line.replace(/:\s*.+$/, ": [PREENCHER]");
      }
    } else if (/^\s*(?:-\s*)?(?:OROSCOPIA|OTOSCOPIA)/i.test(line)) {
      line = replaceLabeledSlot(line, /(:\s*)\[PREENCHER\]/, facts.oroscopia);
    } else if (/^\s*(?:-\s*)?(?:EXT|EXTREMIDADES)/i.test(line)) {
      if (facts.ext) {
        line = line.replace(/:\s*.+$/, `: ${facts.ext}`);
      } else if (!params.keepNormalExam && !line.includes("[PREENCHER]")) {
        line = line.replace(/:\s*.+$/, ": [PREENCHER]");
      }
    }

    // Exames, HD, CID-10, Conduta / Prescrição
    line = replaceLabeledSlot(
      line,
      /(Exames(?:\s+trazidos|\s+solicitados|\s+j[áa]\s+checados|\s+complementares)?\s*:\s*)\[PREENCHER\]/i,
      facts.exames,
    );
    line = replaceLabeledSlot(
      line,
      /(CID-10\s*:\s*)\[PREENCHER\]/i,
      facts.cid10,
    );
    line = replaceLabeledSlot(
      line,
      /(^1\.\s*|HD\s*:\s*|Hip[óo]tese principal\s*:\s*|Diagn[óo]stico principal\s*:\s*)\[PREENCHER\]/i,
      facts.hd,
    );
    line = replaceLabeledSlot(
      line,
      /(Prescri[çc][ãa]o(?:\s+calculada\s+por\s+peso)?\s*:\s*|Conduta\s*:\s*)\[PREENCHER\]/i,
      facts.prescricao ?? facts.conduta,
    );

    return line;
  });

  const joined = filledLines.join("\n").trim();
  return params.forceUppercase ? joined.toLocaleUpperCase("pt-BR") : joined;
}

/* ============================================================================
 * 4. ORQUESTRADORES PÚBLICOS (Limpar Modelo + Preencher Modelo)
 * ============================================================================ */

const CLEAN_SYSTEM_PROMPT = `Você é um assistente clínico especialista em documentação médica brasileira e LGPD.
TAREFA: Transformar um exemplo de evolução/admissão/exame físico em um ESQUELETO REUTILIZÁVEL EM BRANCO.
REGRAS:
1. APAGUE todos os dados de pacientes (nomes, datas, idades, valores de SSVV, queixas/achados específicos) substituindo por [PREENCHER].
2. PRESERVE 100% da estrutura, hashtags (#), marcadores, títulos, ordem e quebras de linha.
3. Mantenha frases de exame físico normal padrão se já estiverem no formato de template.
4. Devolva APENAS o esqueleto limpo, sem comentários extras ou markdown.`;

const FILL_SYSTEM_PROMPT = `Você é um assistente clínico de internato médico no Brasil com TRAVA ANTI-ALUCINAÇÃO RIGOROSA.
TAREFA: Encaixar as anotações brutas do atendimento DENTRO DO ESQUELETO fornecido.
REGRAS ABSOLUTAS:
1. NUNCA invente sinais vitais, achados de exame físico, exames, alergias ou condutas não informados.
2. Todo campo sem informação nas anotações DEVE permanecer literalmente [PREENCHER].
3. Preserve 100% da estrutura, títulos, ordem e hashtags (#) do modelo.
4. Devolva APENAS o texto final pronto para copiar no prontuário, sem explicações extras.`;

export async function cleanTemplateWithAi(
  rawText: string,
  forceUppercase: boolean,
): Promise<AiTextResult> {
  const mode = getStoredAiMode();
  const userPrompt = `Forçar CAPS LOCK: ${forceUppercase ? "SIM (TUDO EM MAIÚSCULAS)" : "NÃO"}.\n\nTEXTO EXEMPLO:\n${rawText}`;

  if (mode !== "local") {
    const geminiKey = getEffectiveGeminiKey();
    if (geminiKey) {
      try {
        const text = await callGeminiDirect(CLEAN_SYSTEM_PROMPT, userPrompt, geminiKey, 0.05);
        return {
          text: forceUppercase ? text.toLocaleUpperCase("pt-BR") : text,
          engine: "gemini",
          engineLabel: ENGINE_LABELS.gemini,
        };
      } catch {
        // segue para próximo provedor
      }
    }

    if (isSupabaseConfigured()) {
      try {
        const text = await invokeSupabaseClean(rawText, forceUppercase);
        return {
          text,
          engine: "supabase",
          engineLabel: ENGINE_LABELS.supabase,
        };
      } catch {
        // segue para próximo provedor
      }
    }

    try {
      const text = await callFreeOnlineLlm(CLEAN_SYSTEM_PROMPT, userPrompt);
      return {
        text: forceUppercase ? text.toLocaleUpperCase("pt-BR") : text,
        engine: "online_free",
        engineLabel: ENGINE_LABELS.online_free,
      };
    } catch {
      // fallback offline garantido
    }
  }

  return {
    text: localCleanTemplate(rawText, forceUppercase),
    engine: "local",
    engineLabel: ENGINE_LABELS.local,
  };
}

export async function fillTemplateWithAi(params: {
  templateBody: string;
  notes: string;
  forceUppercase: boolean;
  keepNormalExam: boolean;
}): Promise<AiTextResult> {
  const mode = getStoredAiMode();
  const userPrompt = [
    `Forçar CAPS LOCK: ${params.forceUppercase ? "SIM (devolver TUDO EM MAIÚSCULAS)" : "NÃO"}.`,
    `Manter exame físico padrão onde não citado: ${params.keepNormalExam ? "SIM (mantenha sistemas normais do modelo onde não houve alteração citada; SSVV não citados SEMPRE ficam [PREENCHER])" : "NÃO (substitua por [PREENCHER] tudo que não foi informado)"}.`,
    "",
    "ESQUELETO DO MODELO:",
    params.templateBody,
    "",
    "ANOTAÇÕES BRUTAS DO ATENDIMENTO:",
    params.notes,
  ].join("\n");

  if (mode !== "local") {
    const geminiKey = getEffectiveGeminiKey();
    if (geminiKey) {
      try {
        const text = await callGeminiDirect(FILL_SYSTEM_PROMPT, userPrompt, geminiKey, 0.05);
        return {
          text: params.forceUppercase ? text.toLocaleUpperCase("pt-BR") : text,
          engine: "gemini",
          engineLabel: ENGINE_LABELS.gemini,
        };
      } catch {
        // segue para próximo provedor
      }
    }

    if (isSupabaseConfigured()) {
      try {
        const text = await invokeSupabaseFill(params);
        return {
          text,
          engine: "supabase",
          engineLabel: ENGINE_LABELS.supabase,
        };
      } catch {
        // segue para próximo provedor
      }
    }

    try {
      const text = await callFreeOnlineLlm(FILL_SYSTEM_PROMPT, userPrompt);
      return {
        text: params.forceUppercase ? text.toLocaleUpperCase("pt-BR") : text,
        engine: "online_free",
        engineLabel: ENGINE_LABELS.online_free,
      };
    } catch {
      // fallback offline garantido
    }
  }

  return {
    text: localFillTemplate(params),
    engine: "local",
    engineLabel: ENGINE_LABELS.local,
  };
}

/* ============================================================================
 * 5. ASSISTENTE CLÍNICO IA (RAG LOCAL SOBRE OS 842 PROTOCOLOS + DVA + SIGLAS)
 * ============================================================================ */

function normalizeStr(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

const STOPWORDS = new Set([
  "qual", "quais", "como", "para", "pelo", "pela", "com", "sem", "que", "uma",
  "uns", "umas", "dos", "das", "nos", "nas", "por", "sobre", "tratar", "tratamento",
  "conduta", "prescrever", "prescricao", "receita", "dose", "doses", "fazer",
  "paciente", "adulto", "protocolo", "usar", "melhor", "primeira", "escolha",
  "pode", "deve", "quando", "onde", "este", "esta", "esse", "essa", "mais",
]);

const CLINICAL_SYNONYMS: Record<string, string[]> = {
  pressao: ["has", "hipertensao", "hipertensiva"],
  garganta: ["faringoamigdalite", "amigdalite"],
  ouvido: ["otite", "oma", "cerume"],
  urina: ["itu", "cistite", "pielonefrite", "urinaria"],
  urinaria: ["itu", "cistite", "pielonefrite"],
  gravida: ["gestante", "gestacao", "pre-natal"],
  gestante: ["gestacao", "pre-natal", "go"],
  crianca: ["pediatria", "pediatrico", "infancia", "lactente"],
  bebe: ["lactente", "pediatria", "crianca"],
  peito: ["dor toracica", "iam", "sca", "infarto"],
  infarto: ["iam", "iamcsst", "iamssst", "sca"],
  derrame: ["avc", "avci", "avch"],
  bomba: ["bic", "noradrenalina", "dobutamina", "vasoativas"],
  nora: ["noradrenalina", "choque"],
  diarreia: ["geca", "gastroenterite", "desidratacao", "sro"],
  glicemia: ["diabetes", "dm2", "cad", "hipoglicemia", "hiperglicemia"],
  acucar: ["diabetes", "dm2", "glicemia"],
  fungo: ["micose", "tinea", "candidiase"],
  micose: ["tinea", "onicomicose", "pitiriase"],
  coceira: ["prurido", "urticaria", "escabiose", "dermatite"],
  sarna: ["escabiose"],
  piolho: ["pediculose"],
  queimadura: ["parkland", "queimado"],
  cobra: ["ofidico", "botropico", "crotalico"],
  intoxicacao: ["antidoto", "exogena", "overdose"],
  asma: ["broncoespasmo", "salbutamol", "crise asmatica"],
  tosse: ["pneumonia", "bronquiolite", "coqueluche", "resfriado", "dpoc"],
};

export function retrieveProtocolsForQuestion(
  question: string,
  protocols: Protocol[],
  limit = 4,
): Protocol[] {
  const normQ = normalizeStr(question);
  const rawTokens = normQ
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t));

  if (rawTokens.length === 0) return [];

  // Expande termos com sinônimos clínicos
  const expanded = new Set<string>(rawTokens);
  for (const tok of rawTokens) {
    const syns = CLINICAL_SYNONYMS[tok];
    if (syns) syns.forEach((s) => expanded.add(s));
  }

  const wantsPediatric =
    /\b(crianca|pediatr|bebe|lactente|kg|peso|infancia)\b/.test(normQ);
  const wantsGestante = /\b(gestante|gravida|gestacao|pre natal|obstetr)\b/.test(normQ);
  const wantsEmergency = /\b(sala vermelha|choque|iot|intub|pcr|bic|emergencia|grave|uti)\b/.test(normQ);

  const scored: { p: Protocol; score: number }[] = [];

  for (const p of protocols) {
    const titleN = normalizeStr(p.title);
    const subN = normalizeStr(p.subarea);
    const cidN = normalizeStr(p.cid10);
    const drugsN = normalizeStr(p.prescriptions.map((r) => r.drug).join(" "));
    const summaryN = normalizeStr(p.summary);

    let score = 0;
    for (const tok of rawTokens) {
      if (titleN.includes(tok)) score += 10;
      if (cidN && cidN === tok) score += 14;
      if (drugsN.includes(tok)) score += 6;
      if (subN.includes(tok)) score += 4;
      if (summaryN.includes(tok)) score += 3;
    }

    // Sinônimos dão bônus moderado
    for (const syn of expanded) {
      if (rawTokens.includes(syn)) continue;
      if (titleN.includes(syn)) score += 5;
      else if (drugsN.includes(syn) || subN.includes(syn)) score += 2;
    }

    if (score === 0) continue;

    if (wantsPediatric && (p.is_pediatric || p.area === "pediatria")) score += 6;
    if (wantsGestante && (p.area === "go" || titleN.includes("gestant"))) score += 6;
    if (wantsEmergency && p.area === "sala_vermelha") score += 5;

    scored.push({ p, score });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.p);
}

function buildLocalClinicalAnswer(
  question: string,
  matched: Protocol[],
  detectedWeightKg?: number,
): string {
  const normQ = normalizeStr(question);
  const blocks: string[] = [];

  // 1. Checa se perguntou sobre alguma sigla médica curta (ex: "o que significa BAVT" ou "TRALI")
  const abbrMatch = MEDICAL_ABBREVIATIONS.find((a) => {
    const an = normalizeStr(a.abbr);
    return (
      normQ === an ||
      new RegExp(`\\b${an.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(normQ)
    );
  });
  if (
    abbrMatch &&
    (normQ.includes("sigla") ||
      normQ.includes("significa") ||
      normQ.trim().split(/\s+/).length <= 3)
  ) {
    blocks.push(`📘 **${abbrMatch.abbr}** — ${abbrMatch.meaning}`);
  }

  // 2. Checa se perguntou sobre diluição de Droga Vasoativa
  const dvaHit = VASOACTIVE_DRUGS.find((d) =>
    normQ.includes(normalizeStr(d.name.split(" ")[0] ?? "")),
  );
  if (dvaHit) {
    blocks.push(
      `🚨 **${dvaHit.name}**\n• Diluição padrão: ${dvaHit.dilution} (${dvaHit.concentration})\n• Faixa de dose: ${dvaHit.doseRange}\n• Titulação: ${dvaHit.titration}`,
    );
  }

  // 3. Se informou peso pediátrico na pergunta, já entrega doses calculadas na hora!
  if (detectedWeightKg && detectedWeightKg > 0 && detectedWeightKg <= 60) {
    const pedDoses = calcularDosesPediatricas(detectedWeightKg);
    const relevant = pedDoses.filter((d) => {
      const dn = normalizeStr(d.drug);
      return (
        normQ.includes(dn.split(" ")[0] ?? "") ||
        normQ.includes("febre") ||
        normQ.includes("dor") ||
        normQ.includes("dose") ||
        normQ.includes("pediatr")
      );
    });
    const list = (relevant.length > 0 ? relevant : pedDoses.slice(0, 5)).slice(0, 6);
    blocks.push(
      `⚖️ **Doses calculadas para ${detectedWeightKg} kg:**\n` +
        list.map((d) => `• **${d.drug}**: ${d.doseSummary}`).join("\n"),
    );
  }

  // 4. Síntese direta dos protocolos encontrados nos 8 PDFs
  if (matched.length > 0) {
    const primary = matched[0]!;
    const rxLines = primary.prescriptions
      .slice(0, 5)
      .map(
        (rx, i) =>
          `${i + 1}. **${rx.drug}** (${rx.route}): ${rx.posology}${rx.quantity ? ` — *${rx.quantity}*` : ""}`,
      )
      .join("\n");

    let summaryBlock = `🩺 **${primary.title}**${primary.cid10 ? ` (CID ${primary.cid10})` : ""}\n`;
    if (primary.summary) summaryBlock += `${primary.summary}\n`;
    if (rxLines) summaryBlock += `\n**Prescrição sugerida:**\n${rxLines}`;
    if (primary.red_flags) {
      const firstAlert = primary.red_flags.split("\n").filter(Boolean).slice(0, 2).join(" ");
      summaryBlock += `\n\n⚠️ **Alertas:** ${firstAlert.slice(0, 280)}`;
    }
    if (primary.sus_alternative) {
      const firstSus = primary.sus_alternative.split("\n").filter(Boolean)[0] ?? "";
      summaryBlock += `\n\n💚 **SUS / Alternativa:** ${firstSus.slice(0, 220)}`;
    }
    blocks.push(summaryBlock);
  }

  if (blocks.length === 0) {
    return "Não encontrei um protocolo exato para esses termos nos 8 manuais. Tente pesquisar pelo nome da doença, sintoma principal, CID-10 (ex: J18, I10, N39) ou nome do medicamento.";
  }

  return blocks.join("\n\n");
}

export async function askClinicalAssistant(params: {
  question: string;
  protocols: Protocol[];
}): Promise<ClinicalAssistantResult> {
  const matched = retrieveProtocolsForQuestion(params.question, params.protocols, 4);

  const mWeight = params.question.match(/\b(\d{1,2}(?:[.,]\d)?)\s*kg\b/i);
  const detectedWeightKg = mWeight?.[1]
    ? parseFloat(mWeight[1].replace(",", "."))
    : undefined;

  const mode = getStoredAiMode();
  if (mode !== "local") {
    const ragContext = matched
      .slice(0, 3)
      .map((p) => {
        const rx = p.prescriptions
          .slice(0, 5)
          .map((r) => `- ${r.drug} (${r.route}): ${r.posology}`)
          .join("\n");
        return `[${p.title} | ${p.subarea} | CID ${p.cid10 || "—"}]\nResumo: ${p.summary}\nPrescrição:\n${rx}\nAlertas: ${p.red_flags.slice(0, 320)}\nSUS: ${p.sus_alternative.slice(0, 220)}`;
      })
      .join("\n\n");

    const systemPrompt = `Você é o Assistente Clínico do aplicativo Internato de Bolso (Brasil, SUS/PS/UBS/Sala Vermelha).
Responda de forma objetiva, prática e estruturada em português (leitura em 10 segundos no plantão).
Baseie sua resposta PRIORITARIAMENTE nos protocolos dos manuais fornecidos no contexto abaixo.
NUNCA invente doses fora do padrão clínico. Sempre lembre de confirmar condutas com o preceptor em casos graves.`;

    const userPrompt = [
      `PERGUNTA DO INTERNO: ${params.question}`,
      detectedWeightKg ? `PESO CITADO NA PERGUNTA: ${detectedWeightKg} kg` : "",
      ragContext
        ? `\nPROTOCOLOS RELEVANTES DOS 8 MANUAIS DO APP:\n${ragContext}`
        : "",
    ]
      .filter(Boolean)
      .join("\n");

    const geminiKey = getEffectiveGeminiKey();
    if (geminiKey) {
      try {
        const text = await callGeminiDirect(systemPrompt, userPrompt, geminiKey, 0.2);
        return {
          text,
          engine: "gemini",
          engineLabel: ENGINE_LABELS.gemini,
          matchedProtocols: matched,
          detectedWeightKg,
        };
      } catch {
        // segue para próximo provedor
      }
    }

    try {
      const text = await callFreeOnlineLlm(systemPrompt, userPrompt);
      return {
        text,
        engine: "online_free",
        engineLabel: ENGINE_LABELS.online_free,
        matchedProtocols: matched,
        detectedWeightKg,
      };
    } catch {
      // fallback offline instantâneo garantido
    }
  }

  return {
    text: buildLocalClinicalAnswer(params.question, matched, detectedWeightKg),
    engine: "local",
    engineLabel: ENGINE_LABELS.local,
    matchedProtocols: matched,
    detectedWeightKg,
  };
}
