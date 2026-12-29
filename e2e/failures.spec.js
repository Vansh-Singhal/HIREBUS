import { readFile } from "node:fs/promises";
import { expect, media, signIn, signUp, test } from "./helpers.js";

// What people see when something breaks. The browser and the error page log these failures.
test.use({ allowedErrors: ["Failed to load resource", "RangeError", "dynamically imported module", "net::ERR"] });

const get = async (page, path) => (await page.request.get(path)).json();
const header = (page) => page.getByRole("banner").getByRole("link", { name: "NextStop home" });
const failWith = (page, answer) => page.route(
    (url) => url.pathname.startsWith("/api/") && url.pathname !== "/api/user/me",
    (route) => (answer === "offline" ? route.abort("internetdisconnected") : route.fulfill(answer))
);

const PAGES = {
    visitor: ["/", "/jobs", "/browse", "/job/{job}", "/company/{company}"],
    student: ["/saved", "/applications"],
    recruiter: ["/admin/jobs", "/admin/company", "/admin/job/create", "/admin/job/{job}/edit", "/admin/company/{company}/edit", "/admin/job/applications/{job}"]
};
const FAILURES = {
    "a server error": { status: 500, json: { success: false, message: "Something went wrong on our side" } },
    "an expired session": { status: 401, json: { success: false, message: "Please sign in to continue" } },
    "a deleted record": { status: 404, json: { success: false, message: "It is gone" } },
    "being offline": "offline"
};

for (const [role, paths] of Object.entries(PAGES)) {
    test(`every ${role} page says what went wrong when it can't load`, async ({ page }) => {
        test.slow();
        if (role !== "visitor") await signIn(page, `${role}@nextstop.example`);
        const { jobs: [job] } = await get(page, role === "recruiter" ? "/api/job/admin/get" : "/api/job/get");

        for (const [name, answer] of Object.entries(FAILURES)) {
            for (const path of paths) {
                // Open another page first, so the server counts as awake and nothing waits for it.
                await page.goto("/about");
                await page.waitForLoadState("networkidle");
                await failWith(page, answer);
                await page.evaluate((to) => {
                    window.history.pushState({}, "", to);
                    window.dispatchEvent(new PopStateEvent("popstate"));
                }, path.replace("{job}", job._id).replace("{company}", job.company._id));

                await test.step(`${path} with ${name}`, async () => {
                    if (name === "an expired session" && role !== "visitor") await expect(page).toHaveURL(/login/);
                    else await expect(page.getByRole("main").getByRole("alert").first()).toBeVisible();
                    await expect(page.locator(".skeleton")).toHaveCount(0);
                    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
                    await expect(header(page)).toBeVisible();
                });
                await page.unrouteAll();
            }
            if (name === "an expired session" && role !== "visitor") await page.reload();
        }
    });
}

test("a page that crashes leaves the rest of the site working", async ({ page }) => {
    // A date that can't be read makes the list throw while it is drawn.
    const json = { success: true, jobs: [{ _id: "1", title: "Broken", createdAt: "never" }], total: 1, page: 1, pages: 1, jobTypes: [] };
    await page.route((url) => url.pathname === "/api/job/get", (route) => route.fulfill({ json }));
    await page.goto("/jobs");
    await expect(page.getByRole("heading", { name: "Something went wrong on this page" })).toBeVisible();
    await page.getByRole("banner").getByRole("link", { name: "Companies" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Look inside" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Something went wrong on this page" })).toHaveCount(0);
});

test("going offline explains itself, and reloading works once online", async ({ page, context }) => {
    await page.goto("/jobs");
    await expect(page.getByText(/^\d+ jobs$/)).toBeVisible();
    await context.setOffline(true);
    await page.getByRole("contentinfo").getByRole("link", { name: "About" }).click();
    await expect(page.getByRole("heading", { name: "This page didn’t download" })).toBeVisible();
    await expect(header(page)).toBeVisible();
    await context.setOffline(false);
    await page.getByRole("button", { name: "Reload" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "This page didn’t download" })).toHaveCount(0);
});

