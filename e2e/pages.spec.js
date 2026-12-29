import { AxeBuilder } from "@axe-core/playwright";
import { expect, signIn, test } from "./helpers.js";

const settle = async (page) => {
    await expect(page.locator("main h1")).toBeVisible();
    await expect(page.locator(".skeleton")).toHaveCount(0);
};

const check = async (page, path) => {
    await page.goto(path);
    await settle(page);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect.soft(overflow, `${path} scrolls sideways`).toBeLessThanOrEqual(0);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect.soft(violations.map(({ id, nodes }) => [id, ...nodes.map(({ target }) => target.join(" "))]), path).toEqual([]);
};

for (const palette of ["midnight", "harbour", "pulse"]) {
    test.describe(palette, () => {
        test.use({ contextOptions: { reducedMotion: "reduce" } });
        test.beforeEach(({ page }) => page.addInitScript((name) => localStorage.setItem("nextstop-palette", name), palette));

        test("public pages are accessible and fit the screen", async ({ page }) => {
            const { jobs: [job] } = await (await page.request.get("/api/job/get")).json();
            for (const path of ["/", "/jobs", "/jobs?keyword=zzz", `/job/${job._id}`, "/browse", `/company/${job.company._id}`, "/about", "/login", "/signup", "/nowhere"]) {
                await check(page, path);
            }
        });

        test("student pages are accessible and fit the screen", async ({ page }) => {
            await signIn(page, "student@nextstop.example");
            for (const path of ["/profile", "/profile/edit", "/applications", "/saved"]) await check(page, path);
        });

        test("recruiter pages are accessible and fit the screen", async ({ page }) => {
            await signIn(page, "recruiter@nextstop.example");
            const { jobs } = await (await page.request.get("/api/job/admin/get")).json();
            const job = jobs.find(({ title }) => title.startsWith("Frontend Engineer"));
            const { applications: [application] } = await (await page.request.get(`/api/application/applicants/get/${job._id}`)).json();
            const applicants = `/admin/job/applications/${job._id}`;
            for (const path of [
                "/admin/jobs", "/admin/job/create", `/admin/job/${job._id}/edit`, applicants, `${applicants}?applicant=${application._id}`,
                "/admin/company", "/admin/company/create", `/admin/company/${job.company._id}/edit`
            ]) await check(page, path);
        });
    });
}
