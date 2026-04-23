import { create } from "zustand";
import { StatisticsResponse } from "./types";
import { fetchStatistics } from "./api";

interface StatisticsState {
  data: StatisticsResponse | null;
  loading: boolean;
  error: string | null;
  loadStatistics: () => Promise<void>;
}

export const useStatisticsStore = create<StatisticsState>((set) => ({
  data: null,
  loading: false,
  error: null,
  loadStatistics: async () => {
    set({ loading: true, error: null });
    try {
      const data = await fetchStatistics();
      set({ data, loading: false });
    } catch (err) {
      set({ error: err instanceof Error ? err.message : "Unknown error", loading: false });
    }
  },
}));
