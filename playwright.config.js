import { defineConfig, devices } from "@playwright/test";

// Its own port, so the tests can run while `npm run dev` is open.
const port = process.env.E2E_PORT || "3210";
const baseURL = `http://localhost:${port}`;

export default defineConfig({
    testDir: "e2e",
    fullyParallel: true,
    forbidOnly: Boolean(process.env.CI),
    reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
    use: { baseURL, trace: "retain-on-failure" },
    webServer: {
        command: "node e2e/server.js",
        env: { PORT: port },
        url: `${baseURL}/api/health`,
        timeout: 120_000
    },
    projects: [
        { name: "desktop", use: { ...devices["Desktop Chrome"] } },
        { name: "phone", testMatch: /student|pages/, use: { ...devices["Pixel 7"], viewport: { width: 360, height: 780 } } }
    ]
});
