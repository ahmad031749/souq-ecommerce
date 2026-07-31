import express from "express";
import helmet from "helmet";
import cors from "cors";
import routes from "./routes";
import { globalLimiter } from "./middleware/rateLimiter";
import { notFound, errorHandler } from "./middleware/error";
import { env } from "./config/env";

const app = express();

// Security
app.use(helmet());
app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(globalLimiter);

app.use(express.json({ limit: "1mb" }));
app.get("/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);

export default app;
