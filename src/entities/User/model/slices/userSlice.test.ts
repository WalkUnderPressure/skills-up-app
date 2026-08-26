import { signInByUsername } from '~/features/SignInByUsername/model/services/signInByUsername';
import { UserStateSchema, User, UserWithAuthData } from '../types/UserStateSchema';
import { getUserData } from '~/entities/User/model/services/getUserData';
import LocalStorageMock from '~/shared/config/tests/LocalStorageMock';
import { LS_JWT_ACCESS_TOKEN } from '~/shared/constants/localStorage';
import { updateUserData } from '../services/updateUserData';
import { userActions, userReducer } from './userSlice';

const localStorageMock = LocalStorageMock.addToWindow();

describe('userSlice', () => {
  beforeEach(() => {
    localStorageMock.clear();
  });

  const userData: User = { id: '1', username: 'admin' };

  describe('setAuthData reducer', () => {
    test('sets user and does not touch token when token is absent', () => {
      const initState: UserStateSchema = {
        authData: null,
        profile: null,
        token: null,
        isInitialized: false,
      };

      const actualResult = userReducer(
        initState,
        userActions.setAuthData({ authData: userData, token: null }),
      );

      expect(actualResult.authData).toEqual(userData);
      expect(actualResult.token).toBeNull();
      expect(localStorageMock.getItem(LS_JWT_ACCESS_TOKEN)).toBe('');
    });

    test('sets user and token and writes token to localStorage when token is present', () => {
      const initState: UserStateSchema = {
        authData: null,
        profile: null,
        token: null,
        isInitialized: false,
      };
      const token: string = 'test-token';

      const actualResult = userReducer(
        initState,
        userActions.setAuthData({ authData: userData, token }),
      );

      expect(actualResult.authData).toEqual(userData);
      expect(actualResult.token).toBe(token);
      expect(localStorageMock.getItem(LS_JWT_ACCESS_TOKEN)).toEqual(JSON.stringify(token));
    });

    test('setAuthData with falsy token preserves existing token', () => {
      const initState: UserStateSchema = {
        authData: null,
        profile: null,
        token: 'old-token',
        isInitialized: false,
      };
      const actualResult = userReducer(
        initState,
        userActions.setAuthData({ authData: userData, token: null }),
      );
      expect(actualResult.token).toBe('old-token');
      expect(localStorageMock.getItem(LS_JWT_ACCESS_TOKEN)).toBe('');
    });
  });

  describe('signOut reducer', () => {
    test('clears user and token and removes token from localStorage', () => {
      const token = 'test-token';
      localStorageMock.add({ [LS_JWT_ACCESS_TOKEN]: JSON.stringify(token) });

      const initState: UserStateSchema = {
        authData: userData,
        profile: null,
        token,
        isInitialized: true,
      };

      const actualResult = userReducer(initState, userActions.signOut());

      expect(actualResult.authData).toBeNull();
      expect(actualResult.token).toBeNull();
      expect(localStorageMock.getItem(LS_JWT_ACCESS_TOKEN)).toBe('');
    });
  });

  describe('extraReducers', () => {
    test('signInByUsername.fulfilled sets user and token from payload', () => {
      const initState: UserStateSchema = {
        authData: null,
        profile: null,
        token: null,
        isInitialized: false,
      };
      const payload: UserWithAuthData = {
        authData: userData,
        token: 'signin-token',
      };

      const actualResult = userReducer(
        initState,
        signInByUsername.fulfilled(payload, '', { username: 'admin', password: '123' }),
      );

      expect(actualResult.authData).toEqual(userData);
      expect(actualResult.token).toBe('signin-token');
      expect(localStorageMock.getItem(LS_JWT_ACCESS_TOKEN)).toEqual(JSON.stringify('signin-token'));
    });

    test('updateUserData.fulfilled updates user and preserves existing token', () => {
      const existingToken = 'existing-token';
      const initState: UserStateSchema = {
        authData: userData,
        profile: null,
        token: existingToken,
        isInitialized: true,
      };
      const updatedUser: User = { id: '1', username: 'admin-updated' };

      const actualResult = userReducer(
        initState,
        updateUserData.fulfilled(updatedUser, '', updatedUser),
      );

      expect(actualResult.authData).toEqual(updatedUser);
      expect(actualResult.token).toBe(existingToken);
    });

    test('getUserData.fulfilled sets user and preserves existing token', () => {
      const existingToken = 'existing-token';
      const initState: UserStateSchema = {
        authData: null,
        profile: null,
        token: existingToken,
        isInitialized: false,
      };

      const actualResult = userReducer(initState, getUserData.fulfilled(userData, '', undefined));

      expect(actualResult.authData).toEqual(userData);
      expect(actualResult.token).toBe(existingToken);
    });

    test('getUserData.fulfilled sets isInitialized to true', () => {
      const initState: UserStateSchema = {
        authData: null,
        profile: null,
        token: 'existing-token',
        isInitialized: false,
      };
      const actualResult = userReducer(initState, getUserData.fulfilled(userData, '', undefined));
      expect(actualResult.isInitialized).toBe(true);
    });
  });
});
