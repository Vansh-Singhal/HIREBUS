// The one spelling of an email that counts. Finding an account, limiting its sign-ins and
// migrating old data all use this, so no other spelling reaches an account uncounted.
export const normalizeEmail = (email) => String(email).trim().toLowerCase();
