import type { ClinicalTemplate, Protocol } from "@/types/clinical";

/**
 * Modelos padrão embutidos para uso imediato e offline
 * (espelham `supabase/seed_templates.sql`).
 */
export const STARTER_TEMPLATES: ClinicalTemplate[] = [
  {
    id: "starter-soap-ubs",
    slug: "soap-ubs-completo",
    area: "ubs",
    category: "soap",
    title: "SOAP Completo — UBS / MFC",
    force_uppercase: false,
    is_custom: false,
    body: `# IDENTIFICAÇÃO
Idade: [PREENCHER] | Sexo: [PREENCHER] | Comorbidades: [PREENCHER]
Medicações em uso: [PREENCHER]
Alergias: [PREENCHER]

# S (SUBJETIVO)
QP/HMA: [PREENCHER]
Sintomas associados / negativos pertinentes: [PREENCHER]
Hábitos (tabagismo, etilismo, atividade física, sono): [PREENCHER]

# O (OBJETIVO)
SSVV: PA [PREENCHER] mmHg | FC [PREENCHER] bpm | FR [PREENCHER] irpm | Tax [PREENCHER] °C | SpO2 [PREENCHER]% | Peso [PREENCHER] kg | Altura [PREENCHER] m | IMC [PREENCHER]
Geral: BEG, LOTE, corado, hidratado, acianótico, anictérico, afebril.
ACV: RCR em 2T, BNF, sem sopros.
AR: MV+ bilateralmente, sem ruídos adventícios.
ABD: Plano, flácido, RHA+, indolor à palpação, sem visceromegalias ou sinais de irritação peritoneal.
EXT: Sem edemas, panturrilhas livres, pulsos periféricos presentes e simétricos, TEC < 3s.
Exames trazidos: [PREENCHER]

# A (AVALIAÇÃO)
1. [PREENCHER] (CID-10: [PREENCHER])

# P (PLANO)
- Prescrição: [PREENCHER]
- Exames solicitados: [PREENCHER]
- Orientações e sinais de alarme: [PREENCHER]
- Retorno / Encaminhamento: [PREENCHER]`,
  },
  {
    id: "starter-ef-upa-masc",
    slug: "ef-upa-masculino-caps",
    area: "upa",
    category: "exame_fisico",
    title: "Exame Físico Padrão Masculino (CAPS LOCK) — UPA / PS",
    force_uppercase: true,
    is_custom: false,
    body: `SINAIS VITAIS: PA [PREENCHER] MMHG | FC [PREENCHER] BPM | FR [PREENCHER] IRPM | TAX [PREENCHER] C | SPO2 [PREENCHER]% EM AA | HGT [PREENCHER] MG/DL

EXAME FISICO:
- GERAL: BOM ESTADO GERAL, LUCIDO E ORIENTADO NO TEMPO E ESPACO, CORADO, HIDRATADO, ACIANOTICO, ANICTERICO, AFEBRIL AO TOQUE, EUPNEICO EM AR AMBIENTE.
- NEUROLOGICO: GLASGOW 15, PUPILAS ISOCORICAS E FOTORREAGENTES, SEM DEFICITS FOCAIS, SEM SINAIS MENINGEOS.
- OROSCOPIA / OTOSCOPIA: [PREENCHER]
- CARDIOVASCULAR: RITMO CARDIACO REGULAR EM 2 TEMPOS, BULHAS NORMOFONETICAS, SEM SOPROS.
- RESPIRATORIO: MURMURIO VESICULAR PRESENTE BILATERALMENTE, SEM RUIDOS ADVENTICIOS, SEM ESFORCO RESPIRATORIO.
- ABDOMINAL: PLANO, RUIDOS HIDROAEREOS PRESENTES, FLACIDO, INDOLOR A PALPACAO SUPERFICIAL E PROFUNDA, SEM VISCEROMEGALIAS, SEM SINAIS DE IRRITACAO PERITONEAL, GIORDANO NEGATIVO.
- GENITURINARIO: [PREENCHER]
- EXTREMIDADES: BEM PERFUNDIDAS, TEMPO DE ENCHIMENTO CAPILAR MENOR QUE 3 SEGUNDOS, PULSOS PERIFERICOS PRESENTES E SIMETRICOS, SEM EDEMA, PANTURRILHAS LIVRES.
- PELE E ANEXOS: INTEGRA, SEM LESOES ATIVAS.`,
  },
  {
    id: "starter-ef-upa-fem",
    slug: "ef-upa-feminino-caps",
    area: "upa",
    category: "exame_fisico",
    title: "Exame Físico Padrão Feminino (CAPS LOCK) — UPA / PS",
    force_uppercase: true,
    is_custom: false,
    body: `SINAIS VITAIS: PA [PREENCHER] MMHG | FC [PREENCHER] BPM | FR [PREENCHER] IRPM | TAX [PREENCHER] C | SPO2 [PREENCHER]% EM AA | HGT [PREENCHER] MG/DL
DUM / GESTACAO: [PREENCHER]

EXAME FISICO:
- GERAL: BOM ESTADO GERAL, LUCIDA E ORIENTADA NO TEMPO E ESPACO, CORADA, HIDRATADA, ACIANOTICA, ANICTERICA, AFEBRIL AO TOQUE, EUPNEICA EM AR AMBIENTE.
- NEUROLOGICO: GLASGOW 15, PUPILAS ISOCORICAS E FOTORREAGENTES, SEM DEFICITS FOCAIS, SEM SINAIS MENINGEOS.
- OROSCOPIA / OTOSCOPIA: [PREENCHER]
- CARDIOVASCULAR: RITMO CARDIACO REGULAR EM 2 TEMPOS, BULHAS NORMOFONETICAS, SEM SOPROS.
- RESPIRATORIO: MURMURIO VESICULAR PRESENTE BILATERALMENTE, SEM RUIDOS ADVENTICIOS, SEM ESFORCO RESPIRATORIO.
- ABDOMINAL: PLANO, RUIDOS HIDROAEREOS PRESENTES, FLACIDO, INDOLOR A PALPACAO SUPERFICIAL E PROFUNDA, SEM VISCEROMEGALIAS, SEM SINAIS DE IRRITACAO PERITONEAL, GIORDANO NEGATIVO.
- GINECOLOGICO / OBSTETRICO: [PREENCHER]
- EXTREMIDADES: BEM PERFUNDIDAS, TEMPO DE ENCHIMENTO CAPILAR MENOR QUE 3 SEGUNDOS, PULSOS PERIFERICOS PRESENTES E SIMETRICOS, SEM EDEMA, PANTURRILHAS LIVRES.
- PELE E ANEXOS: INTEGRA, SEM LESOES ATIVAS.`,
  },
  {
    id: "starter-admissao-hosp",
    slug: "admissao-hospitalar",
    area: "clinica",
    category: "admissao",
    title: "Admissão Médica Hospitalar — Enfermaria",
    force_uppercase: false,
    is_custom: false,
    body: `# ADMISSÃO MÉDICA HOSPITALAR
Data/Hora: [PREENCHER] | Leito/Setor: [PREENCHER]

# IDENTIFICAÇÃO E ANTECEDENTES
Idade: [PREENCHER] | Sexo: [PREENCHER] | Procedência: [PREENCHER]
Comorbidades: [PREENCHER]
Cirurgias/Internações prévias: [PREENCHER]
Medicações de uso contínuo: [PREENCHER]
Alergias: [PREENCHER]
Hábitos: [PREENCHER]

# HISTÓRIA DA MOLÉSTIA ATUAL (HMA)
Motivo da internação: [PREENCHER]
Evolução e condutas já realizadas no PS/UPA: [PREENCHER]

# EXAME FÍSICO NA ADMISSÃO
SSVV: PA [PREENCHER] mmHg | FC [PREENCHER] bpm | FR [PREENCHER] irpm | Tax [PREENCHER] °C | SpO2 [PREENCHER]% | HGT [PREENCHER] mg/dL
Geral: [PREENCHER]
Neurológico: [PREENCHER]
ACV: [PREENCHER]
AR: [PREENCHER]
ABD: [PREENCHER]
EXT / Pele: [PREENCHER]
Dispositivos invasivos: [PREENCHER]

# EXAMES COMPLEMENTARES
Laboratoriais: [PREENCHER]
Imagem / ECG: [PREENCHER]

# HIPÓTESES DIAGNÓSTICAS / LISTA DE PROBLEMAS
1. [PREENCHER]
2. [PREENCHER]

# CONDUTA / PLANO TERAPÊUTICO
- Dieta e hidratação: [PREENCHER]
- Terapia específica / ATB (D[PREENCHER]): [PREENCHER]
- Profilaxias (TEV / Úlcera de estresse): [PREENCHER]
- Exames pendentes / a solicitar: [PREENCHER]
- Pareceres / Critérios de reavaliação: [PREENCHER]`,
  },
  {
    id: "starter-evolucao-enf",
    slug: "evolucao-enfermaria",
    area: "clinica",
    category: "evolucao",
    title: "Evolução Médica Diária — Enfermaria",
    force_uppercase: false,
    is_custom: false,
    body: `# EVOLUÇÃO MÉDICA — DIH: [PREENCHER]
Diagnósticos ativos:
1. [PREENCHER]
2. [PREENCHER]
Antibióticos / Terapias em curso: [PREENCHER] (D[PREENCHER])
Dispositivos: [PREENCHER]

# SUBJETIVO (INTERCORRÊNCIAS 24H)
Queixas atuais: [PREENCHER]
Aceitação alimentar: [PREENCHER] | Sono: [PREENCHER]
Diurese: [PREENCHER] | Evacuação: [PREENCHER]

# OBJETIVO
SSVV: PA [PREENCHER] mmHg | FC [PREENCHER] bpm | FR [PREENCHER] irpm | Tax [PREENCHER] °C | SpO2 [PREENCHER]% | HGT [PREENCHER] | BH: [PREENCHER]
Geral: [PREENCHER]
ACV: RCR 2T, BNF, sem sopros.
AR: MV+ bilateralmente, sem RA.
ABD: Plano, flácido, RHA+, indolor, sem visceromegalias.
EXT: Bem perfundidas, sem edemas, panturrilhas livres.

# EXAMES RECENTES
Lab: [PREENCHER]
Imagem / Culturas: [PREENCHER]

# AVALIAÇÃO / IMPRESSÃO
[PREENCHER]

# CONDUTA / PLANO
- [PREENCHER]
- Pendências: [PREENCHER]`,
  },
  {
    id: "starter-passagem-ps",
    slug: "passagem-caso-ps",
    area: "upa",
    category: "passagem_caso",
    title: "Passagem de Caso Rápida — Pronto-Socorro (SBAR)",
    force_uppercase: false,
    is_custom: false,
    body: `# PASSAGEM DE CASO — PRONTO-SOCORRO

# S (SITUAÇÃO)
Paciente [PREENCHER] anos, sexo [PREENCHER], admitido(a) por [PREENCHER].
Hipótese principal: [PREENCHER] | Classificação / Gravidade: [PREENCHER]

# B (BREVE HISTÓRIA / ANTECEDENTES)
Comorbidades: [PREENCHER] | Uso contínuo: [PREENCHER] | Alergias: [PREENCHER]
Resumo HMA: [PREENCHER]

# A (AVALIAÇÃO ATUAL)
SSVV: PA [PREENCHER] | FC [PREENCHER] | FR [PREENCHER] | SpO2 [PREENCHER]% | Tax [PREENCHER] °C | HGT [PREENCHER]
Achados relevantes do EF: [PREENCHER]
Exames já checados: [PREENCHER]
Condutas já realizadas no PS: [PREENCHER]

# R (RECOMENDAÇÃO / PENDÊNCIAS)
- Pendências imediatas: [PREENCHER]
- Reavaliar em [PREENCHER] horas: [PREENCHER]
- Critérios de alarme / escalonamento: [PREENCHER]`,
  },
  {
    id: "starter-prescricao-hosp",
    slug: "prescricao-hospitalar-9-grupos",
    area: "sala_vermelha",
    category: "prescricao",
    title: "Prescrição Médica Hospitalar — 9 Grupos",
    force_uppercase: false,
    is_custom: false,
    body: `# PRESCRIÇÃO MÉDICA HOSPITALAR

1. DIETA:
- [PREENCHER]

2. HIDRATAÇÃO VENOSA:
- [PREENCHER]

3. TRATAMENTO DA DOENÇA AGUDA (ATB, Corticoide, Anticoagulação, DVA):
- [PREENCHER]

4. RECONCILIAÇÃO MEDICAMENTOSA:
- [PREENCHER]

5. SINTOMÁTICOS (SN):
- Dipirona 1 g (2 mL) EV até de 6/6h se dor ou Tax >= 37,8 °C
- Ondansetrona 4 mg EV até de 8/8h se náuseas ou vômitos

6. PROFILAXIAS:
- TEV: [PREENCHER]
- Úlcera de estresse (se indicado): [PREENCHER]

7. CONTROLE GLICÊMICO:
- Glicemia capilar [PREENCHER] + esquema de insulina regular SC conforme protocolo

8. MONITORIZAÇÃO E SINAIS VITAIS:
- SSVV de [PREENCHER]/[PREENCHER]h | Monitorização contínua: [PREENCHER]

9. CUIDADOS ESPECÍFICOS:
- Cabeceira elevada 30–45° | Controle de diurese | Comunicar alterações de SSVV`,
  },
  {
    id: "starter-ped-anamnese-ef",
    slug: "anamnese-exame-fisico-pediatria",
    area: "pediatria",
    category: "soap",
    title: "Anamnese + Exame Físico Pediátrico (PS / UBS)",
    force_uppercase: false,
    is_custom: false,
    body: `# IDENTIFICAÇÃO PEDIÁTRICA
Idade: [PREENCHER] | Peso: [PREENCHER] kg | Acompanhante: [PREENCHER]
Comorbidades / Internações prévias: [PREENCHER]
Alergias medicamentosas: [PREENCHER]
Carteira vacinal: [PREENCHER]

# SUBJETIVO
QP / HMA: [PREENCHER]
Aceitação alimentar / ingesta hídrica: [PREENCHER]
Diurese (fraldas/dia) e evacuações: [PREENCHER]
Medicações já administradas em casa (dose e horário): [PREENCHER]

# EXAME FÍSICO
SSVV: FC [PREENCHER] bpm | FR [PREENCHER] irpm | Tax [PREENCHER] °C | SpO2 [PREENCHER]% em AA | PA [PREENCHER] mmHg
Geral: BEG, ativo e reativo, corado, hidratado (mucosas úmidas, turgor preservado, lágrimas presentes), acianótico, anictérico, eupneico em AA.
Oroscopia: Sem hiperemia ou exsudato tonsilar, sem lesões em mucosa oral.
Otoscopia: Membranas timpânicas translúcidas bilateralmente, sem abaulamento ou hiperemia.
ACV: RCR 2T, BNF, sem sopros, pulsos cheios e simétricos, TEC < 2s.
AR: MV+ bilateralmente, sem ruídos adventícios, sem tiragens, batimento de asa nasal ou gemência.
ABD: Globoso/plano, flácido, RHA+, indolor à palpação, sem visceromegalias.
Pele / Sinais meníngeos: Sem exantema ou petéquias. Rigidez de nuca ausente.

# AVALIAÇÃO E CONDUTA
HD: [PREENCHER] (CID-10: [PREENCHER])
CD:
- Prescrição calculada por peso: [PREENCHER]
- Sinais de alarme orientados aos responsáveis (retorno imediato se piora da febre, esforço respiratório, prostração, vômitos incoercíveis ou recusa hídrica).`,
  },
  {
    id: "starter-upa-politrauma-caps",
    slug: "exame-fisico-politrauma-abcde-caps",
    area: "upa",
    category: "exame_fisico",
    title: "Exame Físico de Politrauma (ABCDE — CAPS LOCK) — UPA / PS",
    force_uppercase: true,
    is_custom: false,
    body: `ATENDIMENTO INICIAL AO TRAUMA (ABCDE):
- A (VIA AEREA E COLUNA CERVICAL): VIA AEREA PERVIA, SEM CORPOS ESTRANHOS OU SANGUE EM CAVIDADE ORAL. COLUNA CERVICAL SEM DOR A PALPACAO / IMOBILIZADA: [PREENCHER].
- B (RESPIRACAO E VENTILACAO): TORAX SIMETRICO, EXPANSIBILIDADE PRESERVADA, MURMURIO VESICULAR PRESENTE BILATERALMENTE, SEM RUIDOS ADVENTICIOS, SEM CREPITACAO OSSEA OU ENFISEMA SUBCUTANEO. FR [PREENCHER] IRPM | SPO2 [PREENCHER]%.
- C (CIRCULACAO): HEMODINAMICAMENTE ESTAVEL, SEM SANGRAMENTOS ATIVOS EXTERNOS. PA [PREENCHER] MMHG | FC [PREENCHER] BPM | PULSOS PERIFERICOS CHEIOS E SIMETRICOS | TEC < 3S. ABDOME PLANO, FLACIDO, INDOLOR. PELVE ESTAVEL E INDOLOR A COMPRESSAO.
- D (NEUROLOGICO): GLASGOW [PREENCHER], PUPILAS ISOCORICAS E FOTORREAGENTES, SEM DEFICITS FOCAIS.
- E (EXPOSICAO E EXTREMIDADES): [PREENCHER]. AUSENCIA DE DEFORMIDADES OU FRATURAS EXPOSTAS, SENSIBILIDADE E MOTRICIDADE PRESERVADAS, FORCA GRAU V.

EXAMES COMPLEMENTARES: [PREENCHER]
CONDUTA: [PREENCHER]`,
  },
  {
    id: "starter-upa-reavaliacao-caps",
    slug: "evolucao-pos-medicacao-upa-caps",
    area: "upa",
    category: "evolucao",
    title: "Reavaliação Pós-Medicação e Alta na UPA (CAPS LOCK)",
    force_uppercase: true,
    is_custom: false,
    body: `REAVALIACAO CLINICA:
PACIENTE EVOLUIU ESTAVEL, REFERINDO MELHORA SINTOMATICA APOS MEDICACAO REALIZADA NA UNIDADE, SEM NOVAS QUEIXAS OU INTERCORRENCIAS.
NO MOMENTO: BOM ESTADO GERAL, GLASGOW 15, EUPNEICO EM AR AMBIENTE, HEMODINAMICAMENTE ESTAVEL.
SSVV REAVALIACAO: PA [PREENCHER] MMHG | FC [PREENCHER] BPM | SPO2 [PREENCHER]% | TAX [PREENCHER] C.
EXAMES: [PREENCHER].

CONDUTA:
- ALTA COM RECEITA AMBULATORIAL: [PREENCHER]
- ORIENTACOES MEDICAS E SEGUIMENTO AMBULATORIAL NA UBS
- ORIENTADO PACIENTE E ACOMPANHANTE QUANTO AOS SINAIS DE ALARME E RETORNO IMEDIATO SE PIORA CLINICA.`,
  },
  {
    id: "starter-resumo-alta",
    slug: "resumo-alta-hospitalar",
    area: "clinica",
    category: "evolucao",
    title: "Resumo / Nota de Alta Hospitalar",
    force_uppercase: false,
    is_custom: false,
    body: `# RESUMO DE ALTA HOSPITALAR
Data da internação: [PREENCHER] | Data da alta: [PREENCHER]
Diagnóstico principal: [PREENCHER] (CID-10: [PREENCHER])
Diagnósticos secundários / Comorbidades: [PREENCHER]

# RESUMO DA INTERNAÇÃO
Motivo da admissão: [PREENCHER]
Evolução clínica relevante e procedimentos: [PREENCHER]
Antibioticoterapia realizada (com datas): [PREENCHER]
Exames principais na internação e na alta: [PREENCHER]

# CONDIÇÕES NA ALTA
Estado geral: Estável, afebril, eupneico em ar ambiente, aceitando dieta VO.

# PLANO PÓS-ALTA
1. Receita de alta (medicações de uso contínuo + novas): [PREENCHER]
2. Retorno ambulatorial / UBS em: [PREENCHER]
3. Exames pendentes / a acompanhar: [PREENCHER]
4. Sinais de alarme para retorno ao PS: [PREENCHER]`,
  },
  {
    id: "starter-atestado-medico",
    slug: "atestado-medico-padrao",
    area: "geral",
    category: "prescricao",
    title: "Atestado Médico Padrão (com CID opcional)",
    force_uppercase: false,
    is_custom: false,
    body: `ATESTADO MÉDICO

Atesto, para os devidos fins, que o(a) paciente [PREENCHER] esteve sob meus cuidados médicos na data de [PREENCHER], necessitando de afastamento de suas atividades laborais/escolares por [PREENCHER] dia(s), a contar desta data, por motivo de doença.

Autorizo a inclusão do código CID-10 neste atestado: [PREENCHER] (CID-10: [PREENCHER])
Assinatura do paciente (se CID informado): _______________________________

Local e data: [PREENCHER]
Carimbo e CRM do médico responsável.`,
  },
  {
    id: "starter-declaracao-comparecimento",
    slug: "declaracao-comparecimento",
    area: "geral",
    category: "prescricao",
    title: "Declaração de Comparecimento",
    force_uppercase: false,
    is_custom: false,
    body: `DECLARAÇÃO DE COMPARECIMENTO

Declaro, para os devidos fins, que [PREENCHER] compareceu a esta unidade de saúde no dia [PREENCHER], no período das [PREENCHER] às [PREENCHER] horas, para atendimento médico / acompanhamento de paciente.

Local e data: [PREENCHER]
Carimbo e CRM do médico responsável.`,
  },
];

