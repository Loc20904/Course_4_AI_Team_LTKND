import { Router } from "express";
import { prisma } from "../db.js";
import {
  createChecklistSchema,
  createSessionSchema,
  parseId,
  updateSessionSchema,
} from "../validation.js";

export const sessionsRouter = Router();

sessionsRouter.get("/", async (req, res) => {
  const course = typeof req.query.course === "string" ? req.query.course.trim().toUpperCase() : "";
  const sessions = await prisma.studySession.findMany({
    where: course ? { courseCode: course } : undefined,
    include: { checklist: { orderBy: { id: "asc" } } },
    orderBy: { id: "desc" },
  });
  res.json(sessions);
});

sessionsRouter.get("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: "Invalid session id" });

  const session = await prisma.studySession.findUnique({
    where: { id },
    include: { checklist: { orderBy: { id: "asc" } } },
  });
  if (!session) return res.status(404).json({ error: "Session not found" });

  res.json(session);
});

sessionsRouter.post("/", async (req, res) => {
  const parsed = createSessionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
  }

  const created = await prisma.studySession.create({
    data: parsed.data,
    include: { checklist: true },
  });
  res.status(201).json(created);
});

sessionsRouter.put("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: "Invalid session id" });

  const parsed = updateSessionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
  }

  const existing = await prisma.studySession.findUnique({ where: { id } });
  if (!existing) return res.status(404).json({ error: "Session not found" });

  const updated = await prisma.studySession.update({
    where: { id },
    data: parsed.data,
    include: { checklist: true },
  });
  res.json(updated);
});

sessionsRouter.delete("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: "Invalid session id" });

  const existing = await prisma.studySession.findUnique({ where: { id } });
  if (!existing) return res.status(404).json({ error: "Session not found" });

  await prisma.studySession.delete({ where: { id } });
  res.status(204).send();
});

sessionsRouter.post("/:id/checklist", async (req, res) => {
  const sessionId = parseId(req.params.id);
  if (!sessionId) return res.status(400).json({ error: "Invalid session id" });

  const parsed = createChecklistSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
  }

  const session = await prisma.studySession.findUnique({ where: { id: sessionId } });
  if (!session) return res.status(404).json({ error: "Session not found" });

  const item = await prisma.checklistItem.create({
    data: {
      topic: parsed.data.topic,
      completed: false,
      sessionId,
    },
  });
  res.status(201).json(item);
});
