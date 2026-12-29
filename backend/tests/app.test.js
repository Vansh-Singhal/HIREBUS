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

test("the health check tells callers their address, and a header can't fake it", async () => {
    const { body } = await request(app).get("/api/health").set("X-Forwarded-For", "203.0.113.9").expect(200);
    assert.match(body.address, /127\.0\.0\.1|::1/);
});

test("a HEAD request gets the same answer as the page", async () => {
    const [head, get] = [await request(app).head("/jobs"), await request(app).get("/jobs")];
    assert.equal(head.status, get.status);
    assert.equal(head.headers["content-type"], get.headers["content-type"]);
});
