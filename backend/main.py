from typing import List

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func
from sqlalchemy.orm import Session

from ai_service import AIServiceError, analyze_job_description
from database import Base, engine, get_db
from models import Application, ApplicationStatus, JobAnalysis, Resume
from schemas import (
    ApplicationCreate,
    ApplicationResponse,
    ApplicationUpdate,
    JDAnalyzeRequest,
    JDAnalyzeResponse,
    ResumeCreate,
    ResumeResponse,
    StatsResponse,
)

load_dotenv()
Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Job Application Tracker API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _normalize_status(status: str) -> ApplicationStatus:
    normalized = status.strip().lower()
    mapping = {
        "applied": ApplicationStatus.APPLIED,
        "oa": ApplicationStatus.OA,
        "interview": ApplicationStatus.INTERVIEW,
        "offer": ApplicationStatus.OFFER,
        "rejected": ApplicationStatus.REJECTED,
    }
    if normalized not in mapping:
        raise HTTPException(status_code=400, detail="Invalid status value.")
    return mapping[normalized]


@app.post("/resume", response_model=ResumeResponse)
def save_resume(payload: ResumeCreate, db: Session = Depends(get_db)):
    existing = db.query(Resume).first()
    if existing:
        existing.content = payload.content
        db.add(existing)
        db.commit()
        db.refresh(existing)
        return existing

    resume = Resume(content=payload.content)
    db.add(resume)
    db.commit()
    db.refresh(resume)
    return resume


@app.get("/resume", response_model=ResumeResponse)
def get_resume(db: Session = Depends(get_db)):
    resume = db.query(Resume).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found.")
    return resume


@app.post("/analyze-jd", response_model=JDAnalyzeResponse)
def analyze_jd(payload: JDAnalyzeRequest, db: Session = Depends(get_db)):
    resume = db.query(Resume).first()
    if not resume:
        raise HTTPException(status_code=400, detail="Please save resume first.")

    try:
        result = analyze_job_description(payload.jd_text, resume.content)
    except AIServiceError:
        raise HTTPException(
            status_code=503,
            detail="AI analysis is unavailable right now. Please try again shortly.",
        )

    analysis = JobAnalysis(
        jd_text=payload.jd_text,
        required_skills_csv=",".join(result["required_skills"]),
        nice_to_have_skills_csv=",".join(result["nice_to_have_skills"]),
        missing_skills_csv=",".join(result["missing_skills"]),
    )
    db.add(analysis)
    db.commit()

    return result


@app.get("/applications", response_model=List[ApplicationResponse])
def list_applications(db: Session = Depends(get_db)):
    return db.query(Application).order_by(Application.date_applied.desc()).all()


@app.post("/applications", response_model=ApplicationResponse)
def create_application(payload: ApplicationCreate, db: Session = Depends(get_db)):
    application = Application(
        company=payload.company,
        role=payload.role,
        date_applied=payload.date_applied,
        status=_normalize_status(payload.status),
    )
    db.add(application)
    db.commit()
    db.refresh(application)
    return application


@app.patch("/applications/{application_id}", response_model=ApplicationResponse)
def update_application(
    application_id: int, payload: ApplicationUpdate, db: Session = Depends(get_db)
):
    app_row = db.query(Application).filter(Application.id == application_id).first()
    if not app_row:
        raise HTTPException(status_code=404, detail="Application not found.")

    if payload.company is not None:
        app_row.company = payload.company
    if payload.role is not None:
        app_row.role = payload.role
    if payload.date_applied is not None:
        app_row.date_applied = payload.date_applied
    if payload.status is not None:
        app_row.status = _normalize_status(payload.status)

    db.add(app_row)
    db.commit()
    db.refresh(app_row)
    return app_row


@app.delete("/applications/{application_id}")
def delete_application(application_id: int, db: Session = Depends(get_db)):
    app_row = db.query(Application).filter(Application.id == application_id).first()
    if not app_row:
        raise HTTPException(status_code=404, detail="Application not found.")

    db.delete(app_row)
    db.commit()
    return {"ok": True}


@app.get("/stats", response_model=StatsResponse)
def get_stats(db: Session = Depends(get_db)):
    total = db.query(func.count(Application.id)).scalar() or 0
    responded = (
        db.query(func.count(Application.id))
        .filter(Application.status != ApplicationStatus.APPLIED)
        .scalar()
        or 0
    )
    response_rate = round((responded / total) * 100, 2) if total > 0 else 0.0

    analyses = db.query(JobAnalysis).order_by(JobAnalysis.created_at.desc()).all()
    skill_counts = {}
    for item in analyses:
        if not item.missing_skills_csv:
            continue
        for skill in [s.strip() for s in item.missing_skills_csv.split(",") if s.strip()]:
            skill_counts[skill] = skill_counts.get(skill, 0) + 1

    top_missing = [
        skill for skill, _ in sorted(skill_counts.items(), key=lambda x: x[1], reverse=True)[:8]
    ]

    return StatsResponse(
        total_applications=total,
        response_rate=response_rate,
        top_missing_skills=top_missing,
    )
