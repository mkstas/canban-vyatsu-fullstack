import type { ApiError } from './ApiError';

const parameterMessages: Record<string, string> = {
  required: 'Обязательное поле',
  not_nullable: 'Значение не может быть пустым',
  invalid_value: 'Некорректное значение',
  string: 'Некорректное значение',
  integer: 'Некорректное целое число',
  numeric: 'Некорректное число',
  boolean: 'Некорректное значение',
  email: 'Некорректный email',
  min: 'Слишком короткое значение',
  max: 'Слишком длинное значение',
  unique: 'Пользователь с таким email уже зарегистрирован',
  regex: 'Некорректный формат',
  in: 'Некорректное значение',
  array: 'Некорректное значение',
};

export function formatParameterErrors(parameterErrors: Record<string, string[]>): Record<string, string> {
  const formatted: Record<string, string> = {};

  for (const [field, codes] of Object.entries(parameterErrors)) {
    formatted[field] = codes.map(code => parameterMessages[code] ?? 'Неверное значение').join('. ');
  }

  return formatted;
}

const requestMessages: Record<string, string> = {
  'Invalid credentials.': 'Неверный email или пароль',
  'Unauthenticated.': 'Требуется авторизация',
  'Validation failed.': 'Проверьте правильность полей',
};

export function formatRequestError(error: ApiError): string {
  return requestMessages[error.message] ?? 'Не удалось выполнить запрос. Попробуйте ещё раз';
}
