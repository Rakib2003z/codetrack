import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import authReducer from '../features/authSlice';
import uiReducer, { setTheme } from '../features/uiSlice';
import ThemeToggle from '../components/layout/ThemeToggle';
import LandingPage from '../pages/LandingPage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import LinkHandlePage from '../pages/LinkHandlePage';
import DashboardPage from '../pages/DashboardPage';
import TopicsPage from '../pages/TopicsPage';
import RoadmapPage from '../pages/RoadmapPage';
import ProgressHistoryPage from '../pages/ProgressHistoryPage';
import SettingsPage from '../pages/SettingsPage';
import NotFoundPage from '../pages/NotFoundPage';
import api from '../api/axiosInstance';

const createTestStore = (themeOverride) =>
  configureStore({
    reducer: {
      auth: authReducer,
      ui: uiReducer,
    },
    preloadedState: {
      auth: {
        user: {
          _id: '1',
          name: 'Test Coder',
          email: 'coder@example.com',
          currentRating: 1450,
          maxRating: 1500,
          rank: 'Specialist',
          emailDigestEnabled: true,
          handles: [{ platform: 'codeforces', handle: 'tourist', verified: true }],
        },
        isAuthenticated: true,
        isLoading: false,
      },
      ...(themeOverride
        ? { ui: { theme: themeOverride, sidebarOpen: true } }
        : {}),
    },
  });

const renderWithProviders = (ui, { store = createTestStore() } = {}) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return {
    store,
    ...render(
      <Provider store={store}>
        <QueryClientProvider client={queryClient}>
          <MemoryRouter>{ui}</MemoryRouter>
        </QueryClientProvider>
      </Provider>
    ),
  };
};

describe('Dark/Light Theme Switching & Persistence', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    document.documentElement.style.colorScheme = '';
    api.defaults.adapter = async (config) => ({
      data: {
        stats: { currentRating: 1450, maxRating: 1500, rank: 'Specialist', totalSolved: 10, totalSubmissions: 20, acceptanceRate: 50, currentStreak: 2, longestStreak: 5 },
        ratingHistory: [],
        days: [],
        submissions: [],
        dailyProblem: { problemId: '4A', name: 'Watermelon', topic: 'math', rating: 800, status: 'pending', link: 'https://codeforces.com/problemset/problem/4/A' },
        topics: [{ topic: 'dp', masteryScore: 40, solvedCount: 4, attemptedCount: 8, avgRatingSolved: 1200, classification: 'Weak' }],
        roadmap: { generatedAt: new Date().toISOString(), focusTopics: [] },
        milestones: [],
        projection: { targetRating: 1550, estimatedWeeks: 4 },
        solvedOverTime: [],
        ratingOverTime: [],
        status: 'success',
        lastSyncedAt: new Date().toISOString(),
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    });
  });

  it('switches Light -> Dark -> Light, updates DOM class, icon label, and persists in localStorage', async () => {
    const store = createTestStore('light');
    renderWithProviders(<ThemeToggle />, { store });

    const btn = screen.getByRole('button', { name: /switch to dark mode/i });
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem('theme')).toBe('light');

    // Light -> Dark
    fireEvent.click(btn);
    await waitFor(() => {
      expect(store.getState().ui.theme).toBe('dark');
      expect(document.documentElement.classList.contains('dark')).toBe(true);
      expect(localStorage.getItem('theme')).toBe('dark');
      expect(btn).toHaveAttribute('title', 'Switch to Light Mode');
    });

    // Dark -> Light
    fireEvent.click(btn);
    await waitFor(() => {
      expect(store.getState().ui.theme).toBe('light');
      expect(document.documentElement.classList.contains('dark')).toBe(false);
      expect(localStorage.getItem('theme')).toBe('light');
      expect(btn).toHaveAttribute('title', 'Switch to Dark Mode');
    });
  });

  it('persists selected theme across simulated page reload', async () => {
    localStorage.setItem('theme', 'light');
    vi.resetModules();
    const { default: freshUiReducer } = await import('../features/uiSlice');
    const reloadedStore = configureStore({
      reducer: { auth: authReducer, ui: freshUiReducer },
    });

    expect(reloadedStore.getState().ui.theme).toBe('light');

    reloadedStore.dispatch(setTheme('dark'));
    expect(localStorage.getItem('theme')).toBe('dark');

    vi.resetModules();
    const { default: freshUiReducer2 } = await import('../features/uiSlice');
    const reloadedStore2 = configureStore({
      reducer: { auth: authReducer, ui: freshUiReducer2 },
    });
    expect(reloadedStore2.getState().ui.theme).toBe('dark');
  });

  it('renders all major pages cleanly in both light and dark modes with theme-responsive containers', () => {
    const pages = [
      <LandingPage key="landing" />,
      <LoginPage key="login" />,
      <RegisterPage key="register" />,
      <LinkHandlePage key="link" />,
      <DashboardPage key="dashboard" />,
      <TopicsPage key="topics" />,
      <RoadmapPage key="roadmap" />,
      <ProgressHistoryPage key="progress" />,
      <SettingsPage key="settings" />,
      <NotFoundPage key="notfound" />,
    ];

    for (const theme of ['light', 'dark']) {
      for (const page of pages) {
        const store = createTestStore(theme);
        const { container, unmount } = renderWithProviders(page, { store });
        const rootDiv = container.firstChild;
        expect(rootDiv).toBeTruthy();
        expect(rootDiv.className).toContain('bg-slate-50');
        expect(rootDiv.className).toMatch(/dark:bg-/);
        unmount();
      }
    }
  });
});
