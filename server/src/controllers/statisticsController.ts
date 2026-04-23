import { Request, Response } from "express";
import { getStatistics } from "../services/statisticsService";

export function getStatisticsHandler(req: Request, res: Response): void {
  const stats = getStatistics();
  res.json(stats);
}
