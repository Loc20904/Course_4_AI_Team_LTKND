import { Router } from "express";
import { prisma } from "../db.js";
import { parseId, updateChecklistSchema } from "../validation.js";

export const checklistRouter = Router();

checklistRouter.patch("/:itemId", async (req, res) => {
  const itemId = parseId(req.params.itemId);
  if (!itemId) return res.status(400).json({ error: "Invalid checklist item id" });

  const parsed = updateChecklistSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
  }

  const existing = await prisma.checklistItem.findUnique({ where: { id: itemId } });
  if (!existing) return res.status(404).json({ error: "Checklist item not found" });

  const updated = await prisma.checklistItem.update({
    where: { id: itemId },
    data: { completed: parsed.data.completed },
  });
  res.json(updated);
});
