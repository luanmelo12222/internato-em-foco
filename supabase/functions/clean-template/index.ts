// Supabase Edge Function: clean-template
// Remove 100% dos dados de paciente de um exemplo colado, devolvendo apenas
// o esqueleto reutilizável com placeholders [PREENCHER], preservando estrutura,
// hashtags, espaçamentos e opção de CAPS LOCK.

import { corsHeaders, jsonResponse } from "../_shared/cors.ts";

interface CleanTemplateRequest {
  raw_text?: string;
  force_uppercase?: boolean;
}

const GEMINI_MODEL = Deno.env.get("GEMINI_MODEL") || "gemini-2.5-flash";

const SYSTEM_INSTRUCTION = `Você é um assistente especialista em padronização de prontuários médicos brasileiros para estudantes de medicina no internato.

SUA TAREFA:
Receber um exemplo de evolução, admissão, SOAP, exame físico, prescrição ou passagem de caso e transformá-lo em um ESQUELETO REUTILIZÁVEL EM BRANCO (LGPD 100% seguro).

REGRAS OBRIGATÓRIAS:
1. APAGUE TODOS os dados identificáveis e específicos do caso clínico do exemplo: nomes, iniciais, prontuários, datas, horários, idades, profissões, queixas específicas do caso, valores numéricos de sinais vitais (PA, FC, FR, Tax, SpO2, HGT, peso, altura), resultados de exames laboratoriais/imagem, hipóteses diagnósticas específicas, medicamentos específicos do caso e condutas individuais.
2. SUBSTITUA cada dado removido literalmente por: [PREENCHER]
3. PRESERVE 100% da estrutura original: títulos, hashtags (#S, #O, #A, #P, etc.), marcadores, numeração, abreviações estruturais (SSVV, ACV, AR, ABD, EXT), quebras de linha e espaçamentos.
4. EXAME FÍSICO PADRÃO NORMAL: Se o texto contiver descrições clássicas de exame físico NORMAL (ex: "BEG, LOTE, corado, hidratado", "RCR 2T BNF sem sopros", "MV+ bilateralmente sem RA"), você PODE mantê-las como base normal do esqueleto. Se houver qualquer achado PATOLÓGICO ou alterado no exemplo (ex: "crepitações em base direita", "sopro sistólico 3+/6+"), substitua o achado alterado por [PREENCHER].
5. NÃO adicione explicações, comentários, saudações nem blocos de markdown (\`\`\`). Retorne EXCLUSIVAMENTE o texto limpo do esqueleto pronto para colar no prontuário.`;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Método não permitido. Use POST." }, 405);
  }

  try {
    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) {
      return jsonResponse(
        { error: "GEMINI_API_KEY não configurada nos secrets da Edge Function." },
        500,
      );
    }

    const payload = (await req.json()) as CleanTemplateRequest;
    const rawText = (payload.raw_text ?? "").trim();
    const forceUppercase = Boolean(payload.force_uppercase);

    if (!rawText) {
      return jsonResponse(
        { error: "Envie o campo 'raw_text' com o exemplo a ser limpo." },
        400,
      );
    }

    const uppercaseDirective = forceUppercase
      ? "\nREGRA DE CAIXA ALTA: TODO o texto final devolvido DEVE estar em LETRAS MAIÚSCULAS (CAPS LOCK), incluindo [PREENCHER]."
      : "\nPreserve a capitalização original dos títulos e seções do exemplo.";

    const geminiUrl =
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const geminiRes = await fetch(geminiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_INSTRUCTION + uppercaseDirective }],
        },
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `Limpe o exemplo abaixo e devolva apenas o esqueleto reutilizável:\n\n${rawText}`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 4096,
        },
      }),
    });

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      console.error("Gemini API error (clean-template):", geminiRes.status, errText);
      return jsonResponse(
        { error: "Falha ao chamar o modelo Gemini.", status: geminiRes.status },
        502,
      );
    }

    const data = await geminiRes.json();
    let cleanedBody: string =
      data?.candidates?.[0]?.content?.parts
        ?.map((p: { text?: string }) => p.text ?? "")
        .join("")
        .trim() ?? "";

    // Remove eventual bloco markdown ``` caso o modelo insira
    cleanedBody = cleanedBody.replace(/^```[\w-]*\n?/i, "").replace(/\n?```$/i, "").trim();

    if (!cleanedBody) {
      return jsonResponse(
        { error: "O modelo retornou resposta vazia. Tente novamente." },
        502,
      );
    }

    if (forceUppercase) {
      cleanedBody = cleanedBody.toLocaleUpperCase("pt-BR");
    }

    return jsonResponse({ cleaned_body: cleanedBody });
  } catch (err) {
    console.error("Unexpected error in clean-template:", err);
    return jsonResponse(
      { error: "Erro interno ao processar o modelo." },
      500,
    );
  }
});
