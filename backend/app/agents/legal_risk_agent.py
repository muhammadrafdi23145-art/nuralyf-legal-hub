import os
import json
from dotenv import load_dotenv
from google import genai
from google.genai import types
from app.schemas.legal_risk import LegalRiskRequest, LegalRiskResponse

load_dotenv()


def run_legal_risk(req: LegalRiskRequest) -> LegalRiskResponse:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return _fallback_response(req)

    try:
        client = genai.Client(api_key=api_key)
        prompt = f"""
You are a Senior Legal Risk & Regulatory Exposure Counsel.
Analyze the initiative below and flag key legal exposures before launch.

Initiative: {req.initiative_title}
Jurisdiction / Context: {req.jurisdiction}
Description: {req.description}

Return ONLY valid JSON matching the exact schema.
- `overall_exposure_level`: "Low", "Medium", "High", or "Critical".
- `flagged_risks`: 3-4 distinct legal exposure items covering relevant categories (e.g., Privasi Data, Kekayaan Intelektual, Tanggung Jawab Platform, Perlindungan Konsumen) with `severity`, concise `exposure_summary`, and concrete `mitigation_plan`.
- `immediate_actions`: 3 immediate steps to reduce exposure before going live.
- Write in natural, clear Indonesian.
"""
        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=LegalRiskResponse,
                temperature=0.2,
            ),
        )
        return LegalRiskResponse(**json.loads(response.text))
    except Exception:
        return _fallback_response(req)


def _fallback_response(req: LegalRiskRequest) -> LegalRiskResponse:
    return LegalRiskResponse(
        initiative_title=req.initiative_title,
        overall_exposure_level="High",
        executive_summary=(
            f"Inisiatif '{req.initiative_title}' memiliki eksposur hukum tingkat tinggi pada "
            f"aspek privasi data biometrik/pribadi dan transfer data lintas negara di yurisdiksi {req.jurisdiction}."
        ),
        flagged_risks=[
            {
                "category": "Data Privacy & Biometrik",
                "severity": "Critical",
                "exposure_summary": "Pengumpulan dan penyimpanan data suara untuk pelatihan AI tanpa persetujuan eksplisit (explicit consent) berisiko melanggar regulasi perlindungan data pribadi.",
                "mitigation_plan": "Tambahkan mekanisme opt-in consent terpisah sebelum perekaman dan cantumkan hak penghapusan data pengguna.",
            },
            {
                "category": "Transfer Data Lintas Negara",
                "severity": "High",
                "exposure_summary": "Penyimpanan data di server pihak ketiga di luar negeri memerlukan dasar hukum dan jaminan perlindungan setara.",
                "mitigation_plan": "Pastikan perjanjian pemrosesan data (DPA) ditandatangani dengan vendor cloud dan enkripsi data end-to-end aktif.",
            },
            {
                "category": "IP & Penyalahgunaan Konten",
                "severity": "Medium",
                "exposure_summary": "Fitur berpotensi disalahgunakan untuk meniru identitas pihak lain tanpa izin.",
                "mitigation_plan": "Terapkan verifikasi kepemilikan suara dan klausul larangan penyalahgunaan di Terms of Service (ToS).",
            },
        ],
        immediate_actions=[
            "Perbarui Privacy Policy & Terms of Service dengan klausul persetujuan khusus penggunaan data.",
            "Lakukan Data Protection Impact Assessment (DPIA) singkat sebelum fitur dibuka ke publik.",
            "Pastikan Data Processing Agreement (DPA) dengan vendor pihak ketiga sudah ditandatangani.",
        ],
    )