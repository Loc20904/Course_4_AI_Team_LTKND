import { expect, test } from "@playwright/test";

test("main user flow: create study session, add & toggle checklist topic, delete session", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByLabel("Course Code").fill("PRO192");
  await page.getByLabel("Session Title").fill("E2E Java Collections");
  await page.getByRole("button", { name: "Create Session" }).click();

  await expect(page.getByRole("heading", { name: "E2E Java Collections" })).toBeVisible();

  await page.getByLabel("New topic for E2E Java Collections").fill("ArrayList vs LinkedList");
  await page.getByRole("button", { name: "Add Topic" }).first().click();

  const checkbox = page.getByRole("checkbox", { name: "ArrayList vs LinkedList" });
  await expect(checkbox).toBeVisible();
  await checkbox.check();
  await expect(checkbox).toBeChecked();

  await page.getByRole("button", { name: "Delete Session" }).first().click();
  await expect(page.getByRole("heading", { name: "E2E Java Collections" })).toHaveCount(0);
});
