// An error whose message is safe to show to the person who made the request.
export class AppError extends Error {
    constructor(status, message, errors) {
        super(message);
        this.status = status;
        this.errors = errors;
    }
}
