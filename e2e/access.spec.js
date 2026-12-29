import { expect, PASSWORD, signIn, signUp, test } from "./helpers.js";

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

test("the next person on the same computer sees nothing from the last one", async ({ page, browser, baseURL }) => {
    const other = await browser.newContext({ baseURL });
    const email = await signUp(await other.newPage(), { name: "Nisha Next" });
    await other.close();

    await signIn(page, "student@nextstop.example");
    await page.goto("/applications");
    const last = (await get(page, "/api/application/get")).applications.find(({ job }) => job).job;
    await expect(page.getByRole("link", { name: last.title })).toBeVisible();
    await page.getByRole("button", { name: /^Account/ }).click();
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page.getByText("You’re signed out")).toBeVisible();

    // No reload in between, and no answer for the new person yet, so anything on screen
    // would come from the last one.
    let answer;
    const held = new Promise((resolve) => { answer = resolve; });
    await page.route("**/api/application/get", async (route) => {
        await held;
        await route.continue();
    });
    await expect(page).toHaveURL(/\/$/);
    await page.getByRole("banner").getByRole("link", { name: "Sign in" }).click();
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
    await page.getByRole("main").getByRole("button", { name: "Sign in" }).click();
    await expect(page).not.toHaveURL(/login/);
    await page.getByRole("banner").getByRole("link", { name: "Applications" }).click();
    await expect(page).toHaveURL(/applications/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: last.title })).toHaveCount(0);
    answer();
    await expect(page.getByText("Kabir")).toHaveCount(0);
});

test("a failed account check offers another try instead of signing people out", async ({ page }) => {
    await signIn(page, "student@nextstop.example");
    let broken = true;
    await page.route("**/api/user/me", (route) => (broken
        ? route.fulfill({ status: 500, json: { success: false, message: "Something went wrong" } })
        : route.continue()));
    await page.goto("/applications");
    await expect(page.getByText("We couldn’t check your account")).toBeVisible();
    await expect(page).toHaveURL(/applications/);
    broken = false;
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Applications");
});

test("a session that ends while editing keeps what was typed", async ({ page, context }) => {
    await signUp(page, { name: "Tara Typing" });
    await page.goto("/profile/edit");
    await page.getByLabel("About you").fill("Long careful text");
    await context.clearCookies();
    await page.getByRole("button", { name: "Save details" }).click();
    await expect(page.getByText(/Your session has ended/)).toBeVisible();
    await expect(page.getByLabel("About you")).toHaveValue("Long careful text");
});

test("applying again from an old tab shows the application", async ({ page, context }) => {
    await signUp(page, { name: "Tushar Tabs" });
    await page.goto("/jobs");
    const { jobs: [job] } = await get(page, "/api/job/get");
    await page.goto(`/job/${job._id}`);
    await page.getByRole("button", { name: "Apply" }).click();
    await context.request.post(`/api/application/apply/${job._id}`);
    await page.getByRole("button", { name: /^Send application|^Apply/ }).last().click();
    await expect(page.getByRole("heading", { name: "Your application" })).toBeFocused();
});
