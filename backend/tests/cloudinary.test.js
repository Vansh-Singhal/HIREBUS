// The Cloudinary driver with its network calls replaced. It is what production uses.
import assert from "node:assert/strict";
import { after, afterEach, beforeEach, mock, test } from "node:test";
import { v2 as cloudinary } from "cloudinary";
import { cleanUp } from "./helpers/setup.js";

Object.assign(process.env, { CLOUD_NAME: "demo", CLOUDINARY_API_KEY: "key", CLOUDINARY_API_SECRET: "secret", CLOUDINARY_FOLDER: "nextstop-dev" });
const { default: env } = await import("../config/env.js");
const { deleteFile, privateLinks, saveFile } = await import("../services/storage/cloudinary.js");

let answer;
let destroyed;
beforeEach(() => {
    env.isDev = false;
    answer = { public_id: "nextstop/x/abc", secure_url: "https://res.cloudinary.com/demo/image/upload/v1/nextstop/x/abc.png", bytes: 10 };
    destroyed = [];
    mock.method(cloudinary.uploader, "upload", async () => answer);
    mock.method(cloudinary.uploader, "destroy", async (key, options) => destroyed.push([key, options.resource_type, options.type]));
});
afterEach(() => mock.restoreAll());
after(cleanUp);

const image = { path: "a.png", kind: "image" };
const video = { path: "a.mp4", kind: "video" };

test("resumes are uploaded privately, and their public address is never kept", async () => {
    const file = await saveFile({ path: "cv.pdf", kind: "pdf" }, { folder: "resumes", isPrivate: true, name: "resume" });
    const [, options] = cloudinary.uploader.upload.mock.calls[0].arguments;
    assert.deepEqual([options.type, options.folder], ["authenticated", "nextstop-dev/resumes"]);
    assert.equal(file.url, undefined);

    await saveFile(image, { folder: "x" });
    assert.equal(cloudinary.uploader.upload.mock.calls[1].arguments[1].type, "upload");
});

test("resume links are signed and last five minutes", () => {
    const links = privateLinks({ key: "nextstop/resumes/abc", kind: "pdf" });
    for (const link of [links.url, links.downloadUrl, links.previewUrl]) {
        const params = new URL(link).searchParams;
        const seconds = params.get("expires_at") - Date.now() / 1000;
        assert.ok(seconds > 290 && seconds <= 300, `${seconds} seconds`);
        assert.equal(params.get("type"), "authenticated");
        assert.ok(params.get("signature"));
    }
    assert.equal(new URL(links.downloadUrl).searchParams.get("attachment"), "true");
});

test("a video over 30 seconds is refused and deleted, even if deleting fails", async () => {
    answer = { ...answer, public_id: "nextstop/v/long", duration: 31 };
    await assert.rejects(saveFile(video, { folder: "v" }), { status: 400, message: /30 seconds/ });
    assert.deepEqual(destroyed, [["nextstop/v/long", "video", "upload"]]);

    mock.method(cloudinary.uploader, "destroy", async () => { throw new Error("offline"); });
    await assert.rejects(saveFile(video, { folder: "v" }), { status: 400 });

    answer = { ...answer, duration: 30 };
    assert.equal((await saveFile(video, { folder: "v" })).duration, 30);
});

test("files are deleted by their stored details or by an address from the old version", async () => {
    await deleteFile({ key: "nextstop/resumes/abc", kind: "pdf" });
    await deleteFile("https://res.cloudinary.com/demo/image/upload/v17/old%20photo.jpg");
    await deleteFile("https://res.cloudinary.com/someone-else/image/upload/v17/theirs.jpg");
    await deleteFile("https://example.com/picture.jpg");
    assert.deepEqual(destroyed, [["nextstop/resumes/abc", "image", "authenticated"], ["old photo", "image", undefined]]);
});

test("a development copy of live data can't delete the live site's files", async () => {
    env.isDev = true;
    await deleteFile("https://res.cloudinary.com/demo/image/upload/v17/photo.jpg");
    await deleteFile({ key: "nextstop/resumes/abc", kind: "pdf" });
    assert.deepEqual(destroyed, []);

    await deleteFile({ key: "nextstop-dev/logos/abc", kind: "image", url: "https://x" });
    assert.equal(destroyed.length, 1);
});
