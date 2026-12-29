import { expect, media, signUp, test } from "./helpers.js";

test.use({ allowedErrors: ["Failed to load resource"] });

test("the first visit explains a sleeping server, then fills in by itself", async ({ page }) => {
    // Render's proxy answers with a web page while the server behind it starts.
    let asleep = true;
    await page.route("**/api/**", (route) => (asleep
        ? route.fulfill({ status: 502, contentType: "text/html", body: "<h1>Bad gateway</h1>" })
        : route.continue()));

    await page.goto("/jobs");
    await expect(page.getByText("The server is starting up.")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: "Jobs" })).toBeVisible();

    asleep = false;
    await expect(page.getByText(/^\d+ jobs$/)).toBeVisible();
    await expect(page.getByText("The server is starting up.")).toHaveCount(0);
});

test("a tab left open waits for the server to wake up again", async ({ page }) => {
    await page.clock.install();
    await signUp(page, { name: "Wanda Waiting" });
    await page.goto("/profile/edit");
    await page.getByLabel("About you").fill("Patience");

    let wake;
    const awake = new Promise((resolve) => { wake = resolve; });
    await page.route("**/api/user/profile/update", async (route) => {
        await awake;
        await route.continue();
    });
    // Any answer still on its way would show that the server is awake.
    await page.waitForLoadState("networkidle");
    await page.clock.fastForward("16:00");
    await page.getByRole("button", { name: "Save details" }).click();
    await page.clock.fastForward(45_000);
    await expect(page.getByText("The server is starting up.")).toBeVisible();
    await expect(page.getByText("Saving…")).toBeVisible();
    wake();
    await expect(page.getByText("Profile saved")).toBeVisible();
    await expect(page.getByText("The server is starting up.")).toHaveCount(0);
});

test("an upload after a long pause has time for waking and for storing", async ({ page }) => {
    await page.clock.install();
    await signUp(page, { name: "Uma Upload" });
    await page.goto("/profile/edit");
    await expect(page.getByText("Add photo")).toBeVisible();
    let wake;
    const awake = new Promise((resolve) => { wake = resolve; });
    let sent;
    const leaving = new Promise((resolve) => { sent = resolve; });
    await page.route("**/api/user/profile/update", async (route) => {
        sent();
        await awake;
        await route.continue();
    });
    // Any answer still on its way would show that the server is awake.
    await page.waitForLoadState("networkidle");
    await page.clock.fastForward("16:00");
    await page.getByLabel("Add photo").setInputFiles(media("copper-1.webp"));
    await leaving;
    await page.clock.fastForward(150_000);
    await expect(page.getByText("The server is starting up.")).toBeVisible();
    wake();
    await expect(page.getByText("Photo saved")).toBeVisible();
});
