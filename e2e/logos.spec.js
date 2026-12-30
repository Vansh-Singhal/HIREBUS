import { expect, test } from "./helpers.js";

test("a company's logo sits in the line of text beside its jobs", async ({ page }) => {
    const logo = { sm: "/favicon.svg", md: "/favicon.svg", lg: "/favicon.svg" };
    await page.route(/\/api\/job\/get/, async (route) => {
        const response = await route.fetch();
        const json = await response.json();
        await route.fulfill({ response, json: { ...json, jobs: json.jobs?.map((job) => ({ ...job, company: { ...job.company, logo } })) } });
    });

    await page.goto("/jobs");
    const first = page.getByRole("main").getByRole("listitem").first();
    const box = await first.locator(".avatar").boundingBox();
    expect(box.width).toBeGreaterThan(15);
    expect(box.width).toBeLessThan(30);
});
