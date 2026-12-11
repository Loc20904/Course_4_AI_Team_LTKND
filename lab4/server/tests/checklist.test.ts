import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../src/app.js";
import { prisma } from "../src/db.js";

describe("US-03: Session Topic Checklist API", () => {
  beforeEach(async () => {
    await prisma.checklistItem.deleteMany();
    await prisma.studySession.deleteMany();
  });

  it("creates a checklist item for an existing session with completed=false", async () => {
    const session = await request(app).post("/api/sessions").send({
      courseCode: "CSD201",
      title: "Tree & Graph Review",
      schedule: "2026-12-15 19:00",
    });

    const res = await request(app)
      .post(`/api/sessions/${session.body.id}/checklist`)
      .send({ topic: "AVL Tree rotations" });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(Number),
      topic: "AVL Tree rotations",
      completed: false,
      sessionId: session.body.id,
    });
  });

  it("returns 400 when checklist topic is empty", async () => {
    const session = await request(app).post("/api/sessions").send({
      courseCode: "CSD201",
      title: "Tree & Graph Review",
      schedule: "2026-12-15 19:00",
    });

    const res = await request(app)
      .post(`/api/sessions/${session.body.id}/checklist`)
      .send({ topic: "   " });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/topic/i);
  });

  it("returns 404 when adding checklist item to a non-existent session", async () => {
    const res = await request(app)
      .post("/api/sessions/999999/checklist")
      .send({ topic: "Dijkstra algorithm" });

    expect(res.status).toBe(404);
    expect(res.body.error).toMatch(/not found/i);
  });

  it("toggles checklist item completion state via PATCH", async () => {
    const session = await request(app).post("/api/sessions").send({
      courseCode: "PRO192",
      title: "Interfaces & Abstract Classes",
      schedule: "2026-12-16 20:00",
    });

    const item = await request(app)
      .post(`/api/sessions/${session.body.id}/checklist`)
      .send({ topic: "Comparable vs Comparator" });

    const patchRes = await request(app)
      .patch(`/api/checklist/${item.body.id}`)
      .send({ completed: true });

    expect(patchRes.status).toBe(200);
    expect(patchRes.body.completed).toBe(true);
  });
});
