from pydantic import BaseModel, Field
from typing import List


class DocxRequest(BaseModel):
    document_title: str = Field(
        ...,
        example="Addendum Perjanjian Kerahasiaan (NDA) — Versi Revisi",
    )
    revision_goal: str = Field(
        default="Seimbangkan hak kedua belah pihak & batasi risiko tanggung jawab",
        example="Seimbangkan hak kedua belah pihak & batasi risiko tanggung jawab",
    )
    original_text: str = Field(
        ...,
        example="Pihak Penerima wajib menjaga kerahasiaan seluruh informasi tanpa batas waktu dan menanggung seluruh kerugian yang timbul tanpa batasan nilai.",
    )


class TrackedChange(BaseModel):
    section: str
    deleted_text: str
    inserted_text: str
    comment_reason: str


class DocxResponse(BaseModel):
    document_title: str
    summary: str
    tracked_changes: List[TrackedChange]
    clean_final_text: str