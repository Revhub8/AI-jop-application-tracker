# AI-Powered Job Application Tracker

A full-stack web app to save your resume, analyze job descriptions with AI, score resume-job fit, and track your job applications in one dashboard.

## Tech Stack

![React](https://img.shields.io/badge/Frontend-React-61DAFB?logo=react&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/UI-TailwindCSS-06B6D4?logo=tailwindcss&logoColor=white)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?logo=fastapi&logoColor=white)
![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?logo=sqlite&logoColor=white)
![SQLAlchemy](https://img.shields.io/badge/ORM-SQLAlchemy-D71F00)
![OpenAI](https://img.shields.io/badge/AI-OpenAI-412991?logo=openai&logoColor=white)
![Gemini](https://img.shields.io/badge/AI-Google_Gemini-4285F4?logo=google&logoColor=white)

## Features

- Resume management (paste or upload `.txt`) and persistent storage in SQLite.
- AI-powered JD analyzer for required skills, nice-to-have skills, role type, and experience level.
- AI-powered resume match score with matched/missing skills and improvement suggestion.
- Application tracker table with add/edit/delete and color-coded statuses.
- Stats panel with total applications, response rate, and top missing skills trends.

## Project Structure

```text
.
├── backend
└── frontend
```

## Local Setup

### 1) Backend (FastAPI)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Set AI provider values inside `backend/.env`:

```env
AI_PROVIDER=openai
OPENAI_API_KEY=your_key_here
GEMINI_API_KEY=
```

If using Gemini instead:

```env
AI_PROVIDER=gemini
OPENAI_API_KEY=
GEMINI_API_KEY=your_key_here
```

Run backend:

```bash
uvicorn main:app --reload
```

Backend runs at `http://127.0.0.1:8000`.

### 2) Frontend (React + Tailwind)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Frontend runs at `http://127.0.0.1:5173`.

## API Endpoints

- `POST /resume` - save resume text
- `GET /resume` - fetch saved resume
- `POST /analyze-jd` - analyze JD + calculate resume match
- `GET /applications` - list applications
- `POST /applications` - add application
- `PATCH /applications/{id}` - update application fields/status
- `DELETE /applications/{id}` - delete application
- `GET /stats` - dashboard stats

## Screenshots

- Dashboard: _Add screenshot here_
- Analyze JD: _Add screenshot here_
- Resume: _Add screenshot here_
- Demo GIF (60-second walk-through): _Add GIF here_

## Notes

- API keys are loaded from `.env` and never hardcoded.
- If AI provider/API fails, frontend shows a friendly error.
- JD analysis page has loading states while AI calls are running.
