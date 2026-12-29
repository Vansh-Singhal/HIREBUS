import { expect, signUp, test } from "./helpers.js";

const openCompany = async (page) => {
    const { companies } = await (await page.request.get("/api/company/all?withPhotos=true")).json();
    await page.goto("/browse");
    await page.getByRole("link", { name: companies[0].name }).click();
    return page.getByRole("main").getByRole("button", { name: /^Photo, open 1/ });
};

test("the mouse label shows over a photo, and goes away with the page", async ({ page }) => {
    await (await openCompany(page)).hover();
    const label = page.locator(".cursor-label");
    await expect(label).toHaveClass(/is-shown/);
    await page.evaluate(() => window.history.back());
    await expect(page).toHaveURL(/browse/);
    await expect(label).not.toHaveClass(/is-shown/);
});

test.describe("with reduced motion", () => {
    test.use({ contextOptions: { reducedMotion: "reduce" } });
    test("nothing moves", async ({ page }) => {
        // Counts every animation that starts, however short.
        await page.addInitScript(() => {
            window.moved = 0;
            for (const name of ["animationstart", "transitionrun"]) {
                document.addEventListener(name, (event) => {
                    if (/transform|translate|scale|rotate/.test(event.propertyName ?? "animation")) window.moved += 1;
                }, true);
            }
        });
        await page.goto("/");
        await expect(page.getByRole("heading", { name: "Look inside before you apply" })).toBeVisible();
        await page.getByRole("button", { name: "Search" }).hover();
        await (await openCompany(page)).hover();
        await expect(page.locator(".cursor-label")).toHaveCount(0);
        expect(await page.evaluate(() => window.moved)).toBe(0);
    });
});

test("a transparent logo stays on white where the browser can't write WebP", async ({ page }) => {
    await page.addInitScript(() => {
        const { toBlob } = HTMLCanvasElement.prototype;
        // What Safari does with a type it can't write.
        HTMLCanvasElement.prototype.toBlob = function write(done, type, quality) {
            toBlob.call(this, done, type === "image/webp" ? "image/png" : type, quality);
        };
    });
    await signUp(page, { name: "Tara Transparent" });
    await page.goto("/profile/edit");
    const png = await page.evaluate(() => {
        const canvas = Object.assign(document.createElement("canvas"), { width: 40, height: 40 });
        canvas.getContext("2d").fillRect(15, 15, 10, 10);
        return canvas.toDataURL("image/png").split(",")[1];
    });
    await page.getByLabel("Add photo").setInputFiles({ name: "logo.png", mimeType: "image/png", buffer: Buffer.from(png, "base64") });
    await expect(page.getByText("Photo saved")).toBeVisible();
    const pixel = await page.evaluate(async () => {
        const { user } = await (await fetch("/api/user/me")).json();
        const picture = await createImageBitmap(await (await fetch(user.profile.photo.lg)).blob());
        const context = Object.assign(document.createElement("canvas"), { width: 40, height: 40 }).getContext("2d");
        context.drawImage(picture, 0, 0);
        return [...context.getImageData(2, 2, 1, 1).data];
    });
    for (const value of pixel) expect(value).toBeGreaterThan(245);
});
