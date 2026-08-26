import { authApiRoutes } from '~/features/SignInByUsername/api/authApiRoutes';
import { buildAppAsyncThunk } from '~/app/providers/StoreProvider/api';
import { SignInErrorCode } from '../../types/SignInSchema';
import { UserWithAuthData } from '~/entities/User';

export type SignInByUsernameData = {
  username: string;
  password: string;
};

export const [signInByUsername, useSignInByUsername] = buildAppAsyncThunk<
  UserWithAuthData,
  SignInByUsernameData,
  SignInErrorCode
>('sign-in/signInByUsername', async (signInData, thunkAPI) => {
  const {
    rejectWithValue,
    extra: { api },
  } = thunkAPI;

  try {
    const response = await api.post<UserWithAuthData>(authApiRoutes.signIn, signInData);
    const authorizedUserWithToken = response.data;

    if (!authorizedUserWithToken.token) {
      throw new Error();
    }

    return authorizedUserWithToken;
  } catch (error) {
    return rejectWithValue(SignInErrorCode.INCORRECT_DATA);
  }
});
