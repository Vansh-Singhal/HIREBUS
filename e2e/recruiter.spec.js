import { readFile } from "node:fs/promises";
import { expect, media, signIn, signUp, test } from "./helpers.js";

test("a recruiter sets up a company, posts a job and accepts an applicant, who sees it", async ({ page, browser, baseURL }) => {
    await signUp(page, { name: "Ravi Recruiter", role: "recruiter" });

    // Company and job names must be unique for the test to be repeatable.
    const id = crypto.randomUUID().slice(0, 8);
    const company = `Lakeside Tools ${id}`;
    const job = `Toolmaker ${id}`;

    await page.goto("/admin/company/create");
    await page.getByLabel("Company name").fill(company);
    await page.getByLabel("Website").fill("lakeside.example");
    await page.getByLabel("Location").fill("Bhopal, India");
    await page.getByLabel("Description").fill("We make hand tools that last.");
    await page.getByRole("button", { name: "Add company" }).click();
    await expect(page.getByRole("heading", { level: 1, name: company })).toBeVisible();

    const picker = page.getByLabel("Add photo or video");
    const photos = page.getByRole("list").filter({ has: page.getByRole("button", { name: /^Delete/ }) }).getByRole("listitem");
    for (const [index, name] of ["copper-1.webp", "copper-2.webp", "tidewater-video.webm"].entries()) {
        await picker.setInputFiles(media(name));
        await expect(photos).toHaveCount(index + 1);
    }
    await picker.setInputFiles(media("tidewater-video.webm"));
    await expect(page.getByRole("alert").filter({ hasText: "There is already a video" })).toBeVisible();

    await page.getByRole("button", { name: "Edit Photo 2" }).click();
    await page.getByRole("textbox", { name: "Caption" }).fill("The forge");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    // The new order shows before it is saved, so wait for the save before reloading.
    const saved = page.waitForResponse("**/gallery/order");
    await page.getByRole("button", { name: "Move The forge earlier" }).click();
    await expect(photos.first()).toContainText("The forge");
    await saved;
    await page.reload();
    await expect(photos.first()).toContainText("The forge");

    await page.goto("/admin/job/create");
    await page.getByLabel("Job title").fill(job);
    await page.getByRole("radio", { name: "Contract" }).check();
    await page.getByLabel("Location").fill("Bhopal, India");
    await page.getByLabel("Salary").fill("₹9 LPA");
    await page.getByLabel("Experience").fill("1 year");
    await page.getByLabel("Description").fill("Make and test new tools.");
    await page.getByLabel("Requirements").fill("Steady hands\nPatience, and care");
    await page.getByRole("button", { name: "Post job" }).click();
    await expect(page).toHaveURL(/admin\/jobs$/);

    // Someone with a resume and a portfolio applies in another browser.
    const other = await browser.newContext({ baseURL });
    const student = await other.newPage();
    await signIn(student, "leela@nextstop.example");
    await student.goto(`/jobs?keyword=${id}`);
    await student.getByRole("link", { name: job }).click();
    await expect(student.getByText("Patience, and care")).toBeVisible();
    await student.getByRole("button", { name: "The forge" }).click();
    await expect(student.getByRole("dialog")).toContainText("The forge");
    await student.keyboard.press("Escape");
    await expect(student.getByRole("dialog")).toHaveCount(0);
    await student.getByRole("button", { name: "Apply" }).click();
    await student.getByRole("button", { name: "Send application" }).click();
    await expect(student.getByText("Application sent")).toBeVisible();

    await page.reload();
    await page.getByRole("link", { name: "Review 1 applicant" }).click();
    await page.getByRole("link", { name: /Leela Thomas/ }).click();
    const review = page.getByRole("article", { name: "Leela Thomas" });
    await expect(review.getByText("resume-leela.pdf")).toBeVisible();
    await expect(review.getByText("Clinic check-in")).toBeVisible();
    await review.getByRole("button", { name: "Accept" }).click();
    await expect(review.getByRole("button", { name: "Undo decision" })).toBeVisible();

    await student.goto("/applications");
    await expect(student.getByRole("listitem").filter({ hasText: job }).first()).toContainText("Accepted");
    await other.close();
});

