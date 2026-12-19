from pydantic import BaseModel, Field
from typing import List


class ContractReviewRequest(BaseModel):
    contract_title: str = Field(
        ...,
        example="Perjanjian Jasa Pengembangan Software (MSA)",
    )
    our_role: str = Field(
        default="Vendor / Penyedia Jasa",
        example="Vendor / Penyedia Jasa",
    )
    contract_text: str = Field(
        ...,
        example="Pasal 4: Pembayaran dilakukan 90 hari setelah invoice diterima. Pasal 7: Vendor menanggung ganti rugi tak terbatas atas segala kerugian tidak langsung.",
    )


class ClauseReview(BaseModel):
    clause_name: str
    risk_level: str  # Low, Medium, High
    issue_summary: str
    suggested_redline: str


class ContractReviewResponse(BaseModel):
    contract_title: str
    overall_risk: str
    executive_summary: str
    clauses: List[ClauseReview]
    missing_protections: List[str]