/**
 * Errors from the Box2Box API.
 *
 * The backend answers failures with "problem+json", for example:
 *   { "code": "UNAUTHENTICATED", "title": "Authentication required",
 *     "detail": "Valid authentication is required.", "status": 401, "request_id": "..." }
 *   { "code": "VALIDATION_ERROR", "detail": "One or more fields are invalid.",
 *     "errors": { "email": ["Enter a valid email address."] }, "status": 422, ... }
 */

export interface ApiProblem {
  code?: string;
  title?: string;
  detail?: string;
  status?: number;
  request_id?: string;
  errors?: Record<string, string[] | string>;
  message?: string;
}

export class ApiError extends Error {
  /** HTTP status, or 0 when the server could not be reached. */
  readonly status: number;
  readonly code?: string;
  readonly problem?: ApiProblem;
  /** Field-level validation messages, e.g. { email: ["Enter a valid email address."] }. */
  readonly fieldErrors: Record<string, string>;

  constructor(status: number, problem?: ApiProblem, fallbackMessage?: string) {
    super(problem?.detail || problem?.message || problem?.title || fallbackMessage || `Request failed (${status})`);
    this.name = 'ApiError';
    this.status = status;
    this.code = problem?.code;
    this.problem = problem;
    this.fieldErrors = {};
    for (const [field, messages] of Object.entries(problem?.errors ?? {})) {
      const first = Array.isArray(messages) ? messages[0] : messages;
      if (first) this.fieldErrors[field] = String(first);
    }
  }
}

/** Turns any thrown error into a short message that can be shown to the admin. */
export function getApiErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (error instanceof ApiError) {
    if (error.status === 0) return 'Could not reach the server. Check your connection and try again.';
    const firstFieldError = Object.values(error.fieldErrors)[0];
    if (firstFieldError) return firstFieldError;
    if (error.status === 429) return 'Too many attempts. Please wait a minute and try again.';
    if (error.status >= 500) return 'The server had a problem. Please try again shortly.';
    return error.message || fallback;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
