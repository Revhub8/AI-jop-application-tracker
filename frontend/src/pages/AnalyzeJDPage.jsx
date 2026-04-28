import { useState } from "react";
import { api } from "../api";
import SkillChip from "../components/SkillChip";

export default function AnalyzeJDPage() {
  const [jdText, setJdText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onAnalyze = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const payload = await api.analyzeJd(jdText);
      setResult(payload);
    } catch (err) {
      setError(err.message || "Failed to analyze job description.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Analyze Job Description</h1>
        <p className="mt-1 text-sm text-slate-500">
          Paste a JD to extract skills and compute your resume match score.
        </p>
      </div>

      <form onSubmit={onAnalyze} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <textarea
          required
          rows={12}
          value={jdText}
          onChange={(e) => setJdText(e.target.value)}
          placeholder="Paste the job description here..."
          className="w-full rounded-lg border border-slate-300 p-3 text-sm"
        />
        <button
          disabled={loading}
          className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? "Analyzing..." : "Analyze JD"}
        </button>
      </form>

      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      {result ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Match Score</h2>
            <div className="mt-3 h-3 w-full rounded-full bg-slate-100">
              <div
                className="h-3 rounded-full bg-emerald-500"
                style={{ width: `${result.match_score}%` }}
              />
            </div>
            <p className="mt-2 text-sm font-semibold text-slate-700">{result.match_score}/100</p>
            <p className="mt-3 text-sm text-slate-600">{result.improvement_suggestion}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="font-semibold text-slate-900">Role Analysis</h3>
              <p className="mt-2 text-sm text-slate-600">
                <span className="font-semibold">Role Type:</span> {result.role_type}
              </p>
              <p className="mt-1 text-sm text-slate-600">
                <span className="font-semibold">Experience Level:</span> {result.experience_level}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="font-semibold text-slate-900">Matched Skills</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {result.matched_skills.map((skill) => (
                  <SkillChip key={skill} label={skill} type="positive" />
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="font-semibold text-slate-900">Required Skills</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {result.required_skills.map((skill) => (
                  <SkillChip key={skill} label={skill} />
                ))}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="font-semibold text-slate-900">Nice-to-have Skills</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {result.nice_to_have_skills.map((skill) => (
                  <SkillChip key={skill} label={skill} type="neutral" />
                ))}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="font-semibold text-slate-900">Missing Skills</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {result.missing_skills.map((skill) => (
                  <SkillChip key={skill} label={skill} type="negative" />
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
