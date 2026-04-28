import { useEffect, useMemo, useState } from "react";
import { api } from "../api";
import SkillChip from "../components/SkillChip";
import StatCard from "../components/StatCard";

const statusColors = {
  Applied: "bg-slate-100 text-slate-700",
  OA: "bg-blue-100 text-blue-700",
  Interview: "bg-violet-100 text-violet-700",
  Offer: "bg-emerald-100 text-emerald-700",
  Rejected: "bg-rose-100 text-rose-700",
};

const statuses = ["Applied", "OA", "Interview", "Offer", "Rejected"];

export default function DashboardPage() {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({
    total_applications: 0,
    response_rate: 0,
    top_missing_skills: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    company: "",
    role: "",
    date_applied: "",
    status: "Applied",
  });

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [apps, statsPayload] = await Promise.all([
        api.getApplications(),
        api.getStats(),
      ]);
      setApplications(apps);
      setStats(statsPayload);
    } catch (err) {
      setError(err.message || "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.createApplication(formData);
      setFormData({ company: "", role: "", date_applied: "", status: "Applied" });
      await loadData();
    } catch (err) {
      setError(err.message || "Failed to add application.");
    }
  };

  const onStatusChange = async (id, status) => {
    try {
      await api.updateApplication(id, { status });
      await loadData();
    } catch (err) {
      setError(err.message || "Failed to update application.");
    }
  };

  const onDelete = async (id) => {
    try {
      await api.deleteApplication(id);
      await loadData();
    } catch (err) {
      setError(err.message || "Failed to delete application.");
    }
  };

  const responseText = useMemo(() => `${stats.response_rate}%`, [stats.response_rate]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">Track progress and hiring pipeline health.</p>
      </div>

      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Total Applications" value={stats.total_applications} />
        <StatCard title="Response Rate" value={responseText} subtitle="Non-applied / total" />
        <StatCard
          title="Top Missing Skills"
          value={stats.top_missing_skills.length}
          subtitle="From analyzed job descriptions"
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Add Application</h2>
        <form onSubmit={onSubmit} className="mt-4 grid gap-3 md:grid-cols-5">
          <input
            required
            value={formData.company}
            onChange={(e) => setFormData((f) => ({ ...f, company: e.target.value }))}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            placeholder="Company"
          />
          <input
            required
            value={formData.role}
            onChange={(e) => setFormData((f) => ({ ...f, role: e.target.value }))}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            placeholder="Role"
          />
          <input
            required
            type="date"
            value={formData.date_applied}
            onChange={(e) => setFormData((f) => ({ ...f, date_applied: e.target.value }))}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            value={formData.status}
            onChange={(e) => setFormData((f) => ({ ...f, status: e.target.value }))}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            Add
          </button>
        </form>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Applications</h2>
        {loading ? <p className="mt-4 text-sm text-slate-500">Loading applications...</p> : null}
        {!loading && applications.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">No applications added yet.</p>
        ) : null}
        {!loading && applications.length > 0 ? (
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="px-2 py-2">Company</th>
                  <th className="px-2 py-2">Role</th>
                  <th className="px-2 py-2">Date Applied</th>
                  <th className="px-2 py-2">Status</th>
                  <th className="px-2 py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((item) => (
                  <tr key={item.id} className="border-b border-slate-100">
                    <td className="px-2 py-2">{item.company}</td>
                    <td className="px-2 py-2">{item.role}</td>
                    <td className="px-2 py-2">{item.date_applied}</td>
                    <td className="px-2 py-2">
                      <select
                        value={item.status}
                        onChange={(e) => onStatusChange(item.id, e.target.value)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColors[item.status]}`}
                      >
                        {statuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-2 py-2">
                      <button
                        onClick={() => onDelete(item.id)}
                        className="rounded-lg border border-rose-200 px-3 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Top Missing Skills</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {stats.top_missing_skills.length > 0 ? (
            stats.top_missing_skills.map((skill) => (
              <SkillChip key={skill} label={skill} type="neutral" />
            ))
          ) : (
            <p className="text-sm text-slate-500">Analyze a few JDs to generate skill trends.</p>
          )}
        </div>
      </div>
    </div>
  );
}
