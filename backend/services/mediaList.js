// Shared by company galleries and candidate portfolios: ordered lists of media
// inside a document, with a limit on how many each may hold.
import mongoose from "mongoose";
import { AppError } from "../utils/errors.js";
import { removeFile } from "./storage/index.js";

const items = (path) => ({ $ifNull: [`$${path}`, []] });
const countOf = (path, kind) => ({
    $size: kind ? { $filter: { input: items(path), cond: { $eq: ["$$this.file.kind", kind] } } } : items(path)
});
const at = (doc, path) => path.split(".").reduce((value, key) => value?.[key], doc) ?? [];

// limits: { total?, image?, video? }
const roomFor = (path, kind, limits) => [
    ...(limits.total ? [{ $lt: [countOf(path), limits.total] }] : []),
    ...(limits[kind] ? [{ $lt: [countOf(path, kind), limits[kind]] }] : [])
];

export const hasRoom = (model, owner, path, kind, limits) =>
    model.exists({ ...owner, $expr: { $and: roomFor(path, kind, limits) } });

// The limit is part of the update, so parallel uploads can't slip past it.
export const addItem = async (model, owner, path, item, limits) => {
    const doc = await model.findOneAndUpdate(
        { ...owner, $expr: { $and: roomFor(path, item.file.kind, limits) } },
        { $push: { [path]: item } },
        { returnDocument: "after", runValidators: true }
    ).catch(async (err) => {
        await removeFile(item.file);
        throw err;
    });
    if (!doc) await removeFile(item.file);
    return doc;
};

export const removeItem = async (model, owner, path, itemId) => {
    const before = await model.findOneAndUpdate(
        { ...owner, [`${path}._id`]: itemId },
        { $pull: { [path]: { _id: itemId } } },
        { returnDocument: "before" }
    );
    if (!before) throw new AppError(404, "Not found");
    await removeFile(at(before, path).find((item) => String(item._id) === String(itemId))?.file);
};

export const reorderItems = async (model, owner, path, order) => {
    const ids = [...new Set(order)].map((id) => new mongoose.Types.ObjectId(id));
    const itemWithId = { $first: { $filter: { input: `$${path}`, as: "item", cond: { $eq: ["$$item._id", "$$id"] } } } };

    // Matches only if the list still holds exactly these items. The database moves
    // them itself, so an edit made at the same moment isn't lost.
    const doc = await model.findOneAndUpdate(
        { ...owner, [path]: { $size: ids.length }, [`${path}._id`]: { $all: ids } },
        [{ $set: { [path]: { $map: { input: ids, as: "id", in: itemWithId } } } }],
        { returnDocument: "after", updatePipeline: true }
    );
    if (!doc) throw new AppError(409, "This list has changed. Reload the page and try again.");
    return doc;
};
