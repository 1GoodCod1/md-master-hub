import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { MeResponse, Role } from '@/types/auth';

export type Tokens = {
  accessToken: string;
  refreshToken: string;
};

export type AuthState = {
  tokens: Tokens | null;
  me: MeResponse | null;
  role: Role | null;
  restoring: boolean;
};

const initialState: AuthState = {
  tokens: null,
  me: null,
  role: null,
  restoring: true,
};

const slice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setTokens(state, action: PayloadAction<Tokens>) {
      state.tokens = action.payload;
    },
    clearAuth(state) {
      state.tokens = null;
      state.me = null;
      state.role = null;
      state.restoring = false;
    },
    setMe(state, action: PayloadAction<MeResponse | null>) {
      const me = action.payload;
      state.me = me;
      state.role = (me?.role as Role) ?? null;
    },
    setRestoring(state, action: PayloadAction<boolean>) {
      state.restoring = action.payload;
    },
  },
});

export const { setTokens, clearAuth, setMe, setRestoring } = slice.actions;
export default slice.reducer;
