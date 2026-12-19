function normalizeErrors(errors: unknown): Record<string, string[]> {
  if (!errors || typeof errors !== 'object') return {};

  const result: Record<string, string[]> = {};

  for (const [field, rules] of Object.entries(errors as Record<string, unknown>)) {
    if (!Array.isArray(rules)) continue;

    result[field] = rules.map(rule => {
      if (typeof rule === 'string') return rule;
      if (rule && typeof rule === 'object' && 'rule' in rule) {
        return String((rule as { rule: unknown }).rule);
      }
      return 'invalid_value';
    });
  }

  return result;
}

export class ApiError extends Error {
  readonly status: number;
  readonly parameterErrors: Record<string, string[]>;

  constructor(status: number, body: Record<string, unknown>) {
    const message = typeof body.message === 'string' ? body.message : 'Request failed';
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.parameterErrors = normalizeErrors(body.errors);
  }
}
