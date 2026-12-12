-- ============================================================================
-- INTERNATO DE BOLSO (PWA) — Seed de Modelos Essenciais (Esqueletos em Branco)
-- Execute no SQL Editor do Supabase após rodar `supabase/schema.sql`.
-- ============================================================================

insert into public.templates (slug, area, category, title, body, force_uppercase, is_custom)
values
(
  'soap-ubs-completo',
  'ubs',
  'soap',
  'SOAP Completo — UBS / MFC',
  E'# IDENTIFICAÇÃO\nIdade: [PREENCHER] | Sexo: [PREENCHER] | Comorbidades: [PREENCHER]\nMedicações em uso: [PREENCHER]\nAlergias: [PREENCHER]\n\n# S (SUBJETIVO)\nQP/HMA: [PREENCHER]\nSintomas associados / negativos pertinentes: [PREENCHER]\nHábitos (tabagismo, etilismo, atividade física, sono): [PREENCHER]\n\n# O (OBJETIVO)\nSSVV: PA [PREENCHER] mmHg | FC [PREENCHER] bpm | FR [PREENCHER] irpm | Tax [PREENCHER] °C | SpO2 [PREENCHER]% | Peso [PREENCHER] kg | Altura [PREENCHER] m | IMC [PREENCHER]\nGeral: BEG, LOTE, corado, hidratado, acianótico, anictérico, afebril.\nACV: RCR em 2T, BNF, sem sopros.\nAR: MV+ bilateralmente, sem ruídos adventícios.\nABD: Plano, flácido, RHA+, indolor à palpação, sem visceromegalias ou sinais de irritação peritoneal.\nEXT: Sem edemas, panturrilhas livres, pulsos periféricos presentes e simétricos, TEC < 3s.\nExames trazidos: [PREENCHER]\n\n# A (AVALIAÇÃO)\n1. [PREENCHER] (CID-10: [PREENCHER])\n\n# P (PLANO)\n- Prescrição: [PREENCHER]\n- Exames solicitados: [PREENCHER]\n- Orientações e sinais de alarme: [PREENCHER]\n- Retorno / Encaminhamento: [PREENCHER]',
  false,
  false
),
(
  'ef-upa-masculino-caps',
  'upa',
  'exame_fisico',
  'Exame Físico Padrão Masculino (CAPS LOCK) — UPA / PS',
  E'SINAIS VITAIS: PA [PREENCHER] MMHG | FC [PREENCHER] BPM | FR [PREENCHER] IRPM | TAX [PREENCHER] C | SPO2 [PREENCHER]% EM AA | HGT [PREENCHER] MG/DL\n\nEXAME FISICO:\n- GERAL: BOM ESTADO GERAL, LUCIDO E ORIENTADO NO TEMPO E ESPACO, CORADO, HIDRATADO, ACIANOTICO, ANICTERICO, AFEBRIL AO TOQUE, EUPNEICO EM AR AMBIENTE.\n- NEUROLOGICO: GLASGOW 15, PUPILAS ISOCORICAS E FOTORREAGENTES, SEM DEFICITS FOCAIS, SEM SINAIS MENINGEOS.\n- OROSCOPIA / OTOSCOPIA: [PREENCHER]\n- CARDIOVASCULAR: RITMO CARDIACO REGULAR EM 2 TEMPOS, BULHAS NORMOFONETICAS, SEM SOPROS.\n- RESPIRATORIO: MURMURIO VESICULAR PRESENTE BILATERALMENTE, SEM RUIDOS ADVENTICIOS, SEM ESFORCO RESPIRATORIO.\n- ABDOMINAL: PLANO, RUIDOS HIDROAEREOS PRESENTES, FLACIDO, INDOLOR A PALPACAO SUPERFICIAL E PROFUNDA, SEM VISCEROMEGALIAS, SEM SINAIS DE IRRITACAO PERITONEAL, GIORDANO NEGATIVO.\n- GENITURINARIO: [PREENCHER]\n- EXTREMIDADES: BEM PERFUNDIDAS, TEMPO DE ENCHIMENTO CAPILAR MENOR QUE 3 SEGUNDOS, PULSOS PERIFERICOS PRESENTES E SIMETRICOS, SEM EDEMA, PANTURRILHAS LIVRES.\n- PELE E ANEXOS: INTEGRA, SEM LESOES ATIVAS.',
  true,
  false
),
(
  'ef-upa-feminino-caps',
  'upa',
  'exame_fisico',
  'Exame Físico Padrão Feminino (CAPS LOCK) — UPA / PS',
  E'SINAIS VITAIS: PA [PREENCHER] MMHG | FC [PREENCHER] BPM | FR [PREENCHER] IRPM | TAX [PREENCHER] C | SPO2 [PREENCHER]% EM AA | HGT [PREENCHER] MG/DL\nDUM / GESTACAO: [PREENCHER]\n\nEXAME FISICO:\n- GERAL: BOM ESTADO GERAL, LUCIDA E ORIENTADA NO TEMPO E ESPACO, CORADA, HIDRATADA, ACIANOTICA, ANICTERICA, AFEBRIL AO TOQUE, EUPNEICA EM AR AMBIENTE.\n- NEUROLOGICO: GLASGOW 15, PUPILAS ISOCORICAS E FOTORREAGENTES, SEM DEFICITS FOCAIS, SEM SINAIS MENINGEOS.\n- OROSCOPIA / OTOSCOPIA: [PREENCHER]\n- CARDIOVASCULAR: RITMO CARDIACO REGULAR EM 2 TEMPOS, BULHAS NORMOFONETICAS, SEM SOPROS.\n- RESPIRATORIO: MURMURIO VESICULAR PRESENTE BILATERALMENTE, SEM RUIDOS ADVENTICIOS, SEM ESFORCO RESPIRATORIO.\n- ABDOMINAL: PLANO, RUIDOS HIDROAEREOS PRESENTES, FLACIDO, INDOLOR A PALPACAO SUPERFICIAL E PROFUNDA, SEM VISCEROMEGALIAS, SEM SINAIS DE IRRITACAO PERITONEAL, GIORDANO NEGATIVO.\n- GINECOLOGICO / OBSTETRICO: [PREENCHER]\n- EXTREMIDADES: BEM PERFUNDIDAS, TEMPO DE ENCHIMENTO CAPILAR MENOR QUE 3 SEGUNDOS, PULSOS PERIFERICOS PRESENTES E SIMETRICOS, SEM EDEMA, PANTURRILHAS LIVRES.\n- PELE E ANEXOS: INTEGRA, SEM LESOES ATIVAS.',
  true,
  false
),
(
  'admissao-hospitalar',
  'clinica',
  'admissao',
  'Admissão Médica Hospitalar — Enfermaria',
  E'# ADMISSÃO MÉDICA HOSPITALAR\nData/Hora: [PREENCHER] | Leito/Setor: [PREENCHER]\n\n# IDENTIFICAÇÃO E ANTECEDENTES\nIdade: [PREENCHER] | Sexo: [PREENCHER] | Procedência: [PREENCHER]\nComorbidades: [PREENCHER]\nCirurgias/Internações prévias: [PREENCHER]\nMedicações de uso contínuo: [PREENCHER]\nAlergias: [PREENCHER]\nHábitos (tabagismo/etilismo/outras substâncias): [PREENCHER]\n\n# HISTÓRIA DA MOLÉSTIA ATUAL (HMA)\nMotivo da internação: [PREENCHER]\nEvolução dos sintomas e condutas já realizadas no PS/UPA: [PREENCHER]\n\n# EXAME FÍSICO NA ADMISSÃO\nSSVV: PA [PREENCHER] mmHg | FC [PREENCHER] bpm | FR [PREENCHER] irpm | Tax [PREENCHER] °C | SpO2 [PREENCHER]% ([PREENCHER]) | HGT [PREENCHER] mg/dL\nGeral: [PREENCHER]\nNeurológico: [PREENCHER]\nACV: [PREENCHER]\nAR: [PREENCHER]\nABD: [PREENCHER]\nEXT / Pele: [PREENCHER]\nDispositivos invasivos (acessos, sondas, drenos): [PREENCHER]\n\n# EXAMES COMPLEMENTARES\nLaboratoriais: [PREENCHER]\nImagem / ECG: [PREENCHER]\n\n# LISTA DE PROBLEMAS / HIPÓTESES DIAGNÓSTICAS\n1. [PREENCHER]\n2. [PREENCHER]\n\n# CONDUTA / PLANO TERAPÊUTICO\n- Dieta e hidratação: [PREENCHER]\n- Terapia específica / ATB (D[PREENCHER]): [PREENCHER]\n- Profilaxias (TEV / Úlcera de estresse): [PREENCHER]\n- Exames pendentes / a solicitar: [PREENCHER]\n- Pareceres / Critérios de reavaliação: [PREENCHER]',
  false,
  false
),
(
  'evolucao-enfermaria',
  'clinica',
  'evolucao',
  'Evolução Médica Diária — Enfermaria',
  E'# EVOLUÇÃO MÉDICA — DIH: [PREENCHER]\nDiagnósticos ativos:\n1. [PREENCHER]\n2. [PREENCHER]\nAntibióticos / Terapias em curso: [PREENCHER] (D[PREENCHER])\nDispositivos: [PREENCHER]\n\n# SUBJETIVO (INTERCORRÊNCIAS 24H)\nQueixas atuais: [PREENCHER]\nAceitação alimentar: [PREENCHER] | Sono: [PREENCHER]\nDiurese: [PREENCHER] | Evacuação: [PREENCHER]\n\n# OBJETIVO\nSSVV (extremos 24h e atual): PA [PREENCHER] mmHg | FC [PREENCHER] bpm | FR [PREENCHER] irpm | Tax [PREENCHER] °C | SpO2 [PREENCHER]% | HGT [PREENCHER] | Balanço hídrico: [PREENCHER]\nGeral: [PREENCHER]\nACV: RCR 2T, BNF, sem sopros.\nAR: MV+ bilateralmente, sem RA.\nABD: Plano, flácido, RHA+, indolor, sem visceromegalias.\nEXT: Bem perfundidas, sem edemas, panturrilhas livres.\n\n# EXAMES RECENTES\nLab: [PREENCHER]\nImagem / Culturas: [PREENCHER]\n\n# AVALIAÇÃO / IMPRESSÃO\n[PREENCHER]\n\n# CONDUTA / PLANO\n- [PREENCHER]\n- Pendências: [PREENCHER]',
  false,
  false
),
(
  'passagem-caso-ps',
  'upa',
  'passagem_caso',
  'Passagem de Caso Rápida — Pronto-Socorro (SBAR)',
  E'# PASSAGEM DE CASO — PRONTO-SOCORRO\n\n# S (SITUAÇÃO)\nPaciente [PREENCHER] anos, sexo [PREENCHER], admitido(a) por [PREENCHER].\nHipótese principal: [PREENCHER] | Classificação / Gravidade: [PREENCHER]\n\n# B (BREVE HISTÓRIA / ANTECEDENTES)\nComorbidades: [PREENCHER] | Uso contínuo: [PREENCHER] | Alergias: [PREENCHER]\nResumo HMA: [PREENCHER]\n\n# A (AVALIAÇÃO ATUAL)\nSSVV: PA [PREENCHER] | FC [PREENCHER] | FR [PREENCHER] | SpO2 [PREENCHER]% | Tax [PREENCHER] °C | HGT [PREENCHER]\nAchados relevantes do EF: [PREENCHER]\nExames já checados: [PREENCHER]\nCondutas já realizadas no PS: [PREENCHER]\n\n# R (RECOMENDAÇÃO / PENDÊNCIAS)\n- Pendências imediatas: [PREENCHER]\n- Reavaliar em [PREENCHER] horas: [PREENCHER]\n- Critérios de alarme / escalonamento: [PREENCHER]',
  false,
  false
),
(
  'prescricao-hospitalar-9-grupos',
  'sala_vermelha',
  'prescricao',
  'Prescrição Médica Hospitalar — 9 Grupos',
  E'# PRESCRIÇÃO MÉDICA HOSPITALAR\n\n1. DIETA:\n- [PREENCHER] (ex: Dieta zero / Branda / Hipossódica / Para DM)\n\n2. HIDRATAÇÃO VENOSA:\n- [PREENCHER]\n\n3. TRATAMENTO DA DOENÇA AGUDA (ATB, Corticoide, Anticoagulação, DVA):\n- [PREENCHER]\n\n4. RECONCILIAÇÃO MEDICAMENTOSA (Uso contínuo mantido/suspenso):\n- [PREENCHER]\n\n5. SINTOMÁTICOS (SN):\n- Dipirona 1 g (2 mL) EV até de 6/6h se dor ou Tax >= 37,8 °C\n- Ondansetrona 4 mg EV até de 8/8h se náuseas ou vômitos\n\n6. PROFILAXIAS:\n- TEV: [PREENCHER]\n- Úlcera de estresse (se indicado): [PREENCHER]\n\n7. CONTROLE GLICÊMICO:\n- Glicemia capilar [PREENCHER] + esquema de insulina regular SC conforme protocolo\n\n8. MONITORIZAÇÃO E SINAIS VITAIS:\n- SSVV de [PREENCHER]/[PREENCHER]h | Monitorização multiparamétrica contínua: [PREENCHER]\n\n9. CUIDADOS ESPECÍFICOS E ENFERMAGEM:\n- Cabeceira elevada a 30–45° | Controle de diurese | Comunicar alterações de SSVV: [PREENCHER]',
  false,
  false
)
on conflict (slug) do nothing;
