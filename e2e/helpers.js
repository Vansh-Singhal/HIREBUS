import path from "node:path";
import { test as base, expect } from "@playwright/test";
import { DEMO_PASSWORD } from "../backend/scripts/seedData.js";

export const media = (name) => path.join(import.meta.dirname, "../backend/scripts/media", name);
export const PASSWORD = "a-good-password";

// Fails any test whose pages log an error. Tests that expect one list it in `allowedErrors`.
export const test = base.extend({
    allowedErrors: [[], { option: true }],
    context: async ({ context, allowedErrors }, use) => {
        const errors = [];
        context.on("console", (message) => message.type() === "error" && errors.push(message.text()));
        context.on("weberror", (error) => errors.push(String(error.error())));
        await use(context);
        expect(errors.filter((text) => !allowedErrors.some((allowed) => text.includes(allowed)))).toEqual([]);
    }
});

export const signIn = async (page, email, password = DEMO_PASSWORD) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByRole("main").getByRole("button", { name: "Sign in" }).click();
    await expect(page).not.toHaveURL(/login/);
};

export const signUp = async (page, { name, role = "student" }) => {
    const email = `${name.toLowerCase().replaceAll(" ", ".")}.${crypto.randomUUID().slice(0, 8)}@example.com`;
    await page.goto("/signup");
    await page.getByLabel(role === "recruiter" ? "I’m hiring" : "I’m looking for work").check();
    await page.getByLabel("Full name").fill(name);
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Phone number").fill("+91 98765 43210");
    await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
    await page.getByRole("button", { name: "Create account" }).last().click();
    await expect(page).not.toHaveURL(/signup/);
    return email;
};

export { expect };