test("a search that fails doesn't leave the old results", async ({ page }) => {
    await page.goto("/jobs");
    await expect(page.getByText(/^\d+ jobs$/)).toBeVisible();
    await failWith(page, "offline");
    await page.getByRole("textbox", { name: "Role, skill, company or city" }).fill("zebra");
    await expect(page.getByRole("alert")).toContainText("We can’t reach the server");
    await expect(page.getByText(/^\d+ jobs$/)).toHaveCount(0);
    await page.unrouteAll();
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByText("0 jobs")).toBeVisible();
});

test("a save that never gets an answer stops waiting and keeps the text", async ({ page }) => {
    await page.clock.install();
    await signUp(page, { name: "Tina Timeout" });
    await page.goto("/profile/edit");
    await page.getByLabel("About you").fill("Patience");
    await page.route("**/api/user/profile/update", () => {});
    await page.getByRole("button", { name: "Save details" }).click();
    await expect(page.getByText("Saving…")).toBeVisible();
    await page.clock.fastForward(31_000);
    await expect(page.getByText(/took too long to answer/)).toBeVisible();
    await expect(page.getByLabel("About you")).toHaveValue("Patience");
    await expect(page.getByRole("button", { name: "Save details" })).toBeEnabled();
});

test("missing pictures, videos and resumes say so", async ({ page }) => {
    await signIn(page, "recruiter@nextstop.example");
    const { jobs } = await get(page, "/api/job/admin/get");
    const job = jobs.find(({ applications }) => applications.total > 0);
    const { applications } = await get(page, `/api/application/applicants/get/${job._id}`);
    const { _id } = applications.find(({ applicant }) => applicant?.profile.resume);

    await page.route("**/api/files/**", (route) => route.fulfill({ status: 404, json: { message: "Not found" } }));
    await page.goto(`/admin/job/applications/${job._id}?applicant=${_id}`);
    await expect(page.getByText("This resume is no longer available")).toBeVisible();

    const { companies } = await get(page, "/api/company/all");
    for (const company of companies) {
        const { gallery } = (await get(page, `/api/company/get/${company._id}`)).company;
        const video = gallery.findIndex(({ kind }) => kind === "video");
        if (video === -1) continue;
        await page.goto(`/company/${company._id}`);
        await expect(page.getByText("This photo is no longer available").first()).toBeVisible();
        await page.getByRole("button", { name: /^Video/ }).click();
        await expect(page.getByText("This video can’t be played")).toBeVisible();
        return;
    }
    throw new Error("The demo data has no video");
});

