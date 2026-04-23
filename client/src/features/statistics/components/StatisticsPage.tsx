import { useEffect, useState } from "react";
import { useStatisticsStore } from "../statisticsStore";
import { StatCard } from "./StatCard";
import { CompletionChart } from "./CompletionChart";

type Period = "daily" | "weekly" | "monthly" | "yearly";

const periods: { value: Period; label: string; subtitle: string }[] = [
  { value: "daily", label: "Daily", subtitle: "Last 7 days" },
  { value: "weekly", label: "Weekly", subtitle: "Last 4 weeks" },
  { value: "monthly", label: "Monthly", subtitle: "Last 12 months" },
  { value: "yearly", label: "Yearly", subtitle: "All time" },
];

export function StatisticsPage() {
  const { data, loading, error, loadStatistics } = useStatisticsStore();
  const [selectedPeriod, setSelectedPeriod] = useState<Period>("daily");

  useEffect(() => {
    loadStatistics();
  }, [loadStatistics]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center py-20">
        <div className="flex items-center gap-3 text-gray-400">
          <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
          <span>Loading statistics...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-8 py-10">
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      </div>
    );
  }

  if (!data) {
    return null;
  }

  const completionRate = data.lifetime.total > 0
    ? Math.round((data.lifetime.completed / data.lifetime.total) * 100)
    : 0;

  // Transform data based on selected period
  const getChartData = () => {
    switch (selectedPeriod) {
      case "daily":
        return data.daily.map((d) => {
          const [year, month, day] = d.date.split("-").map(Number);
          const date = new Date(year, month - 1, day);
          return {
            label: date.toLocaleDateString("en-US", { weekday: "short" }),
            completed: d.completed,
          };
        });
      case "weekly":
        return data.weekly.map((d, i) => ({
          label: `Week ${i + 1}`,
          completed: d.completed,
        }));
      case "monthly":
        return data.monthly.map((d) => {
          const [year, month] = d.month.split("-");
          const date = new Date(parseInt(year), parseInt(month) - 1);
          return {
            label: date.toLocaleDateString("en-US", { month: "short" }),
            completed: d.completed,
          };
        });
      case "yearly":
        return data.yearly.map((d) => ({
          label: d.year,
          completed: d.completed,
        }));
    }
  };

  const currentPeriod = periods.find((p) => p.value === selectedPeriod)!;

  return (
    <div className="px-8 py-10">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between animate-fade-in">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">Statistics</h1>
            <p className="mt-1 text-gray-500">Track your productivity over time</p>
          </div>
          <button
            onClick={loadStatistics}
            className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition-all hover:bg-gray-50 hover:border-gray-300 active:scale-95"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
        </div>

        {/* Summary cards */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3 animate-fade-in">
          <StatCard
            label="Total Tasks"
            value={data.lifetime.total}
            color="red"
            icon={
              <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            }
          />
          <StatCard
            label="Completed"
            value={data.lifetime.completed}
            color="rose"
            icon={
              <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
          />
          <StatCard
            label="Completion Rate"
            value={`${completionRate}%`}
            color="emerald"
            icon={
              <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            }
          />
        </div>

        {/* Chart with dropdown */}
        <div className="rounded-xl bg-white p-6 shadow-lg ring-1 ring-gray-100 animate-fade-in">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Completions</h3>
              <p className="text-sm text-gray-500">{currentPeriod.subtitle}</p>
            </div>
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value as Period)}
              className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-all hover:border-gray-300 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20"
            >
              {periods.map((period) => (
                <option key={period.value} value={period.value}>
                  {period.label}
                </option>
              ))}
            </select>
          </div>
          <CompletionChart data={getChartData()} />
        </div>
      </div>
    </div>
  );
}
