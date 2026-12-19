import type { User } from '../../types';
import { request } from './api';
import type { AuthResponse } from './types';

function pickUser(data: AuthResponse): User {
  return {
    user_id: data.user.id,
    email: data.user.email,
    name: data.user.name,
  };
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    return pickUser(await request<AuthResponse>('/api/users/me'));
  } catch {
    return null;
  }
}

export async function login(email: string, password: string): Promise<User> {
  return pickUser(await request<AuthResponse>('/api/auth/login', { method: 'POST', body: { email, password } }));
}

export async function register(name: string, email: string, password: string): Promise<User> {
  return pickUser(
    await request<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: { name, email, password },
    }),
  );
}

export async function logout(): Promise<void> {
  await request('/api/auth/logout', { method: 'POST' });
}
