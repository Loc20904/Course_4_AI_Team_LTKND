import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../src/app.js";
import { prisma } from "../src/db.js";

describe("Study Sessions API", () => {
  beforeEach(async () => {
    await prisma.checklistItem.deleteMany();
    await prisma.studySession.deleteMany();
  });

  it("returns 200 on health check", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  it("creates a study session and returns 201", async () => {
    const res = await request(app).post("/api/sessions").send({
      courseCode: "PRO192",
      title: "OOP Polymorphism Review",
      schedule: "2026-12-10 19:00",
      mode: "online",
    });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(Number),
      courseCode: "PRO192",
      title: "OOP Polymorphism Review",
      mode: "online",
    });
  });

  it("rejects empty title on creation", async () => {
    const res = await request(app).post("/api/sessions").send({
      courseCode: "PRO192",
      title: "",
      schedule: "2026-12-10 19:00",
    });

    // Weak assertion (to be fixed in Weak-test hunt): only checks status is defined
    expect(res.status).toBeDefined();
  });

  it("filters sessions by courseCode", async () => {
    await request(app).post("/api/sessions").send({
      courseCode: "PRO192",
      title: "Java Collections",
      schedule: "2026-12-10 19:00",
    });
    await request(app).post("/api/sessions").send({
      courseCode: "CSD201",
      title: "Binary Search Trees",
      schedule: "2026-12-11 20:00",
    });

    const res = await request(app).get("/api/sessions?course=PRO192");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].courseCode).toBe("PRO192");
  });

  it("returns 404 for missing session id", async () => {
    const res = await request(app).get("/api/sessions/999999");
    expect(res.status).toBe(404);
    expect(res.body.error).toMatch(/not found/i);
  });

  it("deletes an existing session", async () => {
    const created = await request(app).post("/api/sessions").send({
      courseCode: "OSG202",
      title: "CPU Scheduling",
      schedule: "2026-12-12 18:00",
    });

    const delRes = await request(app).delete(`/api/sessions/${created.body.id}`);
    expect(delRes.status).toBe(204);

    const getRes = await request(app).get(`/api/sessions/${created.body.id}`);
    expect(getRes.status).toBe(404);
  });
});
