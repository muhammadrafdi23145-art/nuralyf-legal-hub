from pydantic import BaseModel, Field
from typing import List


class SqlQueryRequest(BaseModel):
    natural_request: str = Field(
        ...,
        example="Tampilkan semua kontrak vendor yang akan habis masa berlakunya dalam 30 hari ke depan dan memiliki nilai di atas Rp 50 juta",
    )
    dialect: str = Field(default="PostgreSQL", example="PostgreSQL")
    schema_hint: str = Field(
        default="contracts(id, vendor_name, contract_type, value_idr, status, start_date, end_date, owner_email)",
        example="contracts(id, vendor_name, contract_type, value_idr, status, start_date, end_date, owner_email)",
    )


class SqlQueryResponse(BaseModel):
    query_title: str
    dialect: str
    sql_query: str
    explanation: str
    safety_notes: List[str]
    expected_columns: List[str]