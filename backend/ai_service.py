import json
import os
from typing import Any, Dict

import google.generativeai as genai
from openai import OpenAI


class AIServiceError(Exception):
    pass


def _get_provider() -> str:
    return os.getenv("AI_PROVIDER", "openai").strip().lower()


def _extract_json(raw_text: str) -> Dict[str, Any]:
    text = raw_text.strip()
    if "```" in text:
        text = text.replace("```json", "").replace("```", "").strip()
    return json.loads(text)


def analyze_job_description(jd_text: str, resume_text: str) -> Dict[str, Any]:
    prompt = f"""
You are an assistant for job seekers.
Analyze the job description and compare it with the resume.

Return ONLY valid JSON with the exact keys:
required_skills (string array),
nice_to_have_skills (string array),
experience_level (string),
role_type (one of: frontend, backend, data, fullstack),
match_score (integer 0-100),
matched_skills (string array),
missing_skills (string array),
improvement_suggestion (single short sentence).

Job Description:
{jd_text}

Resume:
{resume_text}
"""

    provider = _get_provider()

    try:
        if provider == "gemini":
            api_key = os.getenv("GEMINI_API_KEY", "")
            if not api_key:
                raise AIServiceError("GEMINI_API_KEY is missing.")
            genai.configure(api_key=api_key)
            model = genai.GenerativeModel("gemini-1.5-flash")
            response = model.generate_content(prompt)
            raw_text = response.text or ""
            data = _extract_json(raw_text)
        else:
            api_key = os.getenv("OPENAI_API_KEY", "")
            if not api_key:
                raise AIServiceError("OPENAI_API_KEY is missing.")
            client = OpenAI(api_key=api_key)
            completion = client.chat.completions.create(
                model="gpt-3.5-turbo",
                temperature=0.2,
                response_format={"type": "json_object"},
                messages=[
                    {"role": "system", "content": "You return only strict JSON."},
                    {"role": "user", "content": prompt},
                ],
            )
            raw_text = completion.choices[0].message.content or "{}"
            data = json.loads(raw_text)
    except AIServiceError:
        raise
    except Exception as exc:
        raise AIServiceError(str(exc)) from exc

    required_keys = {
        "required_skills",
        "nice_to_have_skills",
        "experience_level",
        "role_type",
        "match_score",
        "matched_skills",
        "missing_skills",
        "improvement_suggestion",
    }
    if not required_keys.issubset(set(data.keys())):
        raise AIServiceError("AI response was missing expected fields.")

    data["match_score"] = max(0, min(100, int(data["match_score"])))
    return data
