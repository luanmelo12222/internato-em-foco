#!/usr/bin/env python3
"""
INTERNATO DE BOLSO — Pipeline de Ingestão dos 8 PDFs Clínicos para o Supabase.

Lê os PDFs da pasta local `pdfs/` (ignorada no Git), extrai os blocos de páginas
com PyMuPDF (`fitz`), envia cada bloco para o Gemini (`gemini-2.5-flash`) com
saída JSON estruturada no formato exato da tabela `public.protocols` e realiza
upsert idempotente no Supabase usando `SUPABASE_SERVICE_ROLE_KEY`.

Recursos:
- Retomada automática via `scripts/progress.json` (não reprocessa blocos já enviados)
- Matching flexível de nomes de arquivos (tolera diferenças de acentuação/Unicode no Windows)
- Retry automático com backoff exponencial para limites de taxa (429/503)
- Suporte a `--dry-run`, `--pdf <filtro>`, `--limit <n>` e `--reset`

Uso:
  python -m venv .venv
  .venv\\Scripts\\activate
  pip install -r scripts/requirements.txt
  python scripts/ingest_pdfs.py
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import time
import unicodedata
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import fitz  # PyMuPDF
from dotenv import load_dotenv
from google import genai
from google.genai import types
from supabase import Client, create_client
from tenacity import retry, retry_if_exception_type, stop_after_attempt, wait_exponential

ROOT_DIR = Path(__file__).resolve().parent.parent
PDFS_DIR = ROOT_DIR / "pdfs"
PROGRESS_FILE = Path(__file__).resolve().parent / "progress.json"

DEFAULT_MODEL = os.getenv("GEMINI_INGEST_MODEL", "gemini-2.5-flash")
VALID_AREAS = {"ubs", "clinica", "pediatria", "go", "dermato", "upa", "sala_vermelha"}
VALID_SETTINGS = {"ambulatorio", "ps", "enfermaria", "sala_vermelha"}


@dataclass(frozen=True)
class PdfSpec:
    filename: str
    area: str
    default_setting: str
    is_pediatric: bool = False
    pages_per_chunk: int = 3
    skip_first_pages: int = 2
    style_hint: str = ""


PDF_SPECS: list[PdfSpec] = [
    PdfSpec(
        filename="UBS de Bolso - Medicos do Futuro 2026.pdf",
        area="ubs",
        default_setting="ambulatorio",
        is_pediatric=False,
        pages_per_chunk=4,
        skip_first_pages=2,
        style_hint="Guia prático de Atenção Primária / UBS com fluxos, exames, prescrições e encaminhamentos.",
    ),
    PdfSpec(
        filename="ApostilaGinecologiaObstetriciacompleta.pdf",
        area="go",
        default_setting="ambulatorio",
        is_pediatric=False,
        pages_per_chunk=3,
        skip_first_pages=4,
        style_hint="Receituário 1 página por tema (código, CID-10, tipo de receita, Rp/, orientações, critérios, encaminhamento, alternativa SUS).",
    ),
    PdfSpec(
        filename="ApostilaClinicaMedica-200receitas.pdf",
        area="clinica",
        default_setting="ambulatorio",
        is_pediatric=False,
        pages_per_chunk=3,
        skip_first_pages=4,
        style_hint="Receituário 1 página por tema (código, CID-10, tipo de receita, Rp/, orientações, critérios, encaminhamento, alternativa SUS).",
    ),
    PdfSpec(
        filename="ReceituariodeDermatologiaClinicaA4.pdf",
        area="dermato",
        default_setting="ambulatorio",
        is_pediatric=False,
        pages_per_chunk=3,
        skip_first_pages=4,
        style_hint="Receituário dermatológico 1 página por tema com formulações tópicas/sistêmicas, CID-10, orientações e alternativa SUS.",
    ),
    PdfSpec(
        filename="Prescrição_no_Pronto_Socorro_Pediatria_Ficha_Verde_a_Vermelha_1°.pdf",
        area="pediatria",
        default_setting="ps",
        is_pediatric=True,
        pages_per_chunk=4,
        skip_first_pages=3,
        style_hint="Guia de pronto-socorro pediátrico (ficha verde a vermelha). SEMPRE extrair `dose_formulas` estruturadas por peso (mg/kg/dia ou mg/kg/dose, concentração mg/mL, gotas/mL, dose máxima).",
    ),
    PdfSpec(
        filename="Guia da Upa 2026 - Medicos do Futuro.pdf",
        area="upa",
        default_setting="ps",
        is_pediatric=False,
        pages_per_chunk=4,
        skip_first_pages=2,
        style_hint="Guia prático de UPA / Pronto-Socorro adulto com condutas rápidas, prescrição na unidade e receita para casa.",
    ),
    PdfSpec(
        filename="Prescrição_no_Pronto_Socorro_Ficha_Verde_Adulto_Prescrevendo.pdf",
        area="upa",
        default_setting="ps",
        is_pediatric=False,
        pages_per_chunk=5,
        skip_first_pages=4,
        style_hint="Manual Prescrevendo Ficha Verde Adulto: manejo clínico + tabelas de prescrição prática no PS e ambulatorial.",
    ),
    PdfSpec(
        filename="Prescrição_no_Pronto_Socorro_Ficha_Vermelha_Adulto_Prescrevendo.pdf",
        area="sala_vermelha",
        default_setting="sala_vermelha",
        is_pediatric=False,
        pages_per_chunk=5,
        skip_first_pages=4,
        style_hint="Manual Prescrevendo Ficha Amarela/Vermelha Adulto: emergências, estabilização, prescrição em sala vermelha/enfermaria.",
    ),
]


def normalize_key(text: str) -> str:
    nfkd = unicodedata.normalize("NFKD", text)
    ascii_only = "".join(ch for ch in nfkd if not unicodedata.combining(ch))
    return re.sub(r"[^a-z0-9]+", "", ascii_only.lower())


def slugify(text: str) -> str:
    nfkd = unicodedata.normalize("NFKD", text)
    ascii_only = "".join(ch for ch in nfkd if not unicodedata.combining(ch))
    slug = re.sub(r"[^a-z0-9]+", "-", ascii_only.lower()).strip("-")
    return slug[:96] or "protocolo"


def resolve_pdf_path(spec: PdfSpec, pdfs_dir: Path) -> Path | None:
    direct = pdfs_dir / spec.filename
    if direct.exists():
        return direct

    target_key = normalize_key(spec.filename)
    for candidate in pdfs_dir.glob("*.pdf"):
        if normalize_key(candidate.name) == target_key:
            return candidate

    # Fallback por substring principal (ex: sem símbolo ° ou _1)
    stem_key = normalize_key(Path(spec.filename).stem)
    for candidate in pdfs_dir.glob("*.pdf"):
        cand_key = normalize_key(candidate.stem)
        if stem_key in cand_key or cand_key in stem_key:
            return candidate
    return None


def load_progress() -> dict[str, Any]:
    if PROGRESS_FILE.exists():
        try:
            return json.loads(PROGRESS_FILE.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            return {"completed_chunks": {}, "total_upserted": 0}
    return {"completed_chunks": {}, "total_upserted": 0}


def save_progress(progress: dict[str, Any]) -> None:
    PROGRESS_FILE.write_text(
        json.dumps(progress, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )


def build_extraction_prompt(spec: PdfSpec, chunk_text: str, page_start: int, page_end: int) -> str:
    pediatric_instruction = ""
    if spec.is_pediatric:
        pediatric_instruction = """
