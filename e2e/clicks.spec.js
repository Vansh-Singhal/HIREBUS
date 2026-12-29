import { expect, media, PASSWORD, signUp, test } from "./helpers.js";

// Whoever clicks a link goes there, whatever a timer or a slow answer wants afterwards.

const after = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

// The code of these pages takes this long to arrive, as on a slow connection.
const slowPages = (page, ms = 1200) => page.route(/assets\/(JobPage|Companies|About)-.*\.js/, async (route) => {
    await after(ms);
    await route.continue();
});

// Holds the next answer until `answer()` is called. `asked` ends once the request has been made.
const hold = async (page, url, reply = (route) => route.continue()) => {
    let answer;
    let ask;
    const answered = new Promise((resolve) => { answer = resolve; });
    const asked = new Promise((resolve) => { ask = resolve; });
    let done;
    const finished = new Promise((resolve) => { done = resolve; });
    await page.route(url, async (route) => {
        ask();
        await answered;
        await reply(route);
        done();
    });
    return { asked, answer: async () => { answer(); await finished; } };
};

const get = async (page, path) => (await page.request.get(path)).json();
const header = (page, name) => page.getByRole("banner").getByRole("link", { name, exact: true });
const searchBox = (page) => page.getByRole("textbox", { name: "Role, skill, company or city" });

for (const target of ["a job", "a header link"]) {
    test(`clicking ${target} while a search is waiting opens it, and going back keeps the search`, async ({ page }) => {
        await slowPages(page);
        await page.goto("/jobs?sort=oldest");
        const link = target === "a job"
            ? page.getByRole("main").getByRole("heading", { level: 2 }).first().getByRole("link")
            : header(page, "Companies");
        const there = target === "a job" ? /\/job\/\w+$/ : /\/browse$/;

        // The first time the page's code is still on its way. The second time it is there at once.
        for (const text of ["engineer", "designer"]) {
            await expect(link).toBeVisible();
            await searchBox(page).fill(text);
            await link.click();
            await expect(page).toHaveURL(there);
            await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
            // Longer than the search waits.
            await after(500);
            await expect(page).toHaveURL(there);

            await page.goBack();
            await expect(page).toHaveURL(new RegExp(`/jobs\\?.*keyword=${text}`));
            await expect(searchBox(page)).toHaveValue(text);
            const { total } = await get(page, `/api/job/get?keyword=${text}`);
            await expect(page.getByText(`${total} jobs`, { exact: true })).toBeVisible();
        }
    });
}

test("the browser's back button wins over a waiting search", async ({ page }) => {
    await page.goto("/about");
    await header(page, "Jobs").click();
    await expect(page.getByText(/^\d+ jobs$/)).toBeVisible();
    // After a reload, the page before this one has to download again.
    await page.reload();
    await expect(page.getByText(/^\d+ jobs$/)).toBeVisible();
    await slowPages(page);
    await searchBox(page).fill("engineer");
    await page.goBack();
    await expect(page.getByRole("heading", { level: 1, name: "About NextStop" })).toBeVisible();
    await after(500);
    await expect(page).toHaveURL(/\/about$/);
});

