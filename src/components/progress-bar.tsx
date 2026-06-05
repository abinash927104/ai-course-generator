export function ProgressBar({
  percent,
  label,
}: {
  percent: number;
  label?: string;
}) {
  return (
    <div>
      {label && (
        <div className="flex justify-between text-sm mb-2">
          <span className="text-slate-600">{label}</span>
          <span className="font-medium text-indigo-600">{percent}%</span>
        </div>
      )}
      <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-right from-indigo-500 to-violet-500 transition-all duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