/**
 * Protocolos iniciais de demonstração cobrindo as 7 áreas (incluindo Pediatria
 * com cálculo automático por peso). Assim que o Supabase tiver dados ingeridos
 * dos 8 PDFs, os protocolos reais do banco são carregados automaticamente.
 */
export const STARTER_PROTOCOLS: Protocol[] = [
  {
    id: "proto-ubs-has",
    slug: "ubs-has-inicio-tratamento",
    area: "ubs",
    subarea: "Cardiologia / Crônicos",
    setting: "ambulatorio",
    settings: ["ambulatorio"],
    title: "Hipertensão Arterial Sistêmica (HAS) — Início / Ajuste",
    cid10: "I10",
    recipe_type: "RECEITA SIMPLES · USO CONTÍNUO",
    summary:
      "Terapia inicial combinada para estágio 2/3 ou monoterapia em estágio 1 de baixo risco. Meta geral < 130×80 mmHg (individualizar em idosos frágeis).",
    prescriptions: [
      {
        drug: "Losartana potássica 50 mg",
        route: "VO",
        posology: "Tomar 1 comprimido de 12/12h (ou 1 cp/dia se estágio 1)",
        quantity: "60 comprimidos (uso contínuo)",
        notes: "Evitar associação IECA + BRA. Contraindicada na gestação.",
        group: "1ª escolha (RENAME / SUS)",
      },
      {
        drug: "Hidroclorotiazida 25 mg",
        route: "VO",
        posology: "Tomar 1 comprimido pela manhã",
        quantity: "30 comprimidos (uso contínuo)",
        notes: "Boa associação com BRA/IECA. Monitorar K+ e ácido úrico.",
        group: "Associação diurética",
      },
      {
        drug: "Anlodipino 5 mg",
        route: "VO",
        posology: "Tomar 1 comprimido 1x/dia (máx. 10 mg/dia)",
        quantity: "30 comprimidos (uso contínuo)",
        notes: "Atenção para edema maleolar dose-dependente.",
        group: "Alternativa / 3ª droga",
      },
    ],
    exams:
      "• Creatinina + TFG estimada (CKD-EPI), Na+, K+\n• Glicemia de jejum, HbA1c, perfil lipídico, ácido úrico\n• EAS (urina I) + relação albumina/creatinina urinária\n• ECG de 12 derivações (rastreio de HVE)\n• MRPA ou MAPA para confirmar diagnóstico e controle",
    patient_guidance:
      "• Reduzir sal (< 5 g/dia), evitar ultraprocessados e embutidos.\n• Atividade física aeróbica 150 min/semana + controle ponderal.\n• Não suspender a medicação mesmo com PA normal; trazer mapa de PA no retorno em 30 dias.",
    red_flags:
      "• PA ≥ 180×120 mmHg COM dor torácica, dispneia, déficit neurológico, cefaleia súbita ou alteração visual → Emergência hipertensiva (encaminhar imediatamente ao PS/Sala Vermelha).\n• Suspeita de HAS secundária (início < 30 anos, hipocalemia espontânea, HAS resistente com ≥ 3 drogas incluindo diurético).",
    sus_alternative:
      "Enalapril 10–20 mg VO 12/12h (alternativa à Losartana; suspender se tosse seca ou angioedema), Hidroclorotiazida 25 mg e Anlodipino 5 mg — todos gratuitos no SUS / Farmácia Popular.",
    is_pediatric: false,
    dose_formulas: [],
    source_file: "Exemplo inicial (aguardando ingestão dos PDFs)",
  },
  {
    id: "proto-ubs-itu",
    slug: "ubs-cistite-aguda-nao-complicada",
    area: "ubs",
    subarea: "Infectologia / Urologia",
    setting: "ambulatorio",
    settings: ["ambulatorio", "ps"],
    title: "Cistite Aguda Não Complicada (ITU Baixa na Mulher)",
    cid10: "N39.0",
    recipe_type: "ANTIMICROBIANO · 2 VIAS",
    summary:
      "Disúria, polaciúria e urgência miccional sem febre, sem dor lombar e sem corrimento vaginal. Diagnóstico clínico em mulher não gestante.",
    prescriptions: [
      {
        drug: "Fosfomicina trometamol 3 g (envelope)",
        route: "VO",
        posology: "Dissolver 1 envelope em 1 copo de água — DOSE ÚNICA à noite, após esvaziar a bexiga",
        quantity: "1 envelope",
        notes: "1ª escolha pela alta sensibilidade de E. coli e comodidade posológica.",
        group: "1ª escolha",
      },
      {
        drug: "Nitrofurantoína 100 mg",
        route: "VO",
        posology: "Tomar 1 cápsula de 6/6h por 5 dias",
        quantity: "20 cápsulas",
        notes: "Evitar se TFG < 30 mL/min ou no termo da gestação (> 37 sem). Não usar em pielonefrite.",
        group: "1ª escolha (RENAME / SUS)",
      },
      {
        drug: "Fenazopiridina 200 mg (opcional se disúria intensa)",
        route: "VO",
        posology: "Tomar 1 drágea de 8/8h por até 2 dias",
        quantity: "6 drágeas",
        notes: "Avisar que deixa a urina alaranjada.",
        group: "Sintomático",
      },
    ],
    exams:
      "• Mulher jovem não gestante com quadro típico e sem sinais de alarme: NÃO necessita EAS ou urocultura para iniciar tratamento.\n• Solicitar EAS + urocultura + antibiograma se: gestante, homem, sintomas atípicos, recidiva < 30 dias, ITU de repetição ou falha terapêutica.",
    patient_guidance:
      "• Aumentar ingesta hídrica e não segurar urina.\n• Higienização no sentido anteroposterior; urinar após relações sexuais.\n• Completar todo o curso do antibiótico mesmo com melhora em 24–48h.",
    red_flags:
      "• Febre, calafrios, náuseas/vômitos ou sinal de Giordano positivo → pensar em Pielonefrite (mudar esquema para Ciprofloxacino ou Ceftriaxona conforme gravidade).\n• Gestantes: sempre colher urocultura e tratar (Cefalexina ou Nitrofurantoína fora do termo / Fosfomicina).",
    sus_alternative:
      "Nitrofurantoína 100 mg VO 6/6h por 5 dias ou Cefalexina 500 mg VO 6/6h por 7 dias (disponíveis na rede básica SUS).",
    is_pediatric: false,
    dose_formulas: [],
    source_file: "Exemplo inicial (aguardando ingestão dos PDFs)",
  },
  {
    id: "proto-clinica-pac",
    slug: "clinica-pac-ambulatorial",
    area: "clinica",
    subarea: "Pneumologia / Infectologia",
    setting: "ambulatorio",
    settings: ["ambulatorio", "ps"],
    title: "Pneumonia Adquirida na Comunidade (PAC) — Ambulatorial",
    cid10: "J18.9",
    recipe_type: "ANTIMICROBIANO · 2 VIAS",
    summary:
      "Avaliar gravidade pelo CURB-65 (0–1: ambulatorial). Sempre verificar SpO2, comorbidades e uso de ATB nos últimos 3 meses.",
    prescriptions: [
      {
        drug: "Amoxicilina 500 mg (hígido, sem comorbidades)",
        route: "VO",
        posology: "Tomar 1 cápsula de 8/8h por 5 a 7 dias (ou 875 mg 12/12h)",
        quantity: "21 cápsulas",
        notes: "1ª linha no paciente hígido sem uso prévio de ATB.",
        group: "Sem comorbidades",
      },
      {
        drug: "Amoxicilina + Clavulanato 875/125 mg + Azitromicina 500 mg",
        route: "VO",
        posology:
          "Amox+Clav 1 cp 12/12h por 5–7 dias + Azitromicina 500 mg 1x/dia por 3–5 dias",
        quantity: "14 cp + 5 cp",
        notes: "Indicado se comorbidades (DPOC, DM, IC, DRC, etilismo) ou ATB nos últimos 90 dias.",
        group: "Com comorbidades",
      },
      {
        drug: "Dipirona 500 mg ou 1 g",
        route: "VO",
        posology: "Tomar 1 cp até de 6/6h se febre ou dor",
        quantity: "1 caixa",
        group: "Sintomático",
      },
    ],
    exams:
      "• Radiografia de tórax PA e perfil (confirmação e avaliação de derrame pleural).\n• Oximetria de pulso (SpO2) em ar ambiente obrigatória.\n• Calcular CURB-65 (use a aba Calculadoras): 0–1 ambulatorial; 2 considerar internação; ≥ 3 internação / avaliar UTI.",
    patient_guidance:
      "• Boa hidratação oral e repouso relativo.\n• Reavaliação clínica obrigatória em 48–72 horas.\n• Tosse residual pode persistir por 2–4 semanas mesmo após cura.",
    red_flags:
      "• SpO2 < 92% em ar ambiente, FR ≥ 30 irpm, PAS < 90 mmHg, confusão mental, incapacidade de ingesta oral ou derrame pleural volumoso → INTERNAÇÃO HOSPITALAR.\n• Falha de resposta clínica após 48–72h de ATB.",
    sus_alternative:
      "Amoxicilina 500 mg 8/8h + Azitromicina 500 mg/dia (ou Claritromicina) — disponíveis na Farmácia Básica do SUS.",
    is_pediatric: false,
    dose_formulas: [],
    source_file: "Exemplo inicial (aguardando ingestão dos PDFs)",
  },
  {
    id: "proto-ped-oma",
    slug: "pediatria-otite-media-aguda",
    area: "pediatria",
    subarea: "Otorrinolaringologia Pediátrica",
    setting: "ps",
    settings: ["ambulatorio", "ps"],
    title: "Otite Média Aguda (OMA) — Pediatria",
    cid10: "H66.9",
    recipe_type: "ANTIMICROBIANO · 2 VIAS",
    summary:
      "Abaulamento moderado/grave da membrana timpânica ou otorreia aguda. Analgesia é obrigatória desde a 1ª hora. Digite o peso acima para calcular em mL/gotas.",
    prescriptions: [
      {
        drug: "Amoxicilina suspensão 250 mg/5 mL",
        route: "VO",
        posology: "50 mg/kg/dia de 8/8h por 7–10 dias (90 mg/kg/dia 12/12h se < 2 anos, grave ou ATB recente)",
        quantity: "1 a 2 frascos",
        notes: "10 dias em < 2 anos ou doença grave; 5–7 dias em ≥ 2 anos com quadro leve/moderado.",
        group: "Antibioticoterapia",
      },
      {
        drug: "Dipirona gotas 500 mg/mL",
        route: "VO",
        posology: "20 mg/kg/dose (aprox. 0,8 gota/kg) até de 6/6h se dor ou febre",
        quantity: "1 frasco",
        group: "Analgesia",
      },
      {
        drug: "Ibuprofeno gotas 100 mg/mL (≥ 6 meses)",
        route: "VO",
        posology: "10 mg/kg/dose de 8/8h por 2–3 dias se otalgia intensa",
        quantity: "1 frasco",
        group: "Analgesia / Anti-inflamatório",
      },
    ],
    exams:
      "• Otoscopia bilateral (critério padrão-ouro: abaulamento de MT, opacidade, hiperemia intensa ou otorreia aguda).\n• Não há necessidade de exames laboratoriais ou de imagem na OMA não complicada.",
    patient_guidance:
      "• Manter analgesia regular nas primeiras 48h.\n• Lavagem nasal com SF 0,9% se sintomas gripais associados.\n• NÃO pingar gotas otológicas ou receitas caseiras sem orientação médica.",
    red_flags:
      "• Edema/hiperemia retroauricular ou deslocamento anterior do pavilhão auricular (suspeita de mastoidite).\n• Febre persistente > 48–72h de ATB, prostração intensa, rigidez de nuca ou paralisia facial → pronto-socorro imediato.",
    sus_alternative:
      "Amoxicilina suspensão 250 mg/5 mL e Dipirona solução/gotas são dispensadas gratuitamente nas UBS e farmácias do SUS.",
    is_pediatric: true,
    dose_formulas: [
      {
        drug: "Amoxicilina 250 mg/5 mL (50 mg/kg/dia)",
        concentration_mg_per_ml: 50,
        mg_per_kg_per_day: 50,
        doses_per_day: 3,
        max_daily_dose_mg: 1500,
        unit: "mL",
        route: "VO",
        schedule_label: "de 8/8h por 7–10 dias",
        notes: "1ª escolha padrão",
      },
      {
        drug: "Amoxicilina 250 mg/5 mL (Dose Dobrada 90 mg/kg/dia)",
        concentration_mg_per_ml: 50,
        mg_per_kg_per_day: 90,
        doses_per_day: 2,
        max_daily_dose_mg: 3000,
        unit: "mL",
        route: "VO",
        schedule_label: "de 12/12h por 10 dias",
        notes: "Se < 2 anos, OMA grave/bilateral ou uso de ATB nos últimos 30 dias",
      },
      {
        drug: "Dipirona Gotas 500 mg/mL",
        concentration_mg_per_ml: 500,
        drops_per_ml: 20,
        mg_per_kg_per_dose: 20,
        doses_per_day: 4,
        max_single_dose_mg: 1000,
        unit: "gotas",
        route: "VO",
        schedule_label: "até de 6/6h se dor ou febre",
      },
      {
        drug: "Ibuprofeno Gotas 100 mg/mL (≥ 6 meses)",
        concentration_mg_per_ml: 100,
        drops_per_ml: 20,
        mg_per_kg_per_dose: 10,
        doses_per_day: 3,
        max_single_dose_mg: 400,
        unit: "gotas",
        route: "VO",
        schedule_label: "de 8/8h por 2–3 dias",
      },
    ],
    source_file: "Exemplo inicial (aguardando ingestão dos PDFs)",
  },
  {
    id: "proto-ped-geca",
    slug: "pediatria-geca-desidratacao",
    area: "pediatria",
    subarea: "Gastroenterologia / Emergência Pediátrica",
    setting: "ps",
    settings: ["ambulatorio", "ps"],
    title: "Gastroenterite Aguda (GECA) e Desidratação — Pediatria",
    cid10: "A09",
    recipe_type: "PLANTÃO · RECEITA SIMPLES",
    summary:
      "Classificar estado de hidratação (Planos A, B ou C). Base do manejo é reidratação oral (SRO) + antiemético se vômitos impedirem TRO + zinco.",
    prescriptions: [
      {
        drug: "Sais de Reidratação Oral (SRO — baixa osmolaridade)",
        route: "VO",
        posology:
          "Plano A: após cada perda líquida | Plano B: 50–100 mL/kg em 4–6h na unidade em pequenas alíquotas",
        quantity: "4 a 6 envelopes",
        group: "Reidratação",
      },
      {
        drug: "Ondansetrona 4 mg (cp orodispersível ou EV)",
        route: "VO / EV",
        posology: "0,15 mg/kg/dose única (máx. 4–8 mg) para viabilizar TRO",
        quantity: "Uso na unidade",
        notes: "Evitar metoclopramida em crianças pelo risco de sintomas extrapiramidais.",
        group: "Antiemético (se vômitos incoercíveis)",
      },
      {
        drug: "Sulfato de Zinco (solução oral)",
        route: "VO",
        posology: "< 6 meses: 10 mg/dia | ≥ 6 meses: 20 mg/dia — 1x/dia por 10 a 14 dias",
        quantity: "1 frasco",
        group: "Suplementação (MS)",
      },
    ],
    exams:
      "• Avaliação clínica do estado de hidratação: estado geral, olhos, lágrimas, sede, sinal da prega, enchimento capilar e pulsos.\n• GECA viral aguda leve/moderada NÃO precisa de exames laboratoriais.\n• Solicitar eletrólitos, gasometria, ureia/creatinina e glicemia se desidratação grave (Plano C) ou suspeita de distúrbio eletrolítico.",
    patient_guidance:
      "• Oferecer SRO em colheradas ou copinho aos poucos (evitar grandes volumes de uma vez após vômito).\n• Manter aleitamento materno e alimentação habitual sem jejum prolongado.\n• Evitar refrigerantes, sucos adoçados e antidiarreicos (loperamida é contraindicada).",
    red_flags:
      "• Letargia/sonolência excessiva, olhos muito encovados, ausência de diurese > 6–8h, sinal da prega lento (> 2s), pulso fraco/TEC > 3s → Plano C (expansão venosa SF 0,9% 20 mL/kg).\n• Sangue nas fezes com febre alta e comprometimento geral (disenteria).",
    sus_alternative:
      "SRO e Sulfato de Zinco estão disponíveis gratuitamente em todas as UBS e UPAs pelo programa de combate à doença diarreica do MS.",
    is_pediatric: true,
    dose_formulas: [
      {
        drug: "Ondansetrona EV 2 mg/mL (0,15 mg/kg dose única)",
        concentration_mg_per_ml: 2,
        mg_per_kg_per_dose: 0.15,
        doses_per_day: 1,
        max_single_dose_mg: 4,
        unit: "mL",
        route: "EV",
        schedule_label: "dose única lenta (se vômitos impedirem TRO)",
      },
      {
        drug: "Dipirona Gotas 500 mg/mL (se febre/cólica)",
        concentration_mg_per_ml: 500,
        drops_per_ml: 20,
        mg_per_kg_per_dose: 20,
        doses_per_day: 4,
        max_single_dose_mg: 1000,
        unit: "gotas",
        route: "VO",
        schedule_label: "até de 6/6h se dor ou febre",
      },
    ],
    source_file: "Exemplo inicial (aguardando ingestão dos PDFs)",
  },
  {
    id: "proto-ped-febre",
    slug: "pediatria-analgesia-antitermicos",
    area: "pediatria",
    subarea: "Sintomáticos / Pronto-Socorro",
    setting: "ps",
    settings: ["ambulatorio", "ps"],
    title: "Febre e Analgesia — Guia Rápido por Peso (Pediatria)",
    cid10: "R50.9",
    recipe_type: "RECEITA SIMPLES · PLANTÃO",
    summary:
      "Tratar o desconforto da criança, não apenas o número no termômetro. Não intercalar antitérmicos de rotina. Informe o peso no topo para cálculo imediato.",
    prescriptions: [
      {
        drug: "Dipirona Gotas 500 mg/mL",
        route: "VO",
        posology: "20 mg/kg/dose até de 6/6h (máx. 1 g/dose)",
        quantity: "1 frasco",
        notes: "Evitar em < 3 meses ou < 5 kg.",
        group: "1ª opção",
      },
      {
        drug: "Paracetamol Gotas 200 mg/mL",
        route: "VO",
        posology: "10–15 mg/kg/dose até de 6/6h (máx. 750 mg/dose e 5 doses/dia)",
        quantity: "1 frasco",
        notes: "Seguro em < 3 meses e em suspeita de dengue.",
        group: "Opção segura em lactentes / dengue",
      },
      {
        drug: "Ibuprofeno Gotas 100 mg/mL (≥ 6 meses)",
        route: "VO",
        posology: "10 mg/kg/dose de 8/8h (máx. 400 mg/dose)",
        quantity: "1 frasco",
        notes: "NÃO usar se suspeita de dengue, varicela ou desidratação.",
        group: "Se ≥ 6 meses sem contraindicação",
      },
    ],
    exams:
      "• Sempre buscar foco infeccioso (oroscopia, otoscopia, ausculta pulmonar, pele, sinais meníngeos).\n• Febre sem sinais localizatórios em < 3 meses (especialmente < 28 dias): protocolo de investigação de infecção bacteriana grave.",
    patient_guidance:
      "• Manter roupas leves, ambiente arejado e oferta generosa de líquidos.\n• Evitar banhos gelados ou compressas com álcool.\n• Retornar se piora do estado geral mesmo após queda da febre.",
    red_flags:
      "• Lactente < 3 meses com Tax ≥ 37,8 °C → avaliação hospitalar imediata.\n• Petéquias/sufusões hemorrágicas, rigidez de nuca, gemência, irritabilidade inconsolável, sonolência excessiva, desconforto respiratório ou convulsão.",
    sus_alternative:
      "Paracetamol gotas 200 mg/mL e Dipirona solução 50 mg/mL / gotas 500 mg/mL estão disponíveis nas UBS e UPAs.",
    is_pediatric: true,
    dose_formulas: [
      {
        drug: "Dipirona Gotas 500 mg/mL",
        concentration_mg_per_ml: 500,
        drops_per_ml: 20,
        mg_per_kg_per_dose: 20,
        doses_per_day: 4,
        max_single_dose_mg: 1000,
        unit: "gotas",
        route: "VO",
        schedule_label: "até de 6/6h se Tax ≥ 37,8 °C ou dor",
      },
      {
        drug: "Dipirona Solução Oral 50 mg/mL",
        concentration_mg_per_ml: 50,
        mg_per_kg_per_dose: 20,
        doses_per_day: 4,
        max_single_dose_mg: 1000,
        unit: "mL",
        route: "VO",
        schedule_label: "até de 6/6h se Tax ≥ 37,8 °C ou dor",
      },
      {
        drug: "Paracetamol Gotas 200 mg/mL",
        concentration_mg_per_ml: 200,
        drops_per_ml: 20,
        mg_per_kg_per_dose: 15,
        doses_per_day: 4,
        max_single_dose_mg: 750,
        unit: "gotas",
        route: "VO",
        schedule_label: "até de 6/6h (máx. 5 doses/dia)",
      },
      {
        drug: "Ibuprofeno Gotas 100 mg/mL",
        concentration_mg_per_ml: 100,
        drops_per_ml: 20,
        mg_per_kg_per_dose: 10,
        doses_per_day: 3,
        max_single_dose_mg: 400,
        unit: "gotas",
        route: "VO",
        schedule_label: "de 8/8h (somente ≥ 6 meses)",
      },
    ],
    source_file: "Exemplo inicial (aguardando ingestão dos PDFs)",
  },
  {
    id: "proto-go-candidiase",
    slug: "go-candidiase-vulvovaginal",
    area: "go",
    subarea: "Ginecologia — Corrimentos Vaginais",
    setting: "ambulatorio",
    settings: ["ambulatorio"],
    title: "Candidíase Vulvovaginal Não Complicada",
    cid10: "B37.3",
    recipe_type: "RECEITA SIMPLES",
    summary:
      "Prurido vulvovaginal intenso, ardor, dispareunia e corrimento branco grumoso (aspecto leite coalhado) sem odor fétido. pH vaginal < 4,5.",
    prescriptions: [
      {
        drug: "Miconazol creme vaginal 2% (20 mg/g)",
        route: "Vaginal",
        posology: "Aplicar 1 aplicador cheio (5 g) intravaginal à noite, ao deitar, por 7 noites consecutivas",
        quantity: "1 bisnaga com 7 aplicadores",
        notes: "Seguro na gestação (1ª escolha em gestantes).",
        group: "1ª escolha (RENAME / SUS e Gestantes)",
      },
      {
        drug: "Fluconazol 150 mg (não gestantes)",
        route: "VO",
        posology: "Tomar 1 cápsula em DOSE ÚNICA",
        quantity: "1 cápsula",
        notes: "CONTRAINDICADO na gestação e lactação.",
        group: "Opção oral (não gestantes)",
      },
    ],
    exams:
      "• Exame especular: placas esbranquiçadas aderidas às paredes vaginais, eritema vulvar, pH < 4,5, teste de Whiff negativo.\n• Casos recorrentes (≥ 4 episódios/ano): rastrear DM (glicemia/HbA1c), HIV e considerar cultura para Candida não-albicans.",
    patient_guidance:
      "• Evitar duchas vaginais, roupas apertadas/sintéticas e protetores diários.\n• Não é IST: parceiro assintomático NÃO precisa ser tratado.\n• Evitar relação sexual durante o tratamento tópico; cremes podem danificar preservativos de látex.",
    red_flags:
      "• Febre, dor pélvica ou dor à mobilização do colo → investigar DIP.\n• Candidíase recorrente (≥ 4x/ano): requer esquema de indução + manutenção semanal por 6 meses.",
    sus_alternative:
      "Miconazol creme vaginal 2% (7 noites) ou Nistatina creme vaginal (14 noites) — disponíveis gratuitamente nas UBS.",
    is_pediatric: false,
    dose_formulas: [],
    source_file: "Exemplo inicial (aguardando ingestão dos PDFs)",
  },
  {
    id: "proto-dermato-escabiose",
    slug: "dermato-escabiose",
    area: "dermato",
    subarea: "Dermatoses Parasitárias",
    setting: "ambulatorio",
    settings: ["ambulatorio", "ps"],
    title: "Escabiose (Sarna Humana)",
    cid10: "B86",
    recipe_type: "RECEITA SIMPLES",
    summary:
      "Prurido intenso de predomínio noturno em espaços interdigitais, punhos, axilas, região periumbilical e genitais. Tratar paciente e TODOS os contactantes domiciliares simultaneamente.",
    prescriptions: [
      {
        drug: "Permetrina loção 5%",
        route: "Tópico",
        posology:
          "Aplicar em todo o corpo (do pescoço aos pés) à noite após banho morno; deixar agir 8–12h e lavar pela manhã. Repetir obrigatoriamente após 7 dias.",
        quantity: "1 a 2 frascos",
        notes: "1ª escolha (inclusive em gestantes e lactentes > 2 meses; em lactentes incluir couro cabeludo evitando olhos/boca).",
        group: "1ª escolha (RENAME / SUS)",
      },
      {
        drug: "Ivermectina 6 mg (alternativa / adultos e crianças > 15 kg)",
        route: "VO",
        posology: "200 mcg/kg em dose única (≈ 1 cp para cada 30 kg). Repetir mesma dose após 7–14 dias.",
        quantity: "Conforme peso (2 tomadas)",
        notes: "Contraindicada em gestantes e crianças < 15 kg.",
        group: "Alternativa oral",
      },
      {
        drug: "Dexclorfeniramina 2 mg ou Loratadina 10 mg",
        route: "VO",
        posology: "Loratadina 1 cp 1x/dia (ou Dexclorfeniramina 1 cp à noite) por 5–7 dias se prurido intenso",
        quantity: "1 caixa",
        group: "Sintomático",
      },
    ],
    exams:
      "• Diagnóstico eminentemente clínico (lesões papulosas escoriadas + túneis acarinos + prurido noturno + história de contactantes).",
    patient_guidance:
      "• TRATAR TODOS os moradores da casa no mesmo dia, mesmo assintomáticos.\n• Lavar roupas pessoais, de cama e banho usadas nos últimos 3 dias em água quente e passar a ferro (ou isolar em saco plástico fechado por 72h).\n• Prurido residual pode durar 2–4 semanas após erradicação (não significa falha imediata).",
    red_flags:
      "• Sinais de infecção bacteriana secundária (impetiginização com crostas melicéricas, celulite) → associar antibiótico (Cefalexina).\n• Crostas espessas difusas em imunossuprimidos (sarna norueguesa/crostosa) → isolamento de contato + terapia combinada.",
    sus_alternative:
      "Permetrina loção 5% e Ivermectina 6 mg fazem parte da RENAME / SUS.",
    is_pediatric: false,
    dose_formulas: [],
    source_file: "Exemplo inicial (aguardando ingestão dos PDFs)",
  },
  {
    id: "proto-upa-dengue",
    slug: "upa-dengue-grupos-a-b",
    area: "upa",
    subarea: "Infectologia / Arboviroses",
    setting: "ps",
    settings: ["ps", "ambulatorio"],
    title: "Dengue — Estadiamento e Conduta (Grupos A e B)",
    cid10: "A90",
    recipe_type: "PLANTÃO · RECEITA SIMPLES",
    summary:
      "Febre aguda (2–7 dias) + ≥ 2 sintomas (cefaleia, dor retro-orbitária, mialgia, artralgia, exantema, náuseas). Hidratação oral vigorosa imediata e PROIBIÇÃO absoluta de AINEs e AAS.",
    prescriptions: [
      {
        drug: "Hidratação Oral (Adultos: 60 mL/kg/dia)",
        route: "VO",
        posology:
          "1/3 com Sais de Reidratação Oral (SRO) + 2/3 com água, sucos naturais, água de coco e chás (ex: 70 kg → 4,2 L/dia)",
        quantity: "Envelopes de SRO",
        notes: "Iniciar imediatamente ainda na sala de espera.",
        group: "Pilar do tratamento",
      },
      {
        drug: "Dipirona 500 mg ou 1 g",
        route: "VO",
        posology: "Tomar 1 comprimido até de 6/6h se febre ou dor",
        quantity: "1 caixa",
        group: "Analgésico / Antitérmico",
      },
      {
        drug: "Paracetamol 500 mg ou 750 mg",
        route: "VO",
        posology: "Tomar 1 comprimido de 6/6h se febre ou dor (máx. 4 g/dia)",
        quantity: "1 caixa",
        group: "Alternativa analgésica",
      },
    ],
    exams:
      "• Prova do laço obrigatória na ausência de sangramento espontâneo.\n• Grupo A (sem alarme, sem comorbidade, prova do laço negativa): hemograma a critério médico, acompanhamento ambulatorial.\n• Grupo B (prova do laço +, petéquias, gestante, < 2 anos, > 65 anos, HAS, DM, DRC, hepatopatia, anticoagulante): HEMOGRAMA OBRIGATÓRIO na unidade + observação até resultado (avaliar hematócrito e plaquetas).",
    patient_guidance:
      "• NÃO usar AAS, Ibuprofeno, Nimesulida, Diclofenaco, Cetoprofeno ou corticoides.\n• Repouso + hidratação rigorosa.\n• Entregar Cartão da Dengue e orientar retorno imediato se sinais de alarme (principalmente na fase de defervescência, dias 3–6).",
    red_flags:
      "• SINAIS DE ALARME (GRUPO C — INTERNAÇÃO + HIDRATAÇÃO VENOSA 10 mL/kg/h): dor abdominal intensa e contínua, vômitos persistentes, acúmulo de líquidos (ascite/derrame), hipotensão postural/lipotimia, hepatomegalia > 2 cm, sangramento de mucosas, letargia/irritabilidade, aumento progressivo do hematócrito.\n• GRUPO D (CHOQUE / SANGRAMENTO GRAVE): Sala Vermelha + SF 0,9% 20 mL/kg em 20 min.",
    sus_alternative:
      "SRO, Dipirona e Paracetamol disponíveis gratuitamente em toda rede SUS / UPA.",
    is_pediatric: false,
    dose_formulas: [],
    source_file: "Exemplo inicial (aguardando ingestão dos PDFs)",
  },
  {
    id: "proto-sv-iamcsst",
    slug: "sala-vermelha-iamcsst",
    area: "sala_vermelha",
    subarea: "Cardiologia de Emergência",
    setting: "sala_vermelha",
    settings: ["sala_vermelha", "ps"],
    title: "IAM com Supra de ST (IAMCSST) — Sala Vermelha",
    cid10: "I21.9",
    recipe_type: "SALA VERMELHA · USO IMEDIATO",
    summary:
      "ECG em até 10 minutos da chegada. Reperfusão imediata (ICP primária se porta-balão ≤ 90–120 min; senão, trombólise em ≤ 30 min se sem contraindicações).",
    prescriptions: [
      {
        drug: "AAS 100 mg (ataque)",
        route: "VO (mastigado)",
        posology: "300 mg (3 comprimidos de 100 mg) mastigados IMEDIATAMENTE",
        notes: "Salvo alergia grave ou sangramento ativo ameaçador à vida.",
        group: "Dupla Antiagregação (DAPT)",
      },
      {
        drug: "Clopidogrel 75 mg (ataque)",
        route: "VO",
        posology:
          "300 mg (4 cp) se trombólise (75 mg se > 75 anos) OU 600 mg (8 cp) se ICP primária (ou Ticagrelor 180 mg conforme disponibilidade)",
        group: "Dupla Antiagregação (DAPT)",
      },
      {
        drug: "Enoxaparina (ou HNF)",
        route: "EV / SC",
        posology:
          "< 75 anos (trombólise): 30 mg EV bolus + 1 mg/kg SC 12/12h (máx 100 mg nas 2 primeiras doses). ≥ 75 anos: sem bolus EV, 0,75 mg/kg SC 12/12h.",
        notes: "Ajustar se ClCr < 30 mL/min (1 mg/kg SC 1x/dia) ou usar HNF.",
        group: "Anticoagulação",
      },
      {
        drug: "Atorvastatina 80 mg",
        route: "VO",
        posology: "80 mg VO 1x/dia (iniciar precocemente)",
        group: "Estatina alta potência",
      },
      {
        drug: "Nitrato (Isossorbida 5 mg SL ou Nitroglicerina EV)",
        route: "SL / EV",
        posology: "Se dor persistente ou HAS/congestão — CONTRAINDICADO se IAM de VD, PAS < 90 mmHg ou uso de sildenafila/tadalafila (24–48h)",
        group: "Alívio sintomático (se sem CI)",
      },
    ],
    exams:
      "• MOV: Monitorização contínua (desfibrilador ao lado), O2 SOMENTE se SpO2 < 90%, 2 acessos venosos calibrosos.\n• ECG de 12 derivações (< 10 min) + V3R, V4R, V7–V9 se parede inferior.\n• Troponina ultrassensível (NÃO atrasar reperfusão esperando troponina!), hemograma, coagulograma, creatinina, eletrólitos, glicemia.",
    patient_guidance:
      "• Explicar brevemente ao paciente e familiares a gravidade e a necessidade de reperfusão imediata / transferência para hemodinâmica.",
    red_flags:
      "• Checar rigorosamente contraindicações absolutas à trombólise (AVC hemorrágico prévio, AVC isquêmico < 3 meses, neoplasia SNC, dissecção de aorta, sangramento ativo, TCE grave recente).\n• Vigiar choque cardiogênico (Killip IV), arritmias ventriculares (FV/TV) e bloqueios AV.",
    sus_alternative:
      "Rede SUS dispõe de AAS, Clopidogrel, Enoxaparina/HNF e trombolíticos (Tenecteplase/Alteplase/Estreptoquinase) conforme protocolo regional da linha de cuidado do IAM.",
    is_pediatric: false,
    dose_formulas: [],
    source_file: "Exemplo inicial (aguardando ingestão dos PDFs)",
  },
];
