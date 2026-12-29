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
    await expect(page.getByRole("heading", { level: 1, name: `Edit ${company}` })).toBeVisible();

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
    await page.getByRole("button", { name: "Move The forge earlier" }).click();
    await expect(photos.first()).toContainText("The forge");
    await page.reload();
    await expect(photos.first()).toContainText("The forge");

    await page.goto("/admin/job/create");
    await page.getByLabel("Job title").fill(job);
    await page.getByLabel("Job type").selectOption("Contract");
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
