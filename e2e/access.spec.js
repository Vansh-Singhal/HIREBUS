import { expect, signIn, test } from "./helpers.js";

// The browser itself logs refused requests.
test.use({ allowedErrors: ["Failed to load resource"] });

const get = async (page, path) => (await page.request.get(path)).json();

test("private pages ask for sign-in, then open", async ({ page }) => {
    await page.goto("/applications");
    await expect(page).toHaveURL(/login/);
    await page.getByLabel("Email").fill("student@nextstop.example");
    await page.getByLabel("Password", { exact: true }).fill("nextstop-demo");
    await page.getByRole("main").getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/applications/);
});

test("students and recruiters can't use each other's pages or requests", async ({ page }) => {
    await signIn(page, "student@nextstop.example");
    await page.goto("/admin/jobs");
    await expect(page.getByRole("heading", { name: "This page is for recruiters" })).toBeVisible();
    expect((await page.request.post("/api/company/register", { data: { companyName: "Nope" } })).status()).toBe(403);

    const { jobs: [job] } = await get(page, "/api/job/get");
    expect((await page.request.get(`/api/application/applicants/get/${job._id}`)).status()).toBe(403);
    expect((await page.request.delete(`/api/job/admin/delete/${job._id}`)).status()).toBe(403);
});

test("a recruiter can't open another recruiter's jobs, applicants or resumes", async ({ page, browser, baseURL }) => {
    await signIn(page, "recruiter@nextstop.example");
    const { jobs } = await get(page, "/api/job/admin/get");
    const mine = new Set(jobs.map(({ _id }) => _id));
    const other = (await get(page, "/api/job/get?limit=50")).jobs.find(({ _id }) => !mine.has(_id));

    expect((await page.request.get(`/api/application/applicants/get/${other._id}`)).ok()).toBe(false);
    await page.request.put(`/api/job/admin/update/${other._id}`, { data: { title: "Taken" } });
    await page.request.delete(`/api/job/admin/delete/${other._id}`);
    expect((await get(page, `/api/job/get/${other._id}`)).job.title).toBe(other.title);
    await page.goto(`/admin/job/${other._id}/edit`);
    await expect(page.getByText("You can only edit jobs that you posted.")).toBeVisible();

    const context = await browser.newContext({ baseURL });
    const student = await context.newPage();
    await signIn(student, "farhan@nextstop.example");
    const { user: farhan } = await get(student, "/api/user/me");
    const { user: kabir } = await (async () => {
        const second = await browser.newContext({ baseURL });
        const tab = await second.newPage();
        await signIn(tab, "student@nextstop.example");
        const result = await get(tab, "/api/user/me");
        await second.close();
        return result;
    })();
    expect((await student.request.get(`/api/user/${farhan._id}/resume`)).status()).toBe(200);
    expect((await student.request.get(`/api/user/${kabir._id}/resume`)).ok()).toBe(false);
    await context.close();
});

test("signing out clears private data", async ({ page }) => {
    await signIn(page, "student@nextstop.example");
    await page.goto("/applications");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Applications");
    await page.getByRole("button", { name: /^Account/ }).click();
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page.getByText("You’re signed out")).toBeVisible();
    await expect(page.getByText("Kabir Anand")).toHaveCount(0);
    await page.goBack();
    await expect(page).toHaveURL(/login/);
});
