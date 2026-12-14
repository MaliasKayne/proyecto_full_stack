import { describe, it, expect, vi, beforeEach } from 'vitest';
import apiClient from '@/api/apiClient';
import {
  login,
  getUserProfile,
  logout,
  register,
  forgotPassword,
  resetPassword,
} from '@/services/authService';

vi.mock('@/api/apiClient', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
  },
}));

describe('authService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('login envia credenciales y guarda tokens en localStorage', async () => {
    apiClient.post.mockResolvedValue({
      data: {
        access_token: 'acc-123',
        refresh_token: 'ref-456',
        token_type: 'bearer',
      },
    });

    const result = await login({ username: 'admin@hotel.com', password: 'secret' });

    expect(apiClient.post).toHaveBeenCalledWith(
      '/auth/login',
      expect.any(URLSearchParams),
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    );
    expect(result.access_token).toBe('acc-123');
    expect(localStorage.getItem('token')).toBe('acc-123');
    expect(localStorage.getItem('refresh_token')).toBe('ref-456');
    expect(localStorage.getItem('token_type')).toBe('bearer');
  });

  it('logout limpia los tokens de localStorage', () => {
    localStorage.setItem('token', 'acc-123');
    localStorage.setItem('refresh_token', 'ref-456');
    localStorage.setItem('token_type', 'bearer');

    logout();

    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('refresh_token')).toBeNull();
    expect(localStorage.getItem('token_type')).toBeNull();
  });

  it('getUserProfile consulta /users/me', async () => {
    apiClient.get.mockResolvedValue({ data: { id: 1, email: 'admin@hotel.com', role: 'Admin' } });

    const profile = await getUserProfile();

    expect(apiClient.get).toHaveBeenCalledWith('/users/me');
    expect(profile.role).toBe('Admin');
  });

  it('register, forgotPassword y resetPassword llaman los endpoints correctos', async () => {
    apiClient.post.mockResolvedValue({ data: { ok: true } });

    await register({ email: 'a@b.com', password: '123' });
    expect(apiClient.post).toHaveBeenCalledWith('/auth/register', {
      email: 'a@b.com',
      password: '123',
    });

    await forgotPassword('a@b.com');
    expect(apiClient.post).toHaveBeenCalledWith('/auth/forgot-password', { email: 'a@b.com' });

    await resetPassword('tok-1', 'NewPass123');
    expect(apiClient.post).toHaveBeenCalledWith('/auth/reset-password', {
      token: 'tok-1',
      new_password: 'NewPass123',
    });
  });
});
