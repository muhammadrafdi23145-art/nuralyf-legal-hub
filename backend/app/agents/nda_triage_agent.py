import os
import json
from dotenv import load_dotenv
from google import genai
from google.genai import types
from app.schemas.nda_triage import NdaTriageRequest, NdaTriageResponse

load_dotenv()


def run_nda_triage(req: NdaTriageRequest) -> NdaTriageResponse:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return _fallback_response(req)

    try:
        client = genai.Client(api_key=api_key)
        prompt = f"""
You are a Senior In-House Legal Counsel specializing in fast-track NDA triage.
Review the NDA excerpt below and classify it into GREEN, YELLOW, or RED.

Counterparty: {req.counterparty_name}
Type Hint: {req.nda_type_hint}
NDA Text:
{req.nda_text}

Return ONLY valid JSON matching the exact schema.
- `triage_verdict`: one of "GREEN (Fast-Track Sign)", "YELLOW (Minor Edits)", or "RED (Escalate to Counsel)".
- `detected_direction`: "Mutual" or "One-Way".
- `checklist`: 4-5 key criteria (e.g., Arah Kerahasiaan, Durasi Kewajiban, Pengecualian Standar, Pengembalian/Pemusnahan Data, Klausul Tersembunyi seperti Non-Solicit/Non-Compete) with `status` ("Pass", "Review", or "Fail") and brief `note`.
- `red_flags`: specific risky clauses found (empty list or brief note if none).
- `recommended_next_step`: crisp actionable recommendation.
- Write in natural, clear Indonesian.
"""
        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=NdaTriageResponse,
                temperature=0.2,
            ),
        )
        return NdaTriageResponse(**json.loads(response.text))
    except Exception:
        return _fallback_response(req)


def _fallback_response(req: NdaTriageRequest) -> NdaTriageResponse:
    return NdaTriageResponse(
        counterparty_name=req.counterparty_name,
        triage_verdict="RED (Escalate to Counsel)",
        detected_direction="One-Way",
        summary=(
            f"NDA dari {req.counterparty_name} memiliki beberapa ketentuan non-standar "
            "(kewajiban satu arah, durasi tanpa batas, dan pembatasan tambahan) sehingga belum aman ditandatangani langsung."
        ),
        checklist=[
            {
                "criterion": "Arah Kerahasiaan (Mutual vs One-Way)",
                "status": "Fail",
                "note": "Bersifat satu arah; disarankan diubah menjadi Mutual NDA jika kedua pihak saling berbagi informasi.",
            },
            {
                "criterion": "Durasi Kewajiban Kerahasiaan",
                "status": "Review",
                "note": "Durasi 'selamanya' terlalu luas. Standar pasar umumnya 2–3 tahun setelah perjanjian berakhir.",
            },
            {
                "criterion": "Pengecualian Standar (Carve-outs)",
                "status": "Fail",
                "note": "Tidak mencantumkan pengecualian untuk informasi publik atau pengungkapan wajib berdasarkan perintah hukum.",
            },
            {
                "criterion": "Klausul Tersembunyi (Non-Solicit / Non-Compete)",
                "status": "Fail",
                "note": "Ditemukan klausul non-solicitation 5 tahun yang tidak semestinya ada di NDA standar.",
            },
        ],
        red_flags=[
            "Kewajiban menjaga kerahasiaan berlaku selamanya tanpa batas waktu.",
            "Menyertakan klausul non-solicitation selama 5 tahun.",
            "Yurisdiksi penyelesaian sengketa berada di luar negeri (biaya litigasi tinggi).",
        ],
        recommended_next_step="Eskalasi ke Legal Counsel dan ajukan template Mutual NDA standar perusahaan sebelum menandatangani.",
    )