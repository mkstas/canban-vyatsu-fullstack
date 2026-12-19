import type { ApiFailure } from './types';

export class ApiError extends Error {
  readonly parameterErrors: Record<string, string[]>;

  constructor(failure: ApiFailure) {
    super(failure.error);
    this.name = 'ApiError';
    this.parameterErrors = failure.parameter_errors ?? {};
  }
}
