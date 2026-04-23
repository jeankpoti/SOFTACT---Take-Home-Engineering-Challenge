import { StatisticsResponse } from "./types";

export async function fetchStatistics(): Promise<StatisticsResponse> {
  const res = await fetch("/api/statistics", { credentials: "include" });
  if (!res.ok) {
    throw new Error("Failed to fetch statistics");
  }
  return res.json();
}
