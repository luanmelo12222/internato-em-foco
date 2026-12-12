// Supabase Edge Function: fill-template
// Preenche um esqueleto salvo com anotações brutas/ditadas do atendimento,
// com TRAVA ANTI-ALUCINAÇÃO OBRIGATÓRIA ([PREENCHER] para qualquer dado ausente).
// LGPD: Nenhuma anotação ou resposta é gravada no banco de dados.

import { corsHeaders, jsonResponse } from "../_shared/cors.ts";

interface FillTemplateRequest {
  template_body?: string;
  notes?: string;
  force_uppercase?: boolean;
  keep_normal_exam?: boolean;
}

const GEMINI_MODEL = Deno.env.get("GEMINI_MODEL") || "gemini-2.5-flash";

function buildSystemInstruction(
  forceUppercase: boolean,
  keepNormalExam: boolean,
): string {
  const normalExamRule = keepNormalExam
    ? `REGRA DE EXAME FÍSICO PADRÃO (ATIVADA):
- Quando o esqueleto já contiver frases de exame físico NORMAL (ex: "ACV: RCR 2T, BNF, sem sopros", "AR: MV+ bilateralmente, sem RA") e as anotações do usuário NÃO mencionarem alteração nem contradição naquele sistema, MANTENHA a frase normal do esqueleto.
- Se as anotações trouxerem qualquer achado alterado naquele sistema (ex: "sibilos difusos", "dor em FID"), SUBSTITUA a frase normal pelo achado informado.
- Para sinais vitais numéricos (PA, FC, FR, Tax, SpO2, HGT, peso, altura) ou exames complementares não citados, NUNCA invente valores: mantenha literalmente [PREENCHER].`
    : `REGRA DE EXAME FÍSICO PADRÃO (DESATIVADA):
- NÃO presuma nenhum exame físico normal que não tenha sido explicitamente citado nas anotações.
- Se um sistema do exame físico não foi mencionado nas anotações, preencha esse campo literalmente com [PREENCHER].`;

  const uppercaseRule = forceUppercase
    ? `REGRA DE CAIXA ALTA (ATIVADA):
- TODO o documento final DEVE ser escrito em LETRAS MAIÚSCULAS (CAPS LOCK), incluindo títulos, texto clínico e [PREENCHER].`
    : `REGRA DE CAPITALIZAÇÃO:
- Preserve a capitalização e estilo do esqueleto original.`;

  return `Você é um redator médico técnico que encaixa anotações rápidas do plantão/ambulatório dentro de um ESQUELETO DE PRONTUÁRIO fornecido.

TRAVA ANTI-ALUCINAÇÃO OBRIGATÓRIA (SEGURANÇA DO PACIENTE):
1. USE ESTRITAMENTE AS INFORMAÇÕES FORNECIDAS nas anotações do usuário.
2. É TERMINANTEMENTE PROIBIDO inventar, presumir, completar ou extrapolar: sinais vitais, exames laboratoriais, exames de imagem, achados de exame físico, alergias, comorbidades, medicações em uso, doses, horários, idades, datas ou condutas não informadas.
3. Qualquer campo ou lacuna sem informação explícita nas anotações DEVE ser preenchido literalmente com: [PREENCHER]
4. Se o usuário escrever "nega alergias" ou "sem comorbidades", registre isso fielmente. Se ele NÃO mencionou alergias, coloque [PREENCHER] (nunca assuma "nega").

ESTRUTURA E FORMATAÇÃO:
5. Preserve 100% da estrutura do esqueleto: títulos, hashtags, ordem das seções, marcadores e quebras de linha.
6. Organize a redação em linguagem médica concisa, objetiva e profissional (padrão prontuário SUS/hospitalar brasileiro), sem adicionar seções que não existem no esqueleto.
7. NÃO inclua comentários, avisos, explicações nem cercas de código (\`\`\`). Devolva APENAS o prontuário preenchido pronto para copiar.

${normalExamRule}

${uppercaseRule}`;
}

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

    const payload = (await req.json()) as FillTemplateRequest;
    const templateBody = (payload.template_body ?? "").trim();
    const notes = (payload.notes ?? "").trim();
    const forceUppercase = Boolean(payload.force_uppercase);
    const keepNormalExam = Boolean(payload.keep_normal_exam);

    if (!templateBody) {
      return jsonResponse(
        { error: "Envie 'template_body' com o esqueleto do modelo." },
        400,
      );
    }

    if (!notes) {
      return jsonResponse(
        { error: "Envie 'notes' com as anotações do atendimento." },
        400,
      );
    }

    const systemInstruction = buildSystemInstruction(
      forceUppercase,
      keepNormalExam,
    );

    const geminiUrl =
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const userPrompt = `=== ESQUELETO DO MODELO ===
${templateBody}

=== ANOTAÇÕES DO ATENDIMENTO ===
${notes}

Preencha o esqueleto acima usando ESTRITAMENTE as anotações fornecidas e respeitando todas as travas anti-alucinação.`;

    const geminiRes = await fetch(geminiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemInstruction }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: userPrompt }],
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
      console.error("Gemini API error (fill-template):", geminiRes.status, errText);
      return jsonResponse(
        { error: "Falha ao chamar o modelo Gemini.", status: geminiRes.status },
        502,
      );
    }

    const data = await geminiRes.json();
    let filledBody: string =
      data?.candidates?.[0]?.content?.parts
        ?.map((p: { text?: string }) => p.text ?? "")
        .join("")
        .trim() ?? "";

    filledBody = filledBody.replace(/^```[\w-]*\n?/i, "").replace(/\n?```$/i, "").trim();

    if (!filledBody) {
      return jsonResponse(
        { error: "O modelo retornou resposta vazia. Tente novamente." },
        502,
      );
    }

    if (forceUppercase) {
      filledBody = filledBody.toLocaleUpperCase("pt-BR");
    }

    return jsonResponse({ filled_body: filledBody });
  } catch (err) {
    console.error("Unexpected error in fill-template:", err);
    return jsonResponse(
      { error: "Erro interno ao gerar evolução." },
      500,
    );
  }
});