// `there` is slow to open, so the answer can come before or after it has.
for (const when of ["while the page opens", "after the page opened"]) {
    const leaveAndAnswer = async (page, held, there = "Companies") => {
        await held.asked;
        await (there === "About" ? page.getByRole("contentinfo") : page.getByRole("banner")).getByRole("link", { name: there, exact: true }).click();
        const url = there === "Companies" ? /\/browse$/ : /\/about$/;
        if (when === "after the page opened") await expect(page).toHaveURL(url);
        await held.answer();
        await expect(page).toHaveURL(url);
        await after(500);
        await expect(page).toHaveURL(url);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    };

    test(`a new company or job doesn't move someone who left, ${when}`, async ({ page }) => {
        await signUp(page, { name: "Lee Leaver", role: "recruiter" });
        await slowPages(page);
        const name = `Left ${crypto.randomUUID().slice(0, 8)}`;
        await page.goto("/admin/company/create");
        await page.getByLabel("Company name").fill(name);
        await page.getByLabel("Website").fill("left.example");
        await page.getByLabel("Location").fill("Goa, India");
        await page.getByLabel("Description").fill("Left early.");
        const company = await hold(page, "**/api/company/register");
        await page.getByRole("button", { name: "Add company" }).click();
        await leaveAndAnswer(page, company);
        await expect(page.getByText(/^Company added/)).toBeVisible();

        await page.goto("/admin/job/create");
        await page.getByLabel("Job title").fill("Left Job");
        await page.getByRole("radio", { name: "Contract" }).check();
        await page.getByLabel("Location").fill("Goa, India");
        await page.getByLabel("Salary").fill("1 LPA");
        await page.getByLabel("Experience").fill("1 year");
        await page.getByLabel("Openings").fill("1");
        await page.getByLabel("Description").fill("x");
        await page.getByLabel("Requirements").fill("x");
        const job = await hold(page, "**/api/job/post");
        await page.getByRole("button", { name: "Post job" }).click();
        await leaveAndAnswer(page, job);
        await expect(page.getByText("Job posted")).toBeVisible();
    });

    test(`signing in or out doesn't move someone who left, ${when}`, async ({ page }) => {
        const email = await signUp(page, { name: "Gil Goer" });
        await slowPages(page);
        await page.goto("/applications");
        const out = await hold(page, "**/api/user/logout");
        await page.getByRole("banner").getByRole("button", { name: /Gil Goer/ }).click();
        await page.getByRole("button", { name: "Sign out" }).click();
        await leaveAndAnswer(page, out);
        await expect(header(page, "Sign in")).toBeVisible();

        await page.goto("/login");
        await page.getByLabel("Email").fill(email);
        await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
        const login = await hold(page, "**/api/user/login");
        await page.getByRole("main").getByRole("button", { name: "Sign in" }).click();
        await leaveAndAnswer(page, login, "About");
        await expect(page.getByRole("banner").getByRole("button", { name: /Gil Goer/ })).toBeVisible();
    });
}

test.describe("with an ended session", () => {
    test.use({ allowedErrors: ["status of 401"] });
    test("the news doesn't move someone who is on the way to a public page", async ({ page }) => {
        await signUp(page, { name: "Eve Ended" });
        await slowPages(page);
        const list = await hold(page, "**/api/application/get", (route) => route.fulfill({ status: 401, json: { message: "Please sign in to continue", success: false } }));
        await page.goto("/applications");
        await list.asked;
        await header(page, "Companies").click();
        await list.answer();
        await expect(page.getByText("Your session has ended.", { exact: false })).toBeVisible();
        await expect(page).toHaveURL(/\/browse$/);
        await after(500);
        await expect(page).toHaveURL(/\/browse$/);
    });
});

test("downloading an old resume, which has no download link, stays in the app", async ({ page, context }) => {
    await signUp(page, { name: "Oda Old" });
    await page.goto("/profile/edit");
    await page.getByLabel("Add resume").setInputFiles(media("resume-kabir.pdf"));
    await expect(page.getByText("Resume saved")).toBeVisible();
    await page.route("**/api/user/*/resume", async (route) => {
        const answer = await (await route.fetch()).json();
        await route.fulfill({ json: { ...answer, resume: { ...answer.resume, downloadUrl: null } } });
    });
    await page.goto("/profile");
    await page.getByRole("button", { name: /^Open / }).click();
    const opened = context.waitForEvent("page");
    await page.getByRole("button", { name: "Download" }).click();
    await opened;
    await after(500);
    await expect(page).toHaveURL(/\/profile$/);
});

test("one quick click opens a company, and a first touch only unfolds it", async ({ page, browser, baseURL }) => {
    const last = (on) => on.getByRole("main").getByRole("listitem").getByRole("link").last();
    // Some computers with a mouse say that they can't point at things.
    await page.addInitScript(() => {
        const { matchMedia } = window;
        window.matchMedia = (query) => matchMedia.call(window, query === "(hover: none)" ? "all" : query);
    });
    await page.goto("/browse");
    await last(page).click();
    await expect(page).toHaveURL(/\/company\/\w+$/);

    const phone = await browser.newContext({ baseURL, hasTouch: true, isMobile: true, viewport: { width: 360, height: 780 } });
    const tab = await phone.newPage();
    await tab.goto("/browse");
    await last(tab).tap();
    await expect(tab.getByRole("main").getByRole("listitem").last()).toHaveClass(/is-open/);
    await expect(tab).toHaveURL(/\/browse$/);
    await last(tab).tap();
    await expect(tab).toHaveURL(/\/company\/\w+$/);
    await phone.close();
});
