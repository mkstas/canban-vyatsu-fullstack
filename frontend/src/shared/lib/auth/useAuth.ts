import { useAuthStore } from './auth-store';
import type { AuthContextValue } from './auth-context';

export function useAuth(): AuthContextValue {
  const user = useAuthStore(state => state.user);
  const isLoading = useAuthStore(state => state.isLoading);
  const login = useAuthStore(state => state.login);
  const register = useAuthStore(state => state.register);
  const logout = useAuthStore(state => state.logout);

  return { user, isLoading, login, register, logout };
}
