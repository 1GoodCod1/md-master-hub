import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type ColorMode = 'light' | 'dark';

const STORAGE_KEY = 'mm_color_mode';

function readInitialMode(): ColorMode {
  const v = localStorage.getItem(STORAGE_KEY);
  if (v === 'light' || v === 'dark') return v;

  const prefersDark = typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)')?.matches;
  return prefersDark ? 'dark' : 'light';
}

export interface UiState {
  colorMode: ColorMode;
}

const initialState: UiState = {
  colorMode: readInitialMode(),
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setColorMode(state, action: PayloadAction<ColorMode>) {
      state.colorMode = action.payload;
      localStorage.setItem(STORAGE_KEY, action.payload);
    },
    toggleColorMode(state) {
      state.colorMode = state.colorMode === 'dark' ? 'light' : 'dark';
      localStorage.setItem(STORAGE_KEY, state.colorMode);
    },
  },
});

export const { setColorMode, toggleColorMode } = uiSlice.actions;
export default uiSlice.reducer;