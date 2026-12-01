/** The backend's error body (every non-2xx response). */
export interface ApiErrorBody {
  statusCode: number;
  /** Stable code, translated by the app (e.g. LOAN_DUPLICATE_REQUEST). */
  code: string;
  message: string;
  details?: { field: string; message: string }[];
  params?: Record<string, unknown>;
  requestId?: string;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: ApiErrorBody['details'];
  readonly params: ApiErrorBody['params'];
  readonly requestId?: string;

  constructor(status: number, body: Partial<ApiErrorBody> | undefined) {
    super(body?.message ?? `Request failed with ${status}`);
    this.name = 'ApiError';
    this.status = status;
    this.code = body?.code ?? 'UNKNOWN';
    this.details = body?.details;
    this.params = body?.params;
    this.requestId = body?.requestId;
  }
}

/**
 * Turns an openapi-fetch result into data or a thrown ApiError, so TanStack
 * Query sees failures as errors.
 */
export function unwrap<T>(result: {
  data?: T;
  error?: unknown;
  response: Response;
}): T {
  if (result.error !== undefined || !result.response.ok) {
    throw new ApiError(
      result.response.status,
      result.error as Partial<ApiErrorBody>,
    );
  }
  return result.data as T;
}
