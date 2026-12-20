import { PayloadAction } from '@reduxjs/toolkit';

import { signInByUsername } from '~/features/SignInByUsername/model/services/signInByUsername';
import { signOutByUsername } from '~/features/SignInByUsername/model/services/signOutByUsername';
import { UserStateSchema, UserWithAuthData } from '../types/UserStateSchema';
import { updateUserData } from '../services/updateUserData';
import { getUserProfile } from '../services/getUserProfile';
import { getUserData } from '../services/getUserData';
import { buildAppSlice } from '~/shared/lib/store';
import { LS_USER_DATA } from '~/shared/constants/localStorage';

const setUserData = (state: UserStateSchema, action: PayloadAction<UserWithAuthData>) => {
  userSlice.caseReducers.setAuthData(state, action);
};

const initialState: UserStateSchema = {
  authData: null,
  profile: null,
  isInitialized: false,
};

export const userSlice = buildAppSlice({
  name: 'user',
  initialState,
  reducers: {
    setAuthData(state, action: PayloadAction<UserWithAuthData>) {
      const userData = action.payload;

      state.authData = userData.authData;

      if (userData.authData?.id) {
        localStorage.setItem(LS_USER_DATA, JSON.stringify(userData.authData));
      }
    },
    signOut(state) {
      state.authData = null;
      localStorage.removeItem(LS_USER_DATA);
    },
  },
  extraReducers: (builder) => {
    builder.addCase(signInByUsername.fulfilled, setUserData);

    builder.addCase(signOutByUsername.fulfilled, (state) => {
      state.authData = null;
    });

    builder.addCase(updateUserData.fulfilled, (state, action) => {
      setUserData(state, {
        ...action,
        payload: { authData: action.payload },
      });
    });

    builder.addCase(getUserData.fulfilled, (state, action) => {
      state.isInitialized = true;
      setUserData(state, {
        ...action,
        payload: { authData: action.payload },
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