ATENÇÃO — PROTOCOLO PEDIÁTRICO:
- Marque `"is_pediatric": true` em todos os protocolos pediátricos.
- Para cada medicamento calculado por peso (mg/kg/dia ou mg/kg/dose), preencha o array `"dose_formulas"` com objetos:
  {
    "drug": "Nome e apresentação (ex: Amoxicilina 250 mg/5 mL)",
    "concentration_mg_per_ml": 50,
    "drops_per_ml": null,
    "mg_per_kg_per_day": 50,
    "mg_per_kg_per_dose": null,
    "doses_per_day": 3,
    "max_single_dose_mg": 500,
    "max_daily_dose_mg": 1500,
    "unit": "mL",
    "route": "VO",
    "schedule_label": "de 8/8h por 7 a 10 dias",
    "notes": "Usar 90 mg/kg/dia se OMA grave ou uso recente de ATB"
  }
  (Use `drops_per_ml: 20` e `unit: "gotas"` para gotas como dipirona 500 mg/mL, paracetamol 200 mg/mL, ibuprofeno 50 ou 100 mg/mL.)
"""

    return f"""Você é um médico editor especialista em protocolos clínicos rápidos (leitura em 10 segundos no plantão/ambulatório) para o app "Internato de Bolso".

Analise o trecho das páginas {page_start}–{page_end} do PDF `{spec.filename}`.
Contexto do material: {spec.style_hint}
Área padrão: `{spec.area}` | Cenário padrão: `{spec.default_setting}`

