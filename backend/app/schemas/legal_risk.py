from pydantic import BaseModel, Field
from typing import List


class LegalRiskRequest(BaseModel):
    initiative_title: str = Field(
        ...,
        example="Peluncuran Fitur AI Voice Cloning & Penyimpanan Data Suara Pengguna",
    )
    jurisdiction: str = Field(
        default="Indonesia (UU PDP & Komdigi)",
        example="Indonesia (UU PDP & Komdigi)",
    )
    description: str = Field(
        ...,
        example="Aplikasi merekam suara pengguna untuk membuat kloning suara otomatis. Data audio disimpan di server pihak ketiga di luar negeri dan berpotensi digunakan untuk melatih model AI internal.",
    )


class RiskItem(BaseModel):
    category: str  # e.g. Data Privacy, IP / Hak Cipta, Consumer Protection, Liability
    severity: str  # Low, Medium, High, Critical
    exposure_summary: str
    mitigation_plan: str


class LegalRiskResponse(BaseModel):
    initiative_title: str
    overall_exposure_level: str  # Low, Medium, High, Critical
    executive_summary: str
    flagged_risks: List[RiskItem]
    immediate_actions: List[str]