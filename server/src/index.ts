import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import { PORT, CLIENT_ORIGIN } from "./config/auth";
import authRouter from "./routes/auth";
import tasksRouter from "./routes/tasks";
import statisticsRouter from "./routes/statistics";
import { authMiddleware } from "./middleware/authMiddleware";

const app = express();

app.use(helmet());
app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(express.json());
app.use(cookieParser());

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests, please try again later" },
});

app.use("/api/auth", authLimiter, authRouter);
app.use("/api/tasks", authMiddleware, tasksRouter);
app.use("/api/statistics", authMiddleware, statisticsRouter);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
