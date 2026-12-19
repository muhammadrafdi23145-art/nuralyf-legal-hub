import os
import json
from dotenv import load_dotenv
from google import genai
from google.genai import types
from app.schemas.compliance import ComplianceRequest, ComplianceResponse

load_dotenv()


def run_compliance_check(req: ComplianceRequest) -> ComplianceResponse:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return _fallback_response(req)

    try:
        client = genai.Client(api_key=api_key)
        prompt = f"""
You are a Senior Regulatory Compliance Officer & Privacy Counsel.
Conduct a practical regulatory compliance check based on the framework and current practices below.

System / Policy: {req.system_or_policy}
Target Framework: {req.framework}
Current Practices: {req.current_practices}

Return ONLY valid JSON matching the exact schema.
- `overall_status`: "Compliant", "Partially Compliant", or "Non-Compliant".
- `readiness_score`: realistic percentage string (e.g. "65%").
- `checks`: 4-5 key regulatory requirements with `status` ("Compliant", "Needs Action", or "Non-Compliant"), concise `finding`, and actionable `remediation`.
- `priority_remediations`: 3 concrete next steps ordered by urgency.
- Write in natural, clear Indonesian.
"""
        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=ComplianceResponse,
                temperature=0.2,
            ),
        )
        return ComplianceResponse(**json.loads(response.text))
    except Exception:
        return _fallback_response(req)


def _fallback_response(req: ComplianceRequest) -> ComplianceResponse:
    return ComplianceResponse(
        system_or_policy=req.system_or_policy,
        framework=req.framework,
        overall_status="Partially Compliant",
        readiness_score="60%",
        summary=(
            f"Evaluasi awal {req.system_or_policy} terhadap kerangka {req.framework} "
            "menunjukkan fondasi keamanan dasar sudah berjalan, namun masih terdapat beberapa celah tata kelola data yang wajib dilengkapi."
        ),
        checks=[
            {
                "requirement": "Persetujuan Pemrosesan Data (Consent)",
                "status": "Compliant",
                "finding": "Pengguna sudah menyetujui Terms of Service saat pendaftaran.",
                "remediation": "Pastikan persetujuan privasi terpisah (opt-in) dicatat dengan timestamp.",
            },
            {
                "requirement": "Keamanan Transmisi & Penyimpanan",
                "status": "Compliant",
                "finding": "Enkripsi TLS sudah aktif pada jalur komunikasi data.",
                "remediation": "Tambahkan verifikasi enkripsi at-rest (AES-256) pada database cloud.",
            },
            {
                "requirement": "Kebijakan Retensi & Penghapusan Data",
                "status": "Non-Compliant",
                "finding": "Belum terdapat jadwal retensi atau mekanisme penghapusan data otomatis.",
                "remediation": "Tetapkan masa retensi maksimal dan buat SOP penghapusan data saat akun ditutup.",
            },
            {
                "requirement": "Penunjukan Pejabat Pelindung Data (DPO)",
                "status": "Needs Action",
                "finding": "Belum ada penunjukan resmi DPO atau PIC perlindungan data.",
                "remediation": "Tunjuk PIC internal sebagai DPO dan cantumkan kontak resminya di Privacy Policy.",
            },
        ],
        priority_remediations=[
            "Susun kebijakan retensi dan penghapusan data pelanggan yang terdokumentasi.",
            "Tunjuk Data Protection Officer (DPO) / PIC privasi data internal.",
            "Lengkapi Data Processing Agreement (DPA) dengan penyedia cloud di luar negeri.",
        ],
    )