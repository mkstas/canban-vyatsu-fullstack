export type ApiUser = {
  id: number;
  email: string;
  name: string;
};

export type AuthResponse = {
  user: ApiUser;
};

export type ApiErrorBody = {
  message?: string;
  errors?: Record<string, { rule: string; [key: string]: unknown }[] | string[]>;
};