TAREFA:
Extraia CADA protocolo/tema/receita clínica completa presente neste trecho em um objeto JSON com a chave `"protocols"` (lista de protocolos).
Se o trecho contiver APENAS capa, sumário, prefácio, dedicatória, agradecimentos ou referências bibliográficas sem protocolo clínico, retorne `{{"protocols": []}}`.

SCHEMA EXATO DE CADA ITEM EM `"protocols"`:
{{
  "title": "Nome claro e direto do protocolo/doença (ex: Otite Média Aguda, Hipertensão Arterial Sistêmica — Início)",
  "subarea": "Capítulo ou subespecialidade (ex: Cardiologia, Infectologia, Pré-natal, Dermatoses Infecciosas)",
  "area": "{spec.area}",
  "setting": "ambulatorio | ps | enfermaria | sala_vermelha",
  "settings": ["lista de 1 ou mais cenários aplicáveis dentre: ambulatorio, ps, enfermaria, sala_vermelha"],
  "cid10": "Código CID-10 principal se houver (ex: J18.9, I10, N39.0) ou string vazia",
  "recipe_type": "Badge do tipo se houver (ex: RECEITA SIMPLES, ANTIMICROBIANO · 2 VIAS, CONTROLE ESPECIAL, PLANTÃO · USO NA UNIDADE) ou string vazia",
  "summary": "Resumo objetivo de 1 a 3 linhas (indicação clínica / ponto-chave para decisão rápida)",
  "prescriptions": [
    {{
      "drug": "Nome do medicamento + concentração/apresentação",
      "route": "VO | EV | IM | SC | Tópico | Inalatório | Ocular | Otológico | Vaginal",
      "posology": "Posologia exata, diluição se EV, intervalo e duração",
      "quantity": "Quantidade a dispensar (ex: 1 caixa, 1 frasco) ou string vazia",
      "notes": "Observação prática / diluição / alternativa breve ou string vazia",
      "group": "Opcional: ex: Na unidade (PS), Receita para casa, 1ª escolha, Alternativa"
    }}
  ],
  "exams": "Exames a solicitar + critérios diagnósticos / escores clínicos relevantes (em tópicos claros separados por quebra de linha)",
  "patient_guidance": "Orientações práticas ao paciente e medidas não farmacológicas (em tópicos)",
  "red_flags": "Sinais de alarme, critérios de internação, encaminhamento ou alertas críticos de segurança (gestação/renal/interações)",
  "sus_alternative": "Opções equivalentes disponíveis na RENAME / SUS quando faltar o medicamento na unidade (ou string vazia se não constar)",
  "is_pediatric": {str(spec.is_pediatric).lower()},
  "dose_formulas": [],
  "source_page": {page_start}
}}

REGRAS DE FIDELIDADE CLÍNICA:
- NÃO invente doses, medicamentos ou critérios que não estejam no texto fornecido.
- Mantenha todas as doses, concentrações, intervalos, diluições e durações FIÉIS ao PDF original.
- Se um protocolo estiver parcialmente cortado sem prescrição nem conduta útil, ignore-o ou só inclua se tiver conteúdo clínico completo.
- Responda APENAS com JSON válido contendo `{{"protocols": [...]}}`.
{pediatric_instruction}

