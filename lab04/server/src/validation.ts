import { z } from "zod";

export const createSessionSchema = z.object({
  courseCode: z
    .string()
    .trim()
    .regex(/^[A-Z]{3}\d{3}$/, "Course code must look like PRO192 or CSD201"),
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(120, "Title must be at most 120 characters"),
  schedule: z.string().trim().min(1, "Schedule is required"),
  mode: z.enum(["online", "on-campus"]).default("online"),
});

export const updateSessionSchema = createSessionSchema.partial();

export const createChecklistSchema = z.object({
  topic: z
    .string()
    .trim()
    .min(1, "Topic is required")
    .max(160, "Topic must be at most 160 characters"),
});

export const updateChecklistSchema = z.object({
  completed: z.boolean(),
});

export function parseId(raw: string): number | null {
  const num = Number(raw);
  return Number.isInteger(num) && num > 0 ? num : null;
}
