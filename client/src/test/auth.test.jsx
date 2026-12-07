import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import axios from 'axios';
import api, { setAccessToken, getAccessToken } from '../api/axiosInstance';
import { loginUser, logoutUser, registerUser } from '../api/authApi';
import App from '../app/App';
import { store } from '../app/store';
import { logout } from '../features/authSlice';

describe('Frontend Authentication & Refresh Interceptor', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    setAccessToken(null);
    store.dispatch(logout());
  });

  it('skips GET /users/me and /auth/refresh on startup when no access token exists', async () => {
    const getSpy = vi.spyOn(api, 'get');
    const postSpy = vi.spyOn(axios, 'post');

    render(<App />);

    await waitFor(() => {
      expect(store.getState().auth.isLoading).toBe(false);
    });

    expect(getSpy).not.toHaveBeenCalled();
    expect(postSpy).not.toHaveBeenCalled();
    expect(store.getState().auth.isAuthenticated).toBe(false);
  });

  it('hydrates user when access token exists in storage', async () => {
    setAccessToken('valid-initial-token');
    const adapterSpy = vi.fn(async (config) => ({
      data: { user: { _id: '1', name: 'Alice', handles: [] } },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    }));
    api.defaults.adapter = adapterSpy;

    render(<App />);

    await waitFor(() => {
      expect(store.getState().auth.isAuthenticated).toBe(true);
    });
    expect(store.getState().auth.user.name).toBe('Alice');
    expect(adapterSpy).toHaveBeenCalledTimes(1);
    expect(adapterSpy.mock.calls[0][0].headers.Authorization).toBe('Bearer valid-initial-token');
  });

  it('preserves original error message on invalid /auth/login without calling /auth/refresh', async () => {
    const refreshSpy = vi.spyOn(axios, 'post');
    api.defaults.adapter = async (config) => {
      const error = new Error('Request failed');
      error.config = config;
      error.response = {
        status: 401,
        data: { error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' } },
      };
      throw error;
    };

    await expect(loginUser({ email: 'a@b.com', password: 'bad' })).rejects.toMatchObject({
      response: {
        status: 401,
        data: { error: { message: 'Invalid email or password' } },
      },
    });
    expect(refreshSpy).not.toHaveBeenCalled();
  });

  it('shares a single /auth/refresh call across simultaneous TOKEN_EXPIRED requests and retries all', async () => {
    setAccessToken('expired-token');

    const refreshSpy = vi.spyOn(axios, 'post').mockResolvedValue({
      data: { accessToken: 'fresh-token' },
    });

    api.defaults.adapter = async (config) => {
      if (config.headers.Authorization === 'Bearer expired-token') {
        const error = new Error('Expired');
        error.config = config;
        error.response = {
          status: 401,
          data: { error: { code: 'TOKEN_EXPIRED', message: 'Access token expired' } },
        };
        throw error;
      }
      return {
        data: { ok: true, url: config.url },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };

    const results = await Promise.all([
      api.get('/dashboard/overview'),
      api.get('/dashboard/heatmap'),
      api.get('/dashboard/recent-submissions'),
      api.get('/daily-problem/today'),
    ]);

    expect(refreshSpy).toHaveBeenCalledTimes(1);
    expect(getAccessToken()).toBe('fresh-token');
    expect(results.map((r) => r.data.ok)).toEqual([true, true, true, true]);
  });

  it('does not refresh on UNAUTHORIZED and clears auth state', async () => {
    setAccessToken('tampered-token');
    const refreshSpy = vi.spyOn(axios, 'post');
    const unauthorizedListener = vi.fn();
    window.addEventListener('auth-unauthorized', unauthorizedListener);

    api.defaults.adapter = async (config) => {
      const error = new Error('Unauthorized');
      error.config = config;
      error.response = {
        status: 401,
        data: { error: { code: 'UNAUTHORIZED', message: 'Not authorized, token invalid' } },
      };
      throw error;
    };

    await expect(api.get('/dashboard/overview')).rejects.toMatchObject({
      response: { status: 401, data: { error: { code: 'UNAUTHORIZED' } } },
    });

    expect(refreshSpy).not.toHaveBeenCalled();
    expect(getAccessToken()).toBeNull();
    expect(unauthorizedListener).toHaveBeenCalledTimes(1);
    window.removeEventListener('auth-unauthorized', unauthorizedListener);
  });

  it('clears auth and dispatches auth-unauthorized when refresh fails without infinite loop', async () => {
    setAccessToken('expired-token');
    const unauthorizedListener = vi.fn();
    window.addEventListener('auth-unauthorized', unauthorizedListener);

    const refreshSpy = vi.spyOn(axios, 'post').mockRejectedValue({
      response: { status: 401, data: { error: { code: 'UNAUTHORIZED', message: 'Invalid refresh token' } } },
    });

    const adapterSpy = vi.fn(async (config) => {
      const error = new Error('Expired');
      error.config = config;
      error.response = {
        status: 401,
        data: { error: { code: 'TOKEN_EXPIRED', message: 'Access token expired' } },
      };
      throw error;
    });
    api.defaults.adapter = adapterSpy;

    await expect(api.get('/dashboard/overview')).rejects.toMatchObject({
      response: { status: 401 },
    });

    expect(adapterSpy).toHaveBeenCalledTimes(1);
    expect(refreshSpy).toHaveBeenCalledTimes(1);
    expect(getAccessToken()).toBeNull();
    expect(unauthorizedListener).toHaveBeenCalledTimes(1);
    window.removeEventListener('auth-unauthorized', unauthorizedListener);
  });

  it('stores token on register/login and clears token on logout', async () => {
    api.defaults.adapter = async (config) => ({
      data: { user: { _id: '1', name: 'Bob' }, accessToken: 'new-jwt-token' },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    });

    await registerUser({ name: 'Bob', email: 'b@b.com', password: 'password123' });
    expect(getAccessToken()).toBe('new-jwt-token');

    await logoutUser();
    expect(getAccessToken()).toBeNull();
  });
});
