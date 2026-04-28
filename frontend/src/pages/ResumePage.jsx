import { useRef, useState } from "react";
import { api } from "../api";

export default function ResumePage() {
  const [resumeText, setResumeText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const fileInputRef = useRef(null);

  const loadResume = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.getResume();
      setResumeText(data.content);
    } catch (err) {
      if (!String(err.message).toLowerCase().includes("not found")) {
        setError(err.message || "Failed to load resume.");
      }
    } finally {
      setLoading(false);
    }
  };

  const saveResume = async () => {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      await api.saveResume(resumeText);
      setSuccess("Resume saved successfully.");
    } catch (err) {
      setError(err.message || "Failed to save resume.");
    } finally {
      setLoading(false);
    }
  };

  const onFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.name.endsWith(".txt")) {
      setError("Please upload a .txt file only.");
      return;
    }

    try {
      const text = await file.text();
      setResumeText(text);
      setSuccess("Resume text loaded from file.");
      setError("");
    } catch {
      setError("Failed to read file.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Resume</h1>
        <p className="mt-1 text-sm text-slate-500">Paste resume text or upload a .txt file.</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap gap-2">
          <button
            onClick={loadResume}
            disabled={loading}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            {loading ? "Loading..." : "Load Saved Resume"}
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Upload .txt
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt"
            onChange={onFileUpload}
            className="hidden"
          />
        </div>

        <textarea
          rows={16}
          value={resumeText}
          onChange={(e) => setResumeText(e.target.value)}
          placeholder="Paste your resume text here..."
          className="w-full rounded-lg border border-slate-300 p-3 text-sm"
        />
        <button
          onClick={saveResume}
          disabled={loading || !resumeText.trim()}
          className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? "Saving..." : "Save Resume"}
        </button>
      </div>

      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      ) : null}
      {success ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {success}
        </div>
      ) : null}
    </div>
  );
}
