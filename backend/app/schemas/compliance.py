from pydantic import BaseModel, Field
from typing import List


class ComplianceRequest(BaseModel):
    system_or_policy: str = Field(
        ...,
        example="Platform SaaS B2B Nuralyf dengan Penyimpanan Data Pelanggan",
    )
    framework: str = Field(
        default="UU PDP (Indonesia) & PSE Komdigi",
        example="UU PDP (Indonesia) & PSE Komdigi",
    )
    current_practices: str = Field(
        ...,
        example="Pengguna sudah menyetujui Terms of Service saat daftar, data disimpan di server cloud region Singapura dengan enkripsi TLS. Namun belum ada kebijakan retensi data otomatis dan belum menunjuk Data Protection Officer (DPO).",
    )


class ComplianceCheckItem(BaseModel):
    requirement: str
    status: str  # Compliant, Needs Action, Non-Compliant
    finding: str
    remediation: str


class ComplianceResponse(BaseModel):
    system_or_policy: str
    framework: str
    overall_status: str  # Compliant, Partially Compliant, Non-Compliant
    readiness_score: str  # e.g. "65%"
    summary: str
    checks: List[ComplianceCheckItem]
    priority_remediations: List[str]