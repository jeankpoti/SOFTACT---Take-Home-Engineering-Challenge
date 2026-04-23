export interface DailyStats {
  date: string;
  completed: number;
}

export interface WeeklyStats {
  week: string;
  completed: number;
}

export interface MonthlyStats {
  month: string;
  completed: number;
}

export interface YearlyStats {
  year: string;
  completed: number;
}

export interface LifetimeStats {
  total: number;
  completed: number;
}

export interface StatisticsResponse {
  daily: DailyStats[];
  weekly: WeeklyStats[];
  monthly: MonthlyStats[];
  yearly: YearlyStats[];
  lifetime: LifetimeStats;
}
