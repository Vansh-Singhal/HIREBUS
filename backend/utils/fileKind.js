import fs from "fs/promises";

const text = (bytes, start, end) => bytes.toString("latin1", start, end);

// Reads the first bytes, because a file's name and declared type can be anything.
export const detectKind = async (filePath) => {
    const handle = await fs.open(filePath);
    const bytes = Buffer.alloc(16);
    try {
        await handle.read(bytes, 0, 16, 0);
    } finally {
        await handle.close();
    }

    if (bytes.readUIntBE(0, 3) === 0xffd8ff) return "image"; // JPEG
    if (text(bytes, 0, 8) === "\x89PNG\r\n\x1a\n") return "image";
    if (text(bytes, 0, 4) === "RIFF" && text(bytes, 8, 12) === "WEBP") return "image";
    if (text(bytes, 0, 5) === "%PDF-") return "pdf";
    if (bytes.readUInt32BE(0) === 0x1a45dfa3) return "video"; // WebM
    // HEIC and AVIF photos and QuickTime videos share this container but don't play everywhere.
    if (text(bytes, 4, 8) === "ftyp" && /^(isom|iso\d|mp4\d|avc1|M4V |MSNV|dash)/.test(text(bytes, 8, 12))) return "video";
    return null;
};
