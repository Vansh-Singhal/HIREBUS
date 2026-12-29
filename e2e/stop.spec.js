import { expect, signUp, test } from "./helpers.js";

const stage = (page, view) => page.locator(`.stage[data-view="${view}"]`);

test("without a graphics card, the bus stop is a picture", async ({ page }) => {
    for (const [path, view] of [["/", "hero"], ["/login", "door"], ["/signup?role=recruiter", "board"]]) {
        await page.goto(path);
        await expect(stage(page, view)).toHaveClass(/is-still/);
        await expect(stage(page, view)).toHaveCSS("background-image", new RegExp(`${view}-midnight`));
        await expect(page.locator("canvas")).toHaveCount(0);
    }
});

// Test computers draw without a graphics card. This hides that, and gives the page frames that
// are `ms` apart, however long they really took.
const pretend = (page, ms) => page.addInitScript((step) => {
    const { getContext } = HTMLCanvasElement.prototype;
    HTMLCanvasElement.prototype.getContext = function get(type, options) {
        return getContext.call(this, type, options && { ...options, failIfMajorPerformanceCaveat: false });
    };
    for (const { prototype } of [WebGLRenderingContext, WebGL2RenderingContext]) {
        const { getParameter } = prototype;
        const UNMASKED_RENDERER = 0x9246;
        prototype.getParameter = function get(name) {
            return name === UNMASKED_RENDERER ? "A graphics card" : getParameter.call(this, name);
        };
    }
    const next = window.requestAnimationFrame.bind(window);
    let now = 0;
    window.requestAnimationFrame = (draw) => next(() => draw(now += step));
}, ms);

test.describe("with a graphics card", () => {
    // Drawing without a real one is slow, and the browser says so. So wait longer than usual.
    test.slow();
    const soon = { timeout: 30_000 };
    test.use({ viewport: { width: 900, height: 600 }, allowedErrors: ["GPU stall"] });

    test("a card that is too slow gets the picture after a moment", async ({ page }) => {
        await pretend(page, 120);
        await page.goto("/");
        await expect(stage(page, "hero").locator("canvas")).toBeVisible(soon);
        await expect(stage(page, "hero")).toHaveClass(/is-still/, soon);
        await expect(page.locator("canvas")).toHaveCount(0);
        await expect(stage(page, "hero")).toHaveCSS("background-image", /hero-midnight/);
    });

    test("the bus stop is drawn, and its board opens a job", async ({ page }) => {
        await pretend(page, 16);
        await page.goto("/");
        const canvas = stage(page, "hero").locator("canvas");
        await expect(canvas).toBeVisible(soon);
        const { width, height } = await canvas.boundingBox();
        const find = () => page.evaluate(([right, bottom]) => {
            const board = document.querySelector("canvas");
            for (let y = 60; y < bottom * 0.6; y += 25) {
                for (let x = right * 0.5; x < right; x += 25) {
                    board.dispatchEvent(new PointerEvent("pointermove", { clientX: x, clientY: y, bubbles: true }));
                    if (board.style.cursor === "pointer") return { x, y };
                }
            }
            return null;
        }, [width, height]);
        await expect.poll(find, soon).not.toBeNull();
        const { x, y } = await find();
        await page.mouse.click(x, y);
        await expect(page).toHaveURL(/\/job\/\w+$/, soon);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    });

    test("signing up moves to the board or the bus, and boards it", async ({ page }) => {
        await pretend(page, 16);
        await page.goto("/signup");
        await expect(stage(page, "door").locator("canvas")).toBeVisible(soon);
        await page.getByLabel("I’m hiring").check();
        await expect(stage(page, "board").locator("canvas")).toBeVisible(soon);
        await signUp(page, { name: "Bo Boarding" });
        await expect(page.getByRole("banner").getByRole("button", { name: /Bo Boarding/ })).toBeVisible();
    });
});