=== CONTEÚDO EXTRAÍDO DO PDF (PÁGINAS {page_start} A {page_end}) ===
{chunk_text}
"""


@retry(
    retry=retry_if_exception_type(Exception),
    wait=wait_exponential(multiplier=2, min=3, max=45),
    stop=stop_after_attempt(4),
    reraise=True,
)
def call_gemini_extract(
    client: genai.Client,
    model_name: str,
    prompt: str,
) -> list[dict[str, Any]]:
    response = client.models.generate_content(
        model=model_name,
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            temperature=0.1,
        ),
    )
    raw_text = (response.text or "").strip()
    if not raw_text:
        return []
    parsed = json.loads(raw_text)
    if isinstance(parsed, dict) and isinstance(parsed.get("protocols"), list):
        return [item for item in parsed["protocols"] if isinstance(item, dict)]
    if isinstance(parsed, list):
        return [item for item in parsed if isinstance(item, dict)]
    return []


def sanitize_protocol(raw: dict[str, Any], spec: PdfSpec, page_start: int) -> dict[str, Any] | None:
    title = str(raw.get("title") or "").strip()
    if len(title) < 3:
        return None

    area = str(raw.get("area") or spec.area).strip().lower()
    if area not in VALID_AREAS:
        area = spec.area

    setting = str(raw.get("setting") or spec.default_setting).strip().lower()
    if setting not in VALID_SETTINGS:
        setting = spec.default_setting

    raw_settings = raw.get("settings")
    if isinstance(raw_settings, list):
        settings = [
            str(s).strip().lower()
            for s in raw_settings
            if str(s).strip().lower() in VALID_SETTINGS
        ]
    else:
        settings = []
    if setting not in settings:
        settings.insert(0, setting)

    prescriptions = raw.get("prescriptions")
    if not isinstance(prescriptions, list):
        prescriptions = []

    dose_formulas = raw.get("dose_formulas")
    if not isinstance(dose_formulas, list):
        dose_formulas = []

    is_pediatric = bool(raw.get("is_pediatric", spec.is_pediatric)) or bool(dose_formulas)

    source_page = raw.get("source_page")
    try:
        source_page_int = int(source_page) if source_page is not None else page_start
    except (TypeError, ValueError):
        source_page_int = page_start

    slug = f"{area}-{slugify(title)}"

    return {
        "slug": slug,
        "area": area,
        "subarea": str(raw.get("subarea") or "").strip(),
        "setting": setting,
        "settings": settings,
        "title": title,
        "cid10": str(raw.get("cid10") or "").strip(),
        "recipe_type": str(raw.get("recipe_type") or "").strip(),
        "summary": str(raw.get("summary") or "").strip(),
        "exams": str(raw.get("exams") or "").strip(),
        "prescriptions": prescriptions,
        "patient_guidance": str(raw.get("patient_guidance") or "").strip(),
        "red_flags": str(raw.get("red_flags") or "").strip(),
        "sus_alternative": str(raw.get("sus_alternative") or "").strip(),
        "is_pediatric": is_pediatric,
        "dose_formulas": dose_formulas,
        "source_file": spec.filename,
        "source_page": source_page_int,
    }


def extract_page_chunks(doc: fitz.Document, spec: PdfSpec) -> list[tuple[int, int, str]]:
    chunks: list[tuple[int, int, str]] = []
    total_pages = len(doc)
    start_idx = min(spec.skip_first_pages, total_pages)

    for idx in range(start_idx, total_pages, spec.pages_per_chunk):
        end_idx = min(idx + spec.pages_per_chunk, total_pages)
        parts: list[str] = []
        for p in range(idx, end_idx):
            text = doc[p].get_text("text").strip()
            if len(text) < 40:
                continue
            parts.append(f"--- PÁGINA {p + 1} ---\n{text}")
        if parts:
            chunks.append((idx + 1, end_idx, "\n\n".join(parts)))
    return chunks


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Ingere os 8 PDFs clínicos da pasta pdfs/ para a tabela protocols no Supabase."
    )
    parser.add_argument(
        "--pdf",
        type=str,
        default="",
        help="Filtrar apenas PDFs cujo nome contenha este texto.",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Extrai com o Gemini e imprime resumo sem gravar no Supabase nem no progress.json.",
    )
    parser.add_argument(
        "--reset",
        action="store_true",
        help="Limpa scripts/progress.json antes de iniciar.",
    )
    parser.add_argument(
        "--limit",
        type=int,
        default=0,
        help="Processa no máximo N blocos por execução (útil para testar).",
    )
    parser.add_argument(
        "--model",
        type=str,
        default=DEFAULT_MODEL,
        help=f"Modelo Gemini (padrão: {DEFAULT_MODEL}).",
    )
    parser.add_argument(
        "--delay",
        type=float,
        default=1.5,
        help="Pausa em segundos entre chamadas ao Gemini (padrão: 1.5s).",
    )
    args = parser.parse_args()

    load_dotenv(ROOT_DIR / ".env")

    gemini_api_key = os.getenv("GEMINI_API_KEY", "").strip()
    supabase_url = (
        os.getenv("SUPABASE_URL") or os.getenv("VITE_SUPABASE_URL") or ""
    ).strip()
    supabase_service_key = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip()

    if not gemini_api_key:
        print("ERRO: Defina GEMINI_API_KEY no arquivo .env.", file=sys.stderr)
        return 1

    if not args.dry_run and (not supabase_url or not supabase_service_key):
        print(
            "ERRO: Defina SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no arquivo .env (ou use --dry-run).",
            file=sys.stderr,
        )
        return 1

    if not PDFS_DIR.exists():
        PDFS_DIR.mkdir(parents=True, exist_ok=True)
        print(f"Pasta criada: {PDFS_DIR}")
        print("Coloque os 8 PDFs de referência nessa pasta e execute o script novamente.")
        return 1

    if args.reset and PROGRESS_FILE.exists():
        PROGRESS_FILE.unlink()
        print("progress.json resetado.")

    progress = load_progress()
    completed_chunks: dict[str, list[str]] = progress.setdefault("completed_chunks", {})

    gemini_client = genai.Client(api_key=gemini_api_key)
    supabase_client: Client | None = (
        None if args.dry_run else create_client(supabase_url, supabase_service_key)
    )

    chunks_processed_this_run = 0
    upserted_this_run = 0

    for spec in PDF_SPECS:
        if args.pdf and normalize_key(args.pdf) not in normalize_key(spec.filename):
            continue

        pdf_path = resolve_pdf_path(spec, PDFS_DIR)
        if not pdf_path:
            print(f"[PULADO] PDF não encontrado em pdfs/: {spec.filename}")
            continue

        print(f"\n=== Processando: {pdf_path.name} (área={spec.area}, ped={spec.is_pediatric}) ===")
        done_list = set(completed_chunks.get(spec.filename, []))

        with fitz.open(pdf_path) as doc:
            chunks = extract_page_chunks(doc, spec)

        print(f"Total de blocos extraíveis: {len(chunks)} (já concluídos: {len(done_list)})")

        for page_start, page_end, chunk_text in chunks:
            chunk_id = f"{page_start}-{page_end}"
            if chunk_id in done_list:
                continue

            if args.limit > 0 and chunks_processed_this_run >= args.limit:
                print(f"\nLimite de {args.limit} blocos atingido nesta execução.")
                return 0

            print(f"  -> Páginas {page_start}-{page_end}...", end=" ", flush=True)
            prompt = build_extraction_prompt(spec, chunk_text, page_start, page_end)

            try:
                extracted = call_gemini_extract(gemini_client, args.model, prompt)
            except Exception as exc:
                print(f"FALHOU ({exc})")
                continue

            rows: list[dict[str, Any]] = []
            seen_slugs: set[str] = set()
            for item in extracted:
                clean = sanitize_protocol(item, spec, page_start)
                if clean and clean["slug"] not in seen_slugs:
                    seen_slugs.add(clean["slug"])
                    rows.append(clean)

            if args.dry_run:
                titles = ", ".join(r["title"] for r in rows) if rows else "(nenhum protocolo)"
                print(f"[DRY-RUN] {len(rows)} protocolo(s): {titles}")
            else:
                if rows and supabase_client is not None:
                    supabase_client.table("protocols").upsert(
                        rows,
                        on_conflict="slug",
                    ).execute()
                    upserted_this_run += len(rows)
                    progress["total_upserted"] = progress.get("total_upserted", 0) + len(rows)
                done_list.add(chunk_id)
                completed_chunks[spec.filename] = sorted(done_list)
                save_progress(progress)
                print(f"OK ({len(rows)} protocolo(s) enviados)")

            chunks_processed_this_run += 1
            if args.delay > 0:
                time.sleep(args.delay)

    print(
        f"\nConcluído! Blocos processados agora: {chunks_processed_this_run} | "
        f"Protocolos enviados agora: {upserted_this_run}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
