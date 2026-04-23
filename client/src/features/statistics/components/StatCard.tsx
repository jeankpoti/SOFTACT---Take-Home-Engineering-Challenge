import { ReactElement } from "react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: ReactElement;
  color: "red" | "rose" | "emerald";
}

const iconBgClasses = {
  red: "bg-red-100 text-red-600",
  rose: "bg-rose-100 text-rose-600",
  emerald: "bg-emerald-100 text-emerald-600",
};

export function StatCard({ label, value, icon, color }: StatCardProps) {
  return (
    <div className="rounded-xl bg-white p-5 shadow-lg ring-1 ring-gray-100 transition-transform hover:scale-[1.02]">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{label}</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`rounded-xl p-3 ${iconBgClasses[color]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
