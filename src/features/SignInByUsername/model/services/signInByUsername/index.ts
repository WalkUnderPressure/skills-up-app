import { authApiRoutes } from '~/features/SignInByUsername/api/authApiRoutes';
import { buildAppAsyncThunk } from '~/app/providers/StoreProvider/api';
import { SignInErrorCode } from '../../types/SignInSchema';
import { User, UserWithAuthData } from '~/entities/User';

export type SignInByUsernameData = {
  username: string;
  password: string;
};

export type SignInResponseData = {
  user: User;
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
    const response = await api.post<SignInResponseData>(authApiRoutes.signIn, signInData);
    const { user } = response.data;

    if (!user) {
      throw new Error();
    }

    return {
      authData: user,
    };
  } catch (error) {
    return rejectWithValue(SignInErrorCode.INCORRECT_DATA);
  }
});
