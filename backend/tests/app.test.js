import assert from "node:assert/strict";
import { test } from "node:test";
import { app, request } from "./helpers/app.js";

test("responses carry security headers", async () => {
    const { headers } = await request(app).get("/api/health");
    assert.equal(headers["x-content-type-options"], "nosniff");
    assert.match(headers["content-security-policy"], /default-src 'self'/);
    assert.match(headers["content-security-policy"], /frame-ancestors 'self'/);
    assert.equal(headers["x-powered-by"], undefined);
    assert.equal(headers["access-control-allow-origin"], undefined);
});

test("missing assets are a 404 and not the page", async () => {
    assert.equal((await request(app).get("/assets/gone.js")).status, 404);
});
