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
),
(
  'anamnese-exame-fisico-pediatria',
  'pediatria',
  'soap',
  'Anamnese + Exame Físico Pediátrico (PS / UBS)',
  E'# IDENTIFICAÇÃO PEDIÁTRICA\nIdade: [PREENCHER] | Peso: [PREENCHER] kg | Acompanhante: [PREENCHER]\nComorbidades / Internações prévias: [PREENCHER]\nAlergias medicamentosas: [PREENCHER]\nCarteira vacinal: [PREENCHER]\n\n# SUBJETIVO\nQP / HMA: [PREENCHER]\nAceitação alimentar / ingesta hídrica: [PREENCHER]\nDiurese (fraldas/dia) e evacuações: [PREENCHER]\nMedicações já administradas em casa: [PREENCHER]\n\n# EXAME FÍSICO\nSSVV: FC [PREENCHER] bpm | FR [PREENCHER] irpm | Tax [PREENCHER] °C | SpO2 [PREENCHER]% em AA | PA [PREENCHER] mmHg\nGeral: BEG, ativo e reativo, corado, hidratado, acianótico, anictérico, eupneico em AA.\nOroscopia: Sem hiperemia ou exsudato tonsilar.\nOtoscopia: Membranas timpânicas translúcidas bilateralmente.\nACV: RCR 2T, BNF, sem sopros, pulsos cheios, TEC < 2s.\nAR: MV+ bilateralmente, sem RA, sem tiragens ou esforço.\nABD: Flácido, RHA+, indolor, sem visceromegalias.\nPele / Sinais meníngeos: Sem exantema ou petéquias. Rigidez de nuca ausente.\n\n# AVALIAÇÃO E CONDUTA\nHD: [PREENCHER] (CID-10: [PREENCHER])\nCD: [PREENCHER]',
  false,
  false
),
(
  'exame-fisico-politrauma-abcde-caps',
  'upa',
  'exame_fisico',
  'Exame Físico de Politrauma (ABCDE — CAPS LOCK) — UPA / PS',
  E'ATENDIMENTO INICIAL AO TRAUMA (ABCDE):\n- A (VIA AEREA E COLUNA CERVICAL): VIA AEREA PERVIA, SEM CORPOS ESTRANHOS OU SANGUE EM CAVIDADE ORAL. COLUNA CERVICAL: [PREENCHER].\n- B (RESPIRACAO E VENTILACAO): TORAX SIMETRICO, MV+ BILATERALMENTE, SEM RA. FR [PREENCHER] IRPM | SPO2 [PREENCHER]%.\n- C (CIRCULACAO): HEMODINAMICAMENTE ESTAVEL, SEM SANGRAMENTOS ATIVOS. PA [PREENCHER] MMHG | FC [PREENCHER] BPM | TEC < 3S. ABDOME FLACIDO, PELVE ESTAVEL.\n- D (NEUROLOGICO): GLASGOW [PREENCHER], PUPILAS ISOCORICAS E FOTORREAGENTES, SEM DEFICITS FOCAIS.\n- E (EXPOSICAO E EXTREMIDADES): [PREENCHER].\n\nEXAMES COMPLEMENTARES: [PREENCHER]\nCONDUTA: [PREENCHER]',
  true,
  false
),
(
  'evolucao-pos-medicacao-upa-caps',
  'upa',
  'evolucao',
  'Reavaliação Pós-Medicação e Alta na UPA (CAPS LOCK)',
  E'REAVALIACAO CLINICA:\nPACIENTE EVOLUIU ESTAVEL, REFERINDO MELHORA SINTOMATICA APOS MEDICACAO REALIZADA NA UNIDADE, SEM NOVAS QUEIXAS.\nNO MOMENTO: BEG, GLASGOW 15, EUPNEICO EM AR AMBIENTE, HEMODINAMICAMENTE ESTAVEL.\nSSVV REAVALIACAO: PA [PREENCHER] MMHG | FC [PREENCHER] BPM | SPO2 [PREENCHER]% | TAX [PREENCHER] C.\nEXAMES: [PREENCHER].\n\nCONDUTA:\n- ALTA COM RECEITA AMBULATORIAL: [PREENCHER]\n- ORIENTADO QUANTO AOS SINAIS DE ALARME E RETORNO IMEDIATO SE PIORA CLINICA.',
  true,
  false
),
(
  'resumo-alta-hospitalar',
  'clinica',
  'evolucao',
  'Resumo / Nota de Alta Hospitalar',
  E'# RESUMO DE ALTA HOSPITALAR\nData da internação: [PREENCHER] | Data da alta: [PREENCHER]\nDiagnóstico principal: [PREENCHER] (CID-10: [PREENCHER])\nComorbidades: [PREENCHER]\n\n# RESUMO DA INTERNAÇÃO\nMotivo da admissão: [PREENCHER]\nEvolução clínica e procedimentos: [PREENCHER]\nAntibioticoterapia realizada: [PREENCHER]\nExames principais: [PREENCHER]\n\n# PLANO PÓS-ALTA\n1. Receita de alta: [PREENCHER]\n2. Retorno ambulatorial / UBS: [PREENCHER]\n3. Exames pendentes: [PREENCHER]\n4. Sinais de alarme: [PREENCHER]',
  false,
  false
),
(
  'atestado-medico-padrao',
  'geral',
  'prescricao',
  'Atestado Médico Padrão (com CID opcional)',
  E'ATESTADO MÉDICO\n\nAtesto, para os devidos fins, que o(a) paciente [PREENCHER] esteve sob meus cuidados médicos na data de [PREENCHER], necessitando de afastamento de suas atividades por [PREENCHER] dia(s), a contar desta data.\n\nAutorizo a inclusão do código CID-10 neste atestado: [PREENCHER] (CID-10: [PREENCHER])\nAssinatura do paciente: _______________________________\n\nLocal e data: [PREENCHER]\nCarimbo e CRM.',
  false,
  false
),
(
  'declaracao-comparecimento',
  'geral',
  'prescricao',
  'Declaração de Comparecimento',
  E'DECLARAÇÃO DE COMPARECIMENTO\n\nDeclaro, para os devidos fins, que [PREENCHER] compareceu a esta unidade de saúde no dia [PREENCHER], no período das [PREENCHER] às [PREENCHER] horas, para atendimento médico / acompanhamento de paciente.\n\nLocal e data: [PREENCHER]\nCarimbo e CRM.',
  false,
  false
)
on conflict (slug) do nothing;
