import { ApiError } from './ApiError';

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
};

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const response = await fetch(path, {
    method: options.method ?? 'GET',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    credentials: 'include',
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    // non-JSON response
  }

  if (!response.ok) {
    const body = data && typeof data === 'object' ? (data as Record<string, unknown>) : {};
    if (!('message' in body)) {
      body.message = 'Сервер вернул неожиданный ответ';
    }
    throw new ApiError(response.status, body);
  }

  return data as T;
}
