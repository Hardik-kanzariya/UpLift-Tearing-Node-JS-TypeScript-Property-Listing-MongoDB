/**
 * CustomError: For internal application errors
 */
export class CustomError extends Error {
    constructor(message, statusCode = 500, data) {
        super(message);
        this.name = "CustomError";
        this.statusCode = statusCode;
        this.data = data;
        // Maintains proper stack trace for where our error was thrown
        if (Error.captureStackTrace) {
            Error.captureStackTrace(this, CustomError);
        }
    }
}
/**
 * ExternalCustomError: For errors coming from external services
 */
export class ExternalCustomError extends Error {
    constructor(title, detail, statusCode = 500) {
        super(detail);
        this.name = "ExternalCustomError";
        this.statusCode = statusCode;
        this.title = title;
        this.detail = detail;
        if (Error.captureStackTrace) {
            Error.captureStackTrace(this, ExternalCustomError);
        }
    }
}
//# sourceMappingURL=handler.js.map