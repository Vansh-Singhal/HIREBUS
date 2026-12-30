import { expect, signUp, test } from "./helpers.js";

// Real companies stand in as examples on the live site, and nobody should take those for real jobs.
test("a demo job says so in the list, on its page and before applying", async ({ page }) => {
    await signUp(page, { name: "Dee Demo" });
    const markDemo = (job) => ({ ...job, company: { ...job.company, isDemo: true, website: "https://careers.example/", logo: { sm: "/favicon.svg", md: "/favicon.svg", lg: "/favicon.svg" } } });
    await page.route(/\/api\/job\/get/, async (route) => {
        const response = await route.fetch();
        const json = await response.json();
        await route.fulfill({ response, json: json.jobs ? { ...json, jobs: json.jobs.map(markDemo) } : { ...json, job: markDemo(json.job) } });
    });

    await page.goto("/jobs");
    const first = page.getByRole("main").getByRole("listitem").first();
    await expect(first).toContainText("(demo)");
    const logo = await first.locator(".avatar").boundingBox();
    expect(logo.width, "the logo fits in the line of text").toBeLessThan(30);
    await first.getByRole("heading").getByRole("link").click();
    await expect(page.getByText("This is a demo job.")).toBeVisible();
    await expect(page.getByRole("link", { name: "See their real jobs" })).toHaveAttribute("href", "https://careers.example/");
    await page.getByRole("button", { name: "Apply", exact: true }).click();
    await expect(page.getByRole("region", { name: "What you’re sending" })).toContainText("The demo recruiter will see");
});
