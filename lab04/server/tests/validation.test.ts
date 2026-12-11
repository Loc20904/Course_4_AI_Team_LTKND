import { describe, expect, it } from "vitest";
import { createSessionSchema, parseId } from "../src/validation.js";

describe("Validation helpers", () => {
  it("accepts valid FPT course codes like PRO192", () => {
    const res = createSessionSchema.safeParse({
      courseCode: "PRO192",
      title: "PE Mock Test",
      schedule: "2026-12-10 19:00",
    });
    expect(res.success).toBe(true);
  });

  it("rejects malformed course codes", () => {
    const res = createSessionSchema.safeParse({
      courseCode: "java101",
      title: "PE Mock Test",
      schedule: "2026-12-10 19:00",
    });
    expect(res.success).toBe(false);
  });

  it("parses positive integer IDs and rejects invalid values", () => {
    expect(parseId("42")).toBe(42);
    expect(parseId("0")).toBeNull();
    expect(parseId("-5")).toBeNull();
    expect(parseId("abc")).toBeNull();
  });
});
