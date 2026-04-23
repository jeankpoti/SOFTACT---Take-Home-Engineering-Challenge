import { readTasks } from "../models/taskModel";
import { Task } from "../types";

interface DailyStats {
  date: string;
  completed: number;
}

interface WeeklyStats {
  week: string;
  completed: number;
}

interface MonthlyStats {
  month: string;
  completed: number;
}

interface YearlyStats {
  year: string;
  completed: number;
}

interface LifetimeStats {
  total: number;
  completed: number;
}

export interface StatisticsResult {
  daily: DailyStats[];
  weekly: WeeklyStats[];
  monthly: MonthlyStats[];
  yearly: YearlyStats[];
  lifetime: LifetimeStats;
}

function getDateString(date: Date): string {
  return date.toISOString().split("T")[0];
}

function getWeekString(date: Date): string {
  const startOfYear = new Date(date.getFullYear(), 0, 1);
  const days = Math.floor((date.getTime() - startOfYear.getTime()) / (24 * 60 * 60 * 1000));
  const weekNum = Math.ceil((days + startOfYear.getDay() + 1) / 7);
  return `${date.getFullYear()}-W${weekNum.toString().padStart(2, "0")}`;
}

function getMonthString(date: Date): string {
  return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, "0")}`;
}

function getYearString(date: Date): string {
  return date.getFullYear().toString();
}

function getCompletedTasks(tasks: Task[]): Task[] {
  return tasks.filter((t) => t.completed && t.completedAt);
}

export function getStatistics(): StatisticsResult {
  const tasks = readTasks();
  const completedTasks = getCompletedTasks(tasks);

  // Daily stats (last 7 days)
  const dailyMap = new Map<string, number>();
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    dailyMap.set(getDateString(date), 0);
  }
  completedTasks.forEach((task) => {
    const dateStr = getDateString(new Date(task.completedAt!));
    if (dailyMap.has(dateStr)) {
      dailyMap.set(dateStr, (dailyMap.get(dateStr) || 0) + 1);
    }
  });
  const daily: DailyStats[] = Array.from(dailyMap.entries()).map(([date, completed]) => ({
    date,
    completed,
  }));

  // Weekly stats (last 4 weeks)
  const weeklyMap = new Map<string, number>();
  for (let i = 3; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i * 7);
    weeklyMap.set(getWeekString(date), 0);
  }
  completedTasks.forEach((task) => {
    const weekStr = getWeekString(new Date(task.completedAt!));
    if (weeklyMap.has(weekStr)) {
      weeklyMap.set(weekStr, (weeklyMap.get(weekStr) || 0) + 1);
    }
  });
  const weekly: WeeklyStats[] = Array.from(weeklyMap.entries()).map(([week, completed]) => ({
    week,
    completed,
  }));

  // Monthly stats (last 12 months)
  const monthlyMap = new Map<string, number>();
  for (let i = 11; i >= 0; i--) {
    const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
    monthlyMap.set(getMonthString(date), 0);
  }
  completedTasks.forEach((task) => {
    const monthStr = getMonthString(new Date(task.completedAt!));
    if (monthlyMap.has(monthStr)) {
      monthlyMap.set(monthStr, (monthlyMap.get(monthStr) || 0) + 1);
    }
  });
  const monthly: MonthlyStats[] = Array.from(monthlyMap.entries()).map(([month, completed]) => ({
    month,
    completed,
  }));

  // Yearly stats (all years with data)
  const yearlyMap = new Map<string, number>();
  completedTasks.forEach((task) => {
    const yearStr = getYearString(new Date(task.completedAt!));
    yearlyMap.set(yearStr, (yearlyMap.get(yearStr) || 0) + 1);
  });
  const yearly: YearlyStats[] = Array.from(yearlyMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([year, completed]) => ({ year, completed }));

  // Lifetime stats
  const lifetime: LifetimeStats = {
    total: tasks.length,
    completed: tasks.filter((t) => t.completed).length,
  };

  return { daily, weekly, monthly, yearly, lifetime };
}
