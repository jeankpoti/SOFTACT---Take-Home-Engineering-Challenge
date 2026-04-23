import { Router } from "express";
import { getStatisticsHandler } from "../controllers/statisticsController";

const router = Router();

router.get("/", getStatisticsHandler);

export default router;
