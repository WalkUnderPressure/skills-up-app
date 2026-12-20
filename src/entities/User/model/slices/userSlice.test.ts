import { signInByUsername } from '~/features/SignInByUsername/model/services/signInByUsername';
import { UserStateSchema, User, UserWithAuthData } from '../types/UserStateSchema';
import { getUserData } from '~/entities/User/model/services/getUserData';
import { updateUserData } from '../services/updateUserData';
import { userActions, userReducer } from './userSlice';

describe('userSlice', () => {
  const userData: User = { id: '1', username: 'admin' };

  describe('setAuthData reducer', () => {
    test('sets user', () => {
      const initState: UserStateSchema = {
        authData: null,
        profile: null,
        isInitialized: false,
      };

      const actualResult = userReducer(initState, userActions.setAuthData({ authData: userData }));

      expect(actualResult.authData).toEqual(userData);
    });
  });

  describe('signOut reducer', () => {
    test('clears user', () => {
      const initState: UserStateSchema = {
        authData: userData,
        profile: null,
        isInitialized: true,
      };

      const actualResult = userReducer(initState, userActions.signOut());

      expect(actualResult.authData).toBeNull();
    });
  });

  describe('extraReducers', () => {
    test('signInByUsername.fulfilled sets user from payload', () => {
      const initState: UserStateSchema = {
        authData: null,
        profile: null,
        isInitialized: false,
      };
      const payload: UserWithAuthData = {
        authData: userData,
      };

      const actualResult = userReducer(
        initState,
        signInByUsername.fulfilled(payload, '', { username: 'admin', password: '123' }),
      );

      expect(actualResult.authData).toEqual(userData);
    });

    test('updateUserData.fulfilled updates user', () => {
      const initState: UserStateSchema = {
        authData: userData,
        profile: null,
        isInitialized: true,
      };
      const updatedUser: User = { id: '1', username: 'admin-updated' };

      const actualResult = userReducer(
        initState,
        updateUserData.fulfilled(updatedUser, '', updatedUser),
      );

      expect(actualResult.authData).toEqual(updatedUser);
    });

    test('getUserData.fulfilled sets user', () => {
      const initState: UserStateSchema = {
        authData: null,
        profile: null,
        isInitialized: false,
      };

      const actualResult = userReducer(initState, getUserData.fulfilled(userData, '', undefined));

      expect(actualResult.authData).toEqual(userData);
    });

    test('getUserData.fulfilled sets isInitialized to true', () => {
      const initState: UserStateSchema = {
        authData: null,
        profile: null,
        isInitialized: false,
      };
      const actualResult = userReducer(initState, getUserData.fulfilled(userData, '', undefined));
      expect(actualResult.isInitialized).toBe(true);
    });
  });
});
