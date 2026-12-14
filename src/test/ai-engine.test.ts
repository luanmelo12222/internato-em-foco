import { describe, expect, it } from "vitest";
import { STARTER_PROTOCOLS, STARTER_TEMPLATES } from "@/data/starter-data";
import {
  askClinicalAssistant,
  localCleanTemplate,
  localFillTemplate,
  retrieveProtocolsForQuestion,
} from "@/lib/ai-engine";
import { setStoredAiMode } from "@/lib/storage";

describe("Motor híbrido de IA clínica (Offline + Anti-alucinação + RAG)", () => {
  it("localCleanTemplate anonimiza dados de paciente e preserva estrutura", () => {
    const example = `# IDENTIFICAÇÃO
Paciente: Maria da Silva | Idade: 64 anos | CPF: 123.456.789-00
# O (OBJETIVO)
SSVV: PA 150x90 mmHg | FC 88 bpm | Tax 38,2 °C | SpO2 97%
HD: Pneumonia comunitária`;

    const cleaned = localCleanTemplate(example, false);
    expect(cleaned).not.toContain("Maria da Silva");
    expect(cleaned).not.toContain("123.456.789-00");
    expect(cleaned).not.toContain("150x90");
    expect(cleaned).toContain("# IDENTIFICAÇÃO");
    expect(cleaned).toContain("# O (OBJETIVO)");
    expect(cleaned).toContain("PA [PREENCHER] mmHg");
    expect(cleaned).toContain("FC [PREENCHER] bpm");
    expect(cleaned).toContain("HD: [PREENCHER]");
  });

  it("localFillTemplate encaixa dados reais sem alucinar sinais vitais faltantes", () => {
    const soap = STARTER_TEMPLATES[0]!;
    const notes =
      "Masc 54a, HAS e DM2 em uso de losartana 50 e metformina 850. Nega alergias. Tosse produtiva há 4 dias e febre 38,3. PA 130x80, FC 92, SpO2 96%. Ausculta com crepitações em base direita. HD: Pneumonia comunitária J18. Conduta: amox+clav + azitromicina.";

    const filled = localFillTemplate({
      templateBody: soap.body,
      notes,
      forceUppercase: false,
      keepNormalExam: true,
    });

    expect(filled).toContain("Idade: 54 anos");
    expect(filled).toContain("Sexo: Masculino");
    expect(filled).toContain("HAS, DM2");
    expect(filled).toContain("PA 130x80 mmHg");
    expect(filled).toContain("FC 92 bpm");
    expect(filled).toContain("SpO2 96%");
    expect(filled).toContain("crepitações em base direita");
    expect(filled).toContain("CID-10: J18");
    // Trava anti-alucinação: FR não foi citada -> deve permanecer [PREENCHER]
    expect(filled).toContain("FR [PREENCHER] irpm");
    // keepNormalExam=true mantém ACV normal do modelo
    expect(filled).toContain("ACV: RCR em 2T");
  });

  it("localFillTemplate respeita forceUppercase e keepNormalExam=false", () => {
    const soap = STARTER_TEMPLATES[0]!;
    const filled = localFillTemplate({
      templateBody: soap.body,
      notes: "Fem 30 anos, dor abdominal à palpação em FID. PA 110x70.",
      forceUppercase: true,
      keepNormalExam: false,
    });

    expect(filled).toBe(filled.toLocaleUpperCase("pt-BR"));
    expect(filled).toContain("PA 110X70 MMHG");
    expect(filled).toContain("ACV: [PREENCHER]");
  });

  it("RAG local encontra protocolos relevantes e calcula doses quando peso é citado", async () => {
    setStoredAiMode("local");
    const matched = retrieveProtocolsForQuestion(
      "otite media aguda pediatria 15 kg",
      STARTER_PROTOCOLS,
    );
    expect(matched.length).toBeGreaterThan(0);

    const answer = await askClinicalAssistant({
      question: "Qual a dose de dipirona e amoxicilina para criança de 15 kg com OMA?",
      protocols: STARTER_PROTOCOLS,
    });
    expect(answer.engine).toBe("local");
    expect(answer.detectedWeightKg).toBe(15);
    expect(answer.text).toContain("15 kg");
    expect(answer.text).toContain("12 gotas");
    expect(answer.matchedProtocols.length).toBeGreaterThan(0);
  });
});
