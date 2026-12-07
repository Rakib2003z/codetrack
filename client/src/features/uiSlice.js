import { createSlice } from '@reduxjs/toolkit';

const getInitialTheme = () => {
  try {
    const saved = localStorage.getItem('theme');
    return saved === 'light' || saved === 'dark' ? saved : 'dark';
  } catch (_e) {
    return 'dark';
  }
};

const initialState = {
  theme: getInitialTheme(), // Default to dark for rich modern look
  sidebarOpen: true,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleTheme: (state) => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem('theme', state.theme);
      } catch (_e) {
        // Ignore storage errors
      }
    },
    setTheme: (state, action) => {
      state.theme = action.payload === 'light' ? 'light' : 'dark';
      try {
        localStorage.setItem('theme', state.theme);
      } catch (_e) {
        // Ignore storage errors
      }
    },
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
  },
});

export const { toggleTheme, setTheme, toggleSidebar } = uiSlice.actions;
export default uiSlice.reducer;
