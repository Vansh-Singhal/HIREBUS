import { expect, media, signUp, test } from "./helpers.js";

test("a student signs up, searches, saves a job, applies and follows the application", async ({ page }) => {
    await signUp(page, { name: "Mira Student" });

    await page.goto("/profile/edit");
    await page.getByLabel("Add resume").setInputFiles(media("resume-kabir.pdf"));
    await expect(page.getByText("resume-kabir.pdf")).toBeVisible();
    await page.getByLabel("Skills").fill("React, CSS");
    await page.getByRole("button", { name: "Save details" }).click();
    await expect(page.getByText("Profile saved")).toBeVisible();

    await page.goto("/jobs");
    await page.getByLabel("Role, skill or company").fill("content designer");
    await expect(page).toHaveURL(/keyword=content/);
    const result = page.getByRole("link", { name: "Content Designer" });
    await expect(result).toBeVisible();
    await expect(page.getByRole("link", { name: "Data Engineer" })).toHaveCount(0);

    const save = page.getByRole("button", { name: "Save Content Designer" });
    await save.click();
    await expect(save).toHaveAttribute("aria-pressed", "true");

    await result.click();
    await expect(page.getByRole("heading", { level: 1, name: "Content Designer" })).toBeVisible();
    await page.getByRole("button", { name: "Apply" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByText("Resume: resume-kabir.pdf")).toBeVisible();
    await dialog.getByRole("button", { name: "Send application" }).click();
    await expect(page.getByText("Application sent")).toBeVisible();
    await expect(page.getByRole("button", { name: "Apply" })).toHaveCount(0);

    await page.goto("/applications");
    const application = page.getByRole("listitem").filter({ hasText: "Content Designer" }).first();
    await expect(application).toContainText("Not opened yet");
    await expect(application).toContainText("Waiting");

    await page.goto("/saved");
    await expect(page.getByRole("link", { name: "Content Designer" })).toBeVisible();
});

test("going back returns to the same search and place", async ({ page }) => {
    await page.goto("/jobs?type=Full-time");
    const last = page.getByRole("main").getByRole("link", { name: /Engineer|Developer|Lead/ }).last();
    await last.scrollIntoViewIfNeeded();
    const before = await page.evaluate(() => window.scrollY);
    await last.click();
    await expect(page).toHaveURL(/\/job\//);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await page.goBack();
    await expect(page).toHaveURL(/type=Full-time/);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeCloseTo(before, -1);
});
