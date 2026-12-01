export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error instanceof URIError) {
    error = new ApiError(400, "INVALID_ID", "Некорректный идентификатор.");
  } else if (error.type === "entity.parse.failed") {
    error = new ApiError(400, "INVALID_BODY", "Некорректный JSON.");
  } else if (error.type === "entity.too.large") {
    error = new ApiError(413, "BODY_TOO_LARGE", "Слишком большое тело запроса.");
  }
  const known = error instanceof ApiError;
  const body = { code: known ? error.code : "INTERNAL_ERROR",
    message: known ? error.message : "Внутренняя ошибка сервера." };
  if (known && error.details !== undefined) body.details = error.details;
  return res.status(known ? error.status : 500).json({ error: body });
}
