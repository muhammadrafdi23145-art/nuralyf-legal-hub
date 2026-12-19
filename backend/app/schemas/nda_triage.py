from pydantic import BaseModel, Field
from typing import List


class NdaTriageRequest(BaseModel):
    counterparty_name: str = Field(..., example="PT Mitra Teknologi Nusantara")
    nda_type_hint: str = Field(default="Auto-detect", example="Mutual / One-Way")
    nda_text: str = Field(
        ...,
        example="Perjanjian ini bersifat satu arah di mana Penerima wajib menjaga seluruh informasi selamanya tanpa pengecualian hukum, serta menyetujui klausul non-solicitation selama 5 tahun dan yurisdiksi pengadilan di luar negeri.",
    )


class NdaCheckItem(BaseModel):
    criterion: str
    status: str  # Pass, Review, Fail
    note: str


class NdaTriageResponse(BaseModel):
    counterparty_name: str
    triage_verdict: str  # GREEN (Fast-Track Sign), YELLOW (Minor Edits), RED (Escalate to Counsel)
    detected_direction: str  # Mutual atau One-Way
    summary: str
    checklist: List[NdaCheckItem]
    red_flags: List[str]
    recommended_next_step: str