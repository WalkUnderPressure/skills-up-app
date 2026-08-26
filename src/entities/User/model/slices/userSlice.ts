import { PayloadAction } from '@reduxjs/toolkit';

import { LS_JWT_ACCESS_TOKEN } from '~/shared/constants/localStorage';
import { UserStateSchema, UserWithAuthData } from '../types/UserStateSchema';
import { buildAppSlice } from '~/shared/lib/store';
import { updateUserData } from '../services/updateUserData';
import { signInByUsername } from '~/features/SignInByUsername/model/services/signInByUsername';
import { getUserData } from '~/entities/User/model/services/getUserData';

const setUserData = (state: UserStateSchema, action: PayloadAction<UserWithAuthData>) => {
  userSlice.caseReducers.setAuthData(state, action);
};

const initialState: UserStateSchema = {
  currentUser: null,
  token: null,
  isInitialized: false,
};

export const userSlice = buildAppSlice({
  name: 'user',
  initialState,
  reducers: {
    setAuthData(state, action: PayloadAction<UserWithAuthData>) {
      const userData = action.payload;

      state.currentUser = userData.currentUser;

      if (userData.token) {
        state.token = userData.token;
        localStorage.setItem(LS_JWT_ACCESS_TOKEN, JSON.stringify(userData.token));
      }
    },
    signOut(state) {
      state.currentUser = null;
      state.token = null;
      localStorage.removeItem(LS_JWT_ACCESS_TOKEN);
    },
  },
  extraReducers: (builder) => {
    builder.addCase(signInByUsername.fulfilled, setUserData);

    builder.addCase(updateUserData.fulfilled, (state, action) => {
      setUserData(state, {
        ...action,
        payload: { currentUser: action.payload, token: state.token },
      });
    });

    builder.addCase(getUserData.fulfilled, (state, action) => {
      state.isInitialized = true;
      setUserData(state, {
        ...action,
        payload: { currentUser: action.payload, token: state.token },
      });
    });
  },
});

export const { actions: userActions, reducer: userReducer, useActions: useUserActions } = userSlice;
