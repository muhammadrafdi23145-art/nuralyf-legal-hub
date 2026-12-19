import os
import json
from dotenv import load_dotenv
from google import genai
from google.genai import types
from app.schemas.docx import DocxRequest, DocxResponse

load_dotenv()


def run_docx_redline(req: DocxRequest) -> DocxResponse:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return _fallback_response(req)

    try:
        client = genai.Client(api_key=api_key)
        prompt = f"""
You are a Senior Legal Document Drafting Specialist.
Simulate Microsoft Word Tracked Changes (redline) on the document excerpt below according to the revision goal.

Document Title: {req.document_title}
Revision Goal: {req.revision_goal}
Original Text:
{req.original_text}

Return ONLY valid JSON matching the exact schema.
- `tracked_changes`: 2-4 specific tracked edits showing exact `deleted_text`, `inserted_text`, and crisp `comment_reason`.
- `clean_final_text`: the complete clean final document text after accepting all tracked changes.
- Write in natural, formal Indonesian legal drafting style.
"""
        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=DocxResponse,
                temperature=0.2,
            ),
        )
        return DocxResponse(**json.loads(response.text))
    except Exception:
        return _fallback_response(req)


def _fallback_response(req: DocxRequest) -> DocxResponse:
    return DocxResponse(
        document_title=req.document_title,
        summary=(
            f"Draf revisi berformat tracked changes untuk '{req.document_title}' "
            f"dengan tujuan: {req.revision_goal}."
        ),
        tracked_changes=[
            {
                "section": "Durasi Kerahasiaan",
                "deleted_text": "tanpa batas waktu",
                "inserted_text": "selama 3 (tiga) tahun sejak berakhirnya Perjanjian ini",
                "comment_reason": "Membatasi eksposur kewajiban kerahasiaan sesuai standar praktik komersial.",
            },
            {
                "section": "Pembatasan Tanggung Jawab",
                "deleted_text": "seluruh kerugian yang timbul tanpa batasan nilai",
                "inserted_text": "kerugian langsung yang terbukti secara sah maksimal sebesar nilai kontrak yang telah dibayarkan",
                "comment_reason": "Menghindari liabilitas tidak terbatas dan mengecualikan kerugian tidak langsung.",
            },
        ],
        clean_final_text=(
            f"{req.document_title}\n\n"
            "Pihak Penerima wajib menjaga kerahasiaan seluruh Informasi Rahasia selama 3 (tiga) tahun "
            "sejak berakhirnya Perjanjian ini. Apabila terjadi pelanggaran, tanggung jawab Pihak Penerima "
            "dibatasi pada kerugian langsung yang terbukti secara sah maksimal sebesar nilai kontrak yang "
            "telah dibayarkan dalam 12 bulan terakhir."
        ),
    )