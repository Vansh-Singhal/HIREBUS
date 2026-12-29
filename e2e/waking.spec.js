import { expect, test } from "./helpers.js";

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
