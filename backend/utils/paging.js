// A page past the end shows the last one, so an old link never looks empty.
export const pageOf = (total, { page, limit }) => {
    const pages = Math.max(1, Math.ceil(total / limit));
    const shown = Math.min(page, pages);
    return { total, pages, page: shown, skip: (shown - 1) * limit };
};
