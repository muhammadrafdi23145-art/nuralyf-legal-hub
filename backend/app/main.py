from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.schemas.contract_review import (
    ContractReviewRequest,
    ContractReviewResponse,
)
from app.agents.contract_review_agent import run_contract_review
from app.schemas.nda_triage import NdaTriageRequest, NdaTriageResponse
from app.agents.nda_triage_agent import run_nda_triage
from app.schemas.legal_risk import LegalRiskRequest, LegalRiskResponse
from app.agents.legal_risk_agent import run_legal_risk
from app.schemas.compliance import ComplianceRequest, ComplianceResponse
from app.agents.compliance_agent import run_compliance_check
from app.schemas.docx import DocxRequest, DocxResponse
from app.agents.docx_agent import run_docx_redline
from app.schemas.sql_queries import SqlQueryRequest, SqlQueryResponse
from app.agents.sql_queries_agent import run_sql_query_generator

app = FastAPI(title="Nuralyf Legal Hub API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "Nuralyf Legal Hub API"}

@app.post("/api/v1/contract-review/analyze", response_model=ContractReviewResponse)
def contract_review_analyze(payload: ContractReviewRequest):
    return run_contract_review(payload)

@app.post("/api/v1/nda-triage/analyze", response_model=NdaTriageResponse)
def nda_triage_analyze(payload: NdaTriageRequest):
    return run_nda_triage(payload)

@app.post("/api/v1/legal-risk/analyze", response_model=LegalRiskResponse)
def legal_risk_analyze(payload: LegalRiskRequest):
    return run_legal_risk(payload)

@app.post("/api/v1/compliance/check", response_model=ComplianceResponse)
def compliance_check(payload: ComplianceRequest):
    return run_compliance_check(payload)

@app.post("/api/v1/docx/redline", response_model=DocxResponse)
def docx_redline(payload: DocxRequest):
    return run_docx_redline(payload)

@app.post("/api/v1/sql-queries/generate", response_model=SqlQueryResponse)
def sql_queries_generate(payload: SqlQueryRequest):
    return run_sql_query_generator(payload)