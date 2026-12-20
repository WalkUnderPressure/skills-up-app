import { authApiRoutes } from '~/features/SignInByUsername/api/authApiRoutes';
import { buildAppAsyncThunk } from '~/app/providers/StoreProvider/api';
import { SignInErrorCode } from '../../types/SignInSchema';

export type SignOutResponseData = void;

export const [signOutByUsername, useSignOutByUsername] = buildAppAsyncThunk<
  SignOutResponseData,
  void,
  SignInErrorCode
>('sign-out/signOutByUsername', async (_, thunkAPI) => {
  const {
    rejectWithValue,
    extra: { api },
  } = thunkAPI;

  try {
    await api.post<SignOutResponseData>(authApiRoutes.signOut, {});
  } catch (error) {
    return rejectWithValue(SignInErrorCode.INCORRECT_DATA);
  }
});