test("photos moved quickly are saved one at a time, and a delete can't be dismissed halfway", async ({ page }) => {
    await signUp(page, { name: "Rhea Reorder", role: "recruiter" });
    await page.goto("/admin/company/create");
    await page.getByLabel("Company name").fill(`Quickhands ${crypto.randomUUID().slice(0, 8)}`);
    await page.getByLabel("Website").fill("quick.example");
    await page.getByLabel("Location").fill("Bhopal, India");
    await page.getByLabel("Description").fill("We move things.");
    await page.getByRole("button", { name: "Add company" }).click();

    const photos = page.getByRole("list").filter({ has: page.getByRole("button", { name: /^Delete/ }) }).getByRole("listitem");
    for (const [index, caption] of ["One", "Two", "Three"].entries()) {
        await page.getByLabel("Add photo or video").setInputFiles(media("copper-1.webp"));
        await expect(photos).toHaveCount(index + 1);
        await page.getByRole("button", { name: `Edit Photo ${index + 1}` }).click();
        await page.getByRole("textbox", { name: "Caption" }).fill(caption);
        await page.getByRole("button", { name: "Save", exact: true }).click();
        await expect(photos.nth(index)).toContainText(caption);
    }

    // The first save is the slowest, so sending them together would end in the wrong order.
    let open = 0;
    let most = 0;
    let delay = 600;
    await page.route("**/gallery/order", async (route) => {
        most = Math.max(most, open += 1);
        const wait = delay;
        delay = 50;
        await new Promise((resolve) => { setTimeout(resolve, wait); });
        await route.continue();
        open -= 1;
    });
    await page.getByRole("button", { name: "Move Three earlier" }).click();
    await page.getByRole("button", { name: "Move Three earlier" }).click();
    await page.getByRole("button", { name: "Move Two earlier" }).click();
    await expect(photos).toContainText(["Three", "Two", "One"]);
    await expect.poll(async () => {
        const { companies: [company] } = await (await page.request.get("/api/company/get")).json();
        return company.gallery.map(({ caption }) => caption).join();
    }).toBe("Three,Two,One");
    expect(most).toBe(1);
    await expect(photos).toContainText(["Three", "Two", "One"]);

    await page.route("**/gallery/*", async (route) => {
        await new Promise((resolve) => { setTimeout(resolve, 1500); });
        await route.continue();
    });
    await page.getByRole("button", { name: "Delete One" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: /^Delete/ }).click();
    await expect(dialog.getByText("Deleting…")).toBeVisible();
    // Browsers let a page refuse one Escape, but close the dialog on the next.
    for (let i = 0; i < 3; i += 1) await page.keyboard.press("Escape");
    await expect(dialog.getByText("Deleting…")).toBeVisible();
    await expect(dialog).toHaveCount(0);
    await expect(photos).toHaveCount(2);
});

test("very long words in names and titles stay on a phone's screen", async ({ page, browser, baseURL }) => {
    const long = "Pneumonoultramicroscopicsilicovolcanoconiosis";
    await signUp(page, { name: `${long} ${long}`, role: "recruiter" });
    const { company } = await (await page.request.post("/api/company/register", {
        data: { companyName: `${long} ${crypto.randomUUID().slice(0, 8)}`, website: "long.example", location: long, description: long }
    })).json();
    const { job } = await (await page.request.post("/api/job/post", {
        data: { title: long, description: long, requirements: long, salary: long.slice(0, 30), location: long, jobType: "Full-time", experience: "1 year", position: 1, company: company._id }
    })).json();
    const other = await browser.newContext({ baseURL, viewport: { width: 360, height: 740 } });
    const student = await other.newPage();
    await signUp(student, { name: `${long} ${long}` });
    const link = `https://example.com/${long.repeat(2)}`;
    await student.request.put("/api/user/profile/update", { data: { bio: link, skills: [long.slice(0, 40)] } });
    const file = { name: "a.webp", mimeType: "image/webp", buffer: await readFile(media("copper-1.webp")) };
    await student.request.post("/api/user/portfolio", { multipart: { file, title: long, description: link, link } });
    await student.request.post(`/api/application/apply/${job._id}`);

    const tooWide = (on) => on.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    await student.goto("/profile");
    await expect(student.getByRole("heading", { level: 3 })).toHaveText(long);
    expect.soft(await tooWide(student), "the student's profile").toBe(0);
    await other.close();

    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(`/admin/job/applications/${job._id}`);
    await page.getByRole("main").getByRole("link", { name: new RegExp(long) }).click();
    await expect(page.getByRole("heading", { level: 3, name: long })).toBeVisible();
    expect.soft(await tooWide(page), "the applicant's page").toBe(0);

    for (const path of ["/", "/jobs", "/browse", `/job/${job._id}`, `/company/${company._id}`, "/profile", "/admin/company", `/admin/company/${company._id}/edit`, "/admin/jobs", `/admin/job/applications/${job._id}`]) {
        await page.goto(path);
        await page.waitForLoadState("networkidle");
        expect.soft(await tooWide(page), path).toBe(0);
    }
});
