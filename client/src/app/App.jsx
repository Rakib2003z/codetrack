import { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Provider, useDispatch } from 'react-redux';
import { store } from './store';
import { router } from './router';
import { setAuthLoading, setUser, logout } from '../features/authSlice';
import { getCurrentUser } from '../api/authApi';
import { getAccessToken, setAccessToken } from '../api/axiosInstance';
import { useTheme } from '../hooks/useTheme';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const AppContent = () => {
  const dispatch = useDispatch();
  useTheme(); // Initialize dark/light mode class on html root

  useEffect(() => {
    const initAuth = async () => {
      if (!getAccessToken()) {
        dispatch(setAuthLoading(false));
        return;
      }

      try {
        const response = await getCurrentUser();
        if (response?.user) {
          dispatch(setUser(response.user));
        } else {
          dispatch(setAuthLoading(false));
        }
      } catch (_error) {
        dispatch(setAuthLoading(false));
      }
    };

    initAuth();

    const handleUnauthorized = () => {
      setAccessToken(null);
      dispatch(logout());
    };

    window.addEventListener('auth-unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth-unauthorized', handleUnauthorized);
  }, [dispatch]);

  return <RouterProvider router={router} />;
};

export const App = () => {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <AppContent />
      </QueryClientProvider>
    </Provider>
  );
};

export default App;
