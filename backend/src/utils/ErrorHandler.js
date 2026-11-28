class ErrorHandler extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;

    // Captures the stack trace so we know EXACTLY which line failed
    Error.captureStackTrace(this, this.constructor);
  }
}

export default ErrorHandler;
