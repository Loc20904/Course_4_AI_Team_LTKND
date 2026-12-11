import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import App from "../src/App";

describe("StudyMatch App", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("renders empty state when no study sessions exist", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify([]), { status: 200 })
    );

    render(<App />);
    expect(await screen.findByText(/no study sessions yet/i)).toBeInTheDocument();
  });

  it("shows server validation error when submitting invalid session", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(JSON.stringify([]), { status: 200 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: "Title is required" }), { status: 400 })
      );

    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /create session/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Title is required");
  });
});
