export default function SkillChip({ label, type = "default" }) {
  const styles = {
    positive: "bg-emerald-100 text-emerald-700",
    negative: "bg-rose-100 text-rose-700",
    neutral: "bg-amber-100 text-amber-700",
    default: "bg-slate-100 text-slate-700",
  };

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${styles[type]}`}>
      {label}
    </span>
  );
}
