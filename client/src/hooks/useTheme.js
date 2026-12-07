import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { toggleTheme as toggleThemeAction, setTheme as setThemeAction } from '../features/uiSlice';

export const useTheme = () => {
  const dispatch = useDispatch();
  const theme = useSelector((state) => state.ui.theme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.style.colorScheme = theme;
    try {
      localStorage.setItem('theme', theme);
    } catch (_e) {
      // Ignore storage errors
    }
  }, [theme]);

  const toggleTheme = () => dispatch(toggleThemeAction());
  const setTheme = (t) => dispatch(setThemeAction(t));

  return { theme, toggleTheme, setTheme };
};
