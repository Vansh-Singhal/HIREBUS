import { expect, signIn, signUp, test } from "./helpers.js";

// Presses Tab until something with this name has focus, as a keyboard user would.
const tabTo = async (page, name) => {
    for (let count = 0; count < 60; count += 1) {
        await page.keyboard.press("Tab");
        const label = await page.evaluate(() => {
            const element = document.activeElement;
            return element.getAttribute("aria-label") ?? element.innerText ?? "";
        });
        if (name.test(label.trim())) return;
    }
    throw new Error(`Tab never reached ${name}`);
};

test("finding and applying to a job works with the keyboard alone", async ({ page }) => {
    await signUp(page, { name: "Keya Keyboard" });
    await page.goto("/");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
    await page.keyboard.press("Enter");

    await page.keyboard.press("Tab");
    await expect(page.getByLabel("Role, skill, company or city")).toBeFocused();
    await page.keyboard.type("embedded");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/jobs\?keyword=embedded/);
    await expect(page.getByRole("heading", { level: 1, name: "Jobs" })).toBeVisible();

    const job = page.getByRole("main").getByRole("listitem").getByRole("link").first();
    const title = await job.innerText();
    await tabTo(page, new RegExp(`^${title}$`));
    await page.keyboard.press("Enter");
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    await expect(page.getByRole("main")).toBeFocused();

    await tabTo(page, /^Apply$/);
    await page.keyboard.press("Enter");
    const sending = page.getByRole("region", { name: "What you’re sending" });
    await expect(sending).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(sending).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Apply" })).toBeFocused();

    await page.keyboard.press("Enter");
    await tabTo(page, /^Send application$/);
    await page.keyboard.press("Enter");
    await expect(page.getByText("Application sent")).toBeVisible();
});

test("the gallery opens, moves and closes with the keyboard", async ({ page }) => {
    await page.goto("/browse");
    await page.getByRole("link", { name: "Tidewater Maps" }).click();
    await tabTo(page, /^Photo, open 1 of 4/);
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("A survey route");
    await page.keyboard.press("ArrowRight");
    await expect(dialog).toContainText("How a map is built up");
    await page.keyboard.press("ArrowRight");
    await expect(dialog).toContainText("The drawing table");
    await page.keyboard.press("ArrowLeft");
    await expect(dialog).toContainText("How a map is built up");
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(page.getByRole("button", { name: /open \d of 4/ }).and(page.locator(":focus"))).toHaveCount(1);
});

test("a recruiter can reorder a gallery with the keyboard", async ({ page }) => {
    await signIn(page, "recruiter@nextstop.example");
    await page.goto("/admin/company");
    await page.getByRole("link", { name: "Edit and photos" }).first().click();
    const cards = page.getByRole("list").filter({ has: page.getByRole("button", { name: /^Delete/ }) }).getByRole("listitem");
    await expect(page).toHaveURL(/\/edit$/);
    await expect(cards).toHaveCount(3);
    const second = await cards.nth(1).locator("p").innerText();
    await tabTo(page, new RegExp(`^Move ${second} earlier$`));
    await page.keyboard.press("Enter");
    await expect(cards.first()).toContainText(second);
});
