export type ApiEnvelope = {
  is_successful: boolean;
  time: string;
};

export type ApiFailure = ApiEnvelope & {
  is_successful: false;
  error: string;
  parameter_errors?: Record<string, string[]>;
};

export type ApiSuccess<T> = ApiEnvelope & { is_successful: true } & T;
