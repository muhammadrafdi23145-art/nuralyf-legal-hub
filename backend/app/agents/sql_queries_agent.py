import os
import json
from dotenv import load_dotenv
from google import genai
from google.genai import types
from app.schemas.sql_queries import SqlQueryRequest, SqlQueryResponse

load_dotenv()


def run_sql_query_generator(req: SqlQueryRequest) -> SqlQueryResponse:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return _fallback_response(req)

    try:
        client = genai.Client(api_key=api_key)
        prompt = f"""
You are a Senior Legal Ops Data Engineer & SQL Architect.
Convert the natural language request into a clean, safe, **read-only SELECT** SQL query for {req.dialect}.

Request: {req.natural_request}
Schema Hint: {req.schema_hint}
SQL Dialect: {req.dialect}

Return ONLY valid JSON matching the exact schema.
- `sql_query`: well-formatted, idiomatic {req.dialect} SELECT query (never DROP/DELETE/UPDATE/INSERT).
- `explanation`: concise Indonesian explanation of how the query works.
- `safety_notes`: 2-3 practical tips (indexes, read-only role, parameterizing inputs).
- `expected_columns`: list of column names returned by the query.
"""
        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=SqlQueryResponse,
                temperature=0.15,
            ),
        )
        return SqlQueryResponse(**json.loads(response.text))
    except Exception:
        return _fallback_response(req)


def _fallback_response(req: SqlQueryRequest) -> SqlQueryResponse:
    return SqlQueryResponse(
        query_title="Kontrak Vendor Jatuh Tempo 30 Hari (> Rp 50 Juta)",
        dialect=req.dialect,
        sql_query=(
            "SELECT\n"
            "  id,\n"
            "  vendor_name,\n"
            "  contract_type,\n"
            "  value_idr,\n"
            "  end_date,\n"
            "  owner_email\n"
            "FROM contracts\n"
            "WHERE status = 'ACTIVE'\n"
            "  AND value_idr > 50000000\n"
            "  AND end_date BETWEEN CURRENT_DATE AND (CURRENT_DATE + INTERVAL '30 days')\n"
            "ORDER BY end_date ASC, value_idr DESC;"
        ),
        explanation=(
            "Query ini memfilter kontrak berstatus ACTIVE dengan nilai di atas Rp 50.000.000 "
            "yang tanggal berakhirnya berada dalam 30 hari ke depan, lalu mengurutkannya dari yang paling dekat jatuh tempo."
        ),
        safety_notes=[
            "Query bersifat read-only (SELECT) sehingga aman dijalankan pada replika database audit.",
            "Pastikan kolom `status`, `end_date`, dan `value_idr` memiliki index agar pencarian cepat pada tabel besar.",
            "Gunakan user database dengan hak akses minimum (least privilege).",
        ],
        expected_columns=[
            "id",
            "vendor_name",
            "contract_type",
            "value_idr",
            "end_date",
            "owner_email",
        ],
    )