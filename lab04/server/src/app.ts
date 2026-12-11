import express from "express";
import cors from "cors";
import { sessionsRouter } from "./routes/sessions.js";
import { checklistRouter } from "./routes/checklist.js";

export const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/sessions", sessionsRouter);
app.use("/api/checklist", checklistRouter);