test("double clicks do things once", async ({ page }) => {
    await signUp(page, { name: "Dev Double", role: "recruiter" });
    const id = crypto.randomUUID().slice(0, 8);
    await page.goto("/admin/company/create");
    await page.getByLabel("Company name").fill(`Twice ${id}`);
    await page.getByLabel("Website").fill("twice.example");
    await page.getByLabel("Location").fill("Bhopal, India");
    await page.getByLabel("Description").fill("Once is enough.");
    await page.getByRole("button", { name: "Add company" }).dblclick();
    await expect(page.getByRole("heading", { level: 1, name: `Twice ${id}` })).toBeVisible();

    await page.goto("/admin/job/create");
    await page.getByLabel("Job title").fill(`Twice ${id}`);
    await page.getByRole("radio", { name: "Contract" }).check();
    await page.getByLabel("Location").fill("Bhopal, India");
    await page.getByLabel("Salary").fill("₹9 LPA");
    await page.getByLabel("Experience").fill("1 year");
    await page.getByLabel("Description").fill("Click.");
    await page.getByLabel("Requirements").fill("https://example.com/" + "a-very-long-address".repeat(5));
    await page.getByRole("button", { name: "Post job" }).dblclick();
    await expect(page).toHaveURL(/admin\/jobs$/);
    const { jobs } = await get(page, "/api/job/admin/get");
    expect(jobs).toHaveLength(1);

    // The second click must not close the dialog that the first one opened.
    await page.getByRole("button", { name: `Delete Twice ${id}` }).dblclick();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");

    // The long address must not widen the page.
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto(`/job/${jobs[0]._id}`);
    await expect(page.getByText(/a-very-long-address/)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test("an edit form starts from the newest values, and a job deleted elsewhere goes away", async ({ page, context }) => {
    await signUp(page, { name: "Nia Newest", role: "recruiter" });
    const { company } = await (await page.request.post("/api/company/register", {
        data: { companyName: `Newest ${crypto.randomUUID()}`, website: "new.example", location: "Goa", description: "New." }
    })).json();
    const { job } = await (await page.request.post("/api/job/post", { data: {
        company: company._id, title: "Fresh Job", description: "x", requirements: ["x"], salary: "12 LPA", location: "Goa",
        jobType: "Contract", experience: "1 year", position: 1
    } })).json();

    await page.goto("/admin/jobs");
    await page.getByRole("link", { name: "Edit Fresh Job" }).click();
    await expect(page.getByLabel("Salary")).toHaveValue("12 LPA");
    await page.getByRole("main").getByRole("link", { name: "Your jobs" }).click();
    await context.request.put(`/api/job/admin/update/${job._id}`, { data: { salary: "99 LPA" } });
    await page.getByRole("link", { name: "Edit Fresh Job" }).click();
    await expect(page.getByLabel("Salary")).toHaveValue("99 LPA");

    await page.getByRole("main").getByRole("link", { name: "Your jobs" }).click();
    await context.request.delete(`/api/job/admin/delete/${job._id}`);
    await page.getByRole("button", { name: "Delete Fresh Job" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Delete job" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByText("You haven’t posted a job yet")).toBeVisible();
});

test("editing a profile keeps what was changed on another device", async ({ page, context }) => {
    const change = (data) => context.request.put("/api/user/profile/update", { data });
    await signUp(page, { name: "Dev Devices" });
    await page.goto("/profile");
    await change({ bio: "Written on\nthe phone", skills: ["Maps"] });
    await page.getByRole("link", { name: "Edit profile" }).click();
    await expect(page.getByLabel("About you")).toHaveValue("Written on\nthe phone");
    const skills = page.getByRole("list", { name: "Your skills" }).getByRole("listitem");
    await expect(skills).toHaveText(["Maps"]);

    // And again while the form is open.
    await change({ bio: "Newer\nwords", skills: ["Maps", "Trains"] });
    await page.getByLabel("Phone number").fill("+91 91234 56789");
    await page.getByRole("button", { name: "Save details" }).click();
    await expect(page.getByText("Profile saved")).toBeVisible();
    const { user } = await get(page, "/api/user/me");
    expect([user.contact, user.profile.bio, user.profile.skills]).toEqual(["+91 91234 56789", "Newer\nwords", ["Maps", "Trains"]]);
    await expect(page.getByLabel("About you")).toHaveValue("Newer\nwords");
    await expect(skills).toHaveText(["Maps", "Trains"]);

    // A second save doesn't bring the older words back either.
    await page.getByLabel("Full name").fill("Dev Device");
    await page.getByRole("button", { name: "Save details" }).click();
    await expect.poll(async () => (await get(page, "/api/user/me")).user.fullname).toBe("Dev Device");
    expect((await get(page, "/api/user/me")).user.profile.bio).toBe("Newer\nwords");

    await page.getByLabel("About you").fill("");
    await page.getByRole("button", { name: "Remove Maps" }).click();
    await page.getByRole("button", { name: "Remove Trains" }).click();
    await expect(skills).toHaveCount(0);
    await page.getByRole("button", { name: "Save details" }).click();
    await expect.poll(async () => (await get(page, "/api/user/me")).user.profile).toMatchObject({ bio: "", skills: [] });
});

test("a save whose answer was lost can still be put right", async ({ page }) => {
    await signUp(page, { name: "Lola Lost" });
    await page.goto("/profile/edit");
    const about = page.getByLabel("About you");
    const save = page.getByRole("button", { name: "Save details" });
    await about.fill("Original");
    await save.click();
    await expect(page.getByText("Profile saved")).toBeVisible();

    // Stored, but the answer never arrives.
    await page.route("**/api/user/profile/update", async (route) => {
        await route.fetch();
        await route.abort();
    });
    await about.fill("Mistake");
    await save.click();
    await expect(page.getByText(/can’t reach the server/)).toBeVisible();
    await page.unrouteAll();
    await about.fill("Original");
    await save.click();
    await expect.poll(async () => (await get(page, "/api/user/me")).user.profile.bio).toBe("Original");
});

test("an old tab can't change the account that signed in after it", async ({ page, context }) => {
    await signUp(page, { name: "Ana First" });
    await page.goto("/profile/edit");
    await page.getByLabel("About you").fill("Ana's words");

    const tab = await context.newPage();
    await tab.request.post("/api/user/logout");
    await signUp(tab, { name: "Cam Second" });
    await page.getByRole("button", { name: "Save details" }).click();
    await expect(page.getByText(/Another account has signed in/)).toBeVisible();
    await page.getByLabel("Add photo").setInputFiles(media("copper-1.webp"));
    await expect(page.getByText(/Another account has signed in/)).toHaveCount(2);
    const { user } = await get(tab, "/api/user/me");
    expect([user.fullname, user.profile.bio, user.profile.photo]).toEqual(["Cam Second", "", null]);
    await expect(page.getByLabel("About you")).toHaveValue("Ana's words");

    await page.reload();
    await expect(page.getByLabel("Full name")).toHaveValue("Cam Second");
});

test("a double click saves a job once, and a gallery changed in another tab catches up", async ({ page, browser, baseURL }) => {
    await signUp(page, { name: "Sana Saver" });
    let sent = 0;
    await page.route("**/api/user/saved/*", async (route) => {
        sent += 1;
        await new Promise((resolve) => { setTimeout(resolve, 300); });
        await route.continue();
    });
    await page.goto("/jobs");
    const save = page.getByRole("button", { name: /^Save / }).first();
    await save.dblclick();
    await expect(save).toHaveAttribute("aria-pressed", "true");
    await page.waitForLoadState("networkidle");
    expect(sent).toBe(1);
    expect((await get(page, "/api/user/saved")).jobs).toHaveLength(1);

    const other = await browser.newContext({ baseURL });
    const recruiter = await other.newPage();
    await signUp(recruiter, { name: "Gita Gallery", role: "recruiter" });
    const { company } = await (await recruiter.request.post("/api/company/register", {
        data: { companyName: `Gallery ${crypto.randomUUID()}`, website: "g.example", location: "Goa", description: "G." }
    })).json();
    const file = { name: "a.webp", mimeType: "image/webp", buffer: await readFile(media("copper-1.webp")) };
    for (const caption of ["One", "Two", "Three"]) await recruiter.request.post(`/api/company/${company._id}/gallery`, { multipart: { file, caption } });
    await recruiter.goto(`/admin/company/${company._id}/edit`);
    await expect(recruiter.getByRole("button", { name: /^Delete/ })).toHaveCount(3);
    const { companies } = await get(recruiter, "/api/company/get");
    // Not the first photo: the home page of another test may be showing that one.
    await recruiter.request.delete(`/api/company/${company._id}/gallery/${companies[0].gallery.at(-1)._id}`);
    await recruiter.getByRole("button", { name: /^Move .* later/ }).first().click();
    await expect(recruiter.getByText("This list has changed", { exact: false })).toBeVisible();
    await expect(recruiter.getByRole("button", { name: /^Delete/ })).toHaveCount(2);
    await other.close();
});

test("a failed delete says so inside the dialog", async ({ page }) => {
    await signUp(page, { name: "Dia Dialog" });
    await page.goto("/profile/edit");
    await page.getByLabel("Add resume").setInputFiles(media("resume-kabir.pdf"));
    await page.getByRole("button", { name: "Delete resume" }).click();
    await failWith(page, FAILURES["a server error"]);
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: "Delete resume" }).click();
    await expect(dialog.getByRole("alert")).toContainText("Something went wrong on our side");
});
