export class AppError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly statusCode: number = 500,
    public readonly details?: Record<string, unknown>
  ) {
    super(message);
    this.name = "AppError";
  }

  static badRequest(message: string, details?: Record<string, unknown>) {
    return new AppError(message, "BAD_REQUEST", 400, details);
  }

  static unauthorized(message = "Unauthorized") {
    return new AppError(message, "UNAUTHORIZED", 401);
  }

  static forbidden(message = "Forbidden") {
    return new AppError(message, "FORBIDDEN", 403);
  }

  static notFound(message = "Not found") {
    return new AppError(message, "NOT_FOUND", 404);
  }

  static internal(message = "Internal server error") {
    return new AppError(message, "INTERNAL_ERROR", 500);
  }
}

export interface ApiErrorResponse {
  error: {
    message: string;
    code: string;
    details?: Record<string, unknown>;
  };
}

export function formatApiError(error: unknown): {
  body: ApiErrorResponse;
  status: number;
} {
  if (error instanceof AppError) {
    return {
      body: {
        error: {
          message: error.message,
          code: error.code,
          details: error.details,
        },
      },
      status: error.statusCode,
    };
  }

  return {
    body: {
      error: {
        message: "Internal server error",
        code: "INTERNAL_ERROR",
      },
    },
    status: 500,
  };
}

export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

export function actionError(message: string): ActionResult<never> {
  return { success: false, error: message };
}

export function actionSuccess<T>(data: T): ActionResult<T> {
  return { success: true, data };
}
