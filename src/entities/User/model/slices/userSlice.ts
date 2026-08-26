import { PayloadAction } from '@reduxjs/toolkit';

import { signInByUsername } from '~/features/SignInByUsername/model/services/signInByUsername';
import { UserStateSchema, UserWithAuthData } from '../types/UserStateSchema';
import { LS_JWT_ACCESS_TOKEN } from '~/shared/constants/localStorage';
import { updateUserData } from '../services/updateUserData';
import { getUserProfile } from '../services/getUserProfile';
import { getUserData } from '../services/getUserData';
import { buildAppSlice } from '~/shared/lib/store';

const setUserData = (state: UserStateSchema, action: PayloadAction<UserWithAuthData>) => {
  userSlice.caseReducers.setAuthData(state, action);
};

const initialState: UserStateSchema = {
  authData: null,
  profile: null,
  token: null,
  isInitialized: false,
};

export const userSlice = buildAppSlice({
  name: 'user',
  initialState,
  reducers: {
    setAuthData(state, action: PayloadAction<UserWithAuthData>) {
      const userData = action.payload;

      state.authData = userData.authData;

      if (userData.token) {
        state.token = userData.token;
        localStorage.setItem(LS_JWT_ACCESS_TOKEN, JSON.stringify(userData.token));
      }
    },
    signOut(state) {
      state.authData = null;
      state.token = null;
      localStorage.removeItem(LS_JWT_ACCESS_TOKEN);
    },
  },
  extraReducers: (builder) => {
    builder.addCase(signInByUsername.fulfilled, setUserData);

    builder.addCase(updateUserData.fulfilled, (state, action) => {
      setUserData(state, {
        ...action,
        payload: { authData: action.payload, token: state.token },
      });
    });

    builder.addCase(getUserData.fulfilled, (state, action) => {
      state.isInitialized = true;
      setUserData(state, {
        ...action,
        payload: { authData: action.payload, token: state.token },
      });
    });

    builder.addCase(getUserData.rejected, (state, _action) => {
      state.isInitialized = true;
    });

    builder.addCase(getUserProfile.fulfilled, (state, action) => {
      state.profile = action.payload;
    });
  },
});

export const { actions: userActions, reducer: userReducer, useActions: useUserActions } = userSlice;
