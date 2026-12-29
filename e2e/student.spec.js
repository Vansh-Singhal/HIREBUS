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
    await page.goto("/jobs?jobType=Full-time");
    const last = page.getByRole("main").getByRole("link", { name: /Engineer|Developer|Lead/ }).last();
    await last.scrollIntoViewIfNeeded();
    const before = await page.evaluate(() => window.scrollY);
    await last.click();
    await expect(page).toHaveURL(/\/job\//);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await page.goBack();
    await expect(page).toHaveURL(/jobType=Full-time/);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeCloseTo(before, -1);
});

test("filters narrow the list, and typing in bursts keeps every letter", async ({ page }) => {
    test.slow();
    await page.goto("/jobs");
    const total = page.getByRole("status").filter({ hasText: /^\d+ jobs?$/ });
    await expect(total).toBeVisible();
    const all = await total.textContent();

    const filters = page.getByRole("button", { name: /^Filters/ });
    if (await filters.isVisible()) await filters.click();
    // Two clicks in a row, with no time for the address to change in between.
    const [internship, contract] = ["Internship", "Contract"].map((name) => page.getByRole("checkbox", { name: new RegExp(`^${name}`) }));
    await internship.check();
    await contract.check();
    await expect(internship).toBeChecked();
    await expect(page).toHaveURL(/jobType=Internship%2CContract/);
    await expect(total).not.toHaveText(all);
    await page.getByRole("button", { name: "Clear filters" }).click();
    await expect(total).toHaveText(all);

    // About as long as the box waits before it searches, on a slow phone.
    const devtools = await page.context().newCDPSession(page);
    await devtools.send("Emulation.setCPUThrottlingRate", { rate: 6 });
    const search = page.getByRole("textbox", { name: "Role, skill or company" });
    for (const delay of [345, 350, 370]) {
        await search.pressSequentially("designer", { delay });
        await expect(search).toHaveValue("designer");
        await expect(page).toHaveURL(/keyword=designer$/);
        await page.getByRole("button", { name: "Clear role, skill or company" }).click();
        await expect(search).toHaveValue("");
        await expect(page).toHaveURL(/\/jobs$/);
    }
    await devtools.send("Emulation.setCPUThrottlingRate", { rate: 1 });

    await search.fill("designer");
    await expect(page.getByRole("link", { name: "Data Engineer" })).toHaveCount(0);
    await page.goto("/jobs?keyword=engineer");
    await expect(search).toHaveValue("engineer");
});

test("going back after a reload finds the same place in the list", async ({ page }) => {
    // Oldest first, because other tests add new jobs meanwhile.
    await page.goto("/jobs?sort=oldest");
    await expect(page.getByText(/^\d+ jobs$/)).toBeVisible();
    // The end of the list, where a shorter page while loading would lose the place.
    await page.getByRole("main").getByRole("heading", { level: 2 }).last().scrollIntoViewIfNeeded();
    const place = await page.evaluate(() => window.scrollY);
    expect(place).toBeGreaterThan(0);
    await page.getByRole("main").getByRole("heading", { level: 2 }).last().getByRole("link").click();
    await expect(page).toHaveURL(/\/job\//);
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // Slow enough that the place is restored while the list is still loading.
    await page.route("**/api/job/get?*", async (route) => {
        await new Promise((resolve) => { setTimeout(resolve, 500); });
        await route.continue();
    });
    await page.goBack();
    await expect(page.getByText(/^\d+ jobs$/)).toBeVisible();
    expect(Math.abs(await page.evaluate(() => window.scrollY) - place)).toBeLessThan(5);
});

test("a page opened by its address starts at the top", async ({ page }) => {
    await page.goto("/jobs");
    await expect(page.getByText(/^\d+ jobs$/)).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 600));
    for (const address of ["/jobs?sort=title", "/browse"]) {
        await page.goto(address);
        await expect(page.getByRole("main").getByRole("heading", { level: 2 }).first()).toBeVisible();
        expect(await page.evaluate(() => window.scrollY)).toBe(0);
    }
});
