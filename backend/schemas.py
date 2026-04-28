import datetime
from typing import List, Optional

from pydantic import BaseModel, Field


class ResumeCreate(BaseModel):
    content: str = Field(..., min_length=1)


class ResumeResponse(BaseModel):
    id: int
    content: str
    updated_at: Optional[datetime.datetime] = None

    class Config:
        from_attributes = True


class JDAnalyzeRequest(BaseModel):
    jd_text: str = Field(..., min_length=1)


class JDAnalyzeResponse(BaseModel):
    required_skills: List[str]
    nice_to_have_skills: List[str]
    experience_level: str
    role_type: str
    match_score: int
    matched_skills: List[str]
    missing_skills: List[str]
    improvement_suggestion: str


class ApplicationBase(BaseModel):
    company: str = Field(..., min_length=1)
    role: str = Field(..., min_length=1)
    date_applied: datetime.date


class ApplicationCreate(ApplicationBase):
    status: str = "Applied"


class ApplicationUpdate(BaseModel):
    company: Optional[str] = None
    role: Optional[str] = None
    date_applied: Optional[datetime.date] = None
    status: Optional[str] = None


class ApplicationResponse(BaseModel):
    id: int
    company: str
    role: str
    date_applied: datetime.date
    status: str

    class Config:
        from_attributes = True


class StatsResponse(BaseModel):
    total_applications: int
    response_rate: float
    top_missing_skills: List[str]
