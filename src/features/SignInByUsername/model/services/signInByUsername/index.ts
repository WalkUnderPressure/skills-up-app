import { buildAppAsyncThunk } from '~/app/providers/StoreProvider/api';
import { SignInErrorCode } from '../../types/SignInSchema';
import { User } from '~/entities/User';
import { authApiRoutes } from '~/features/SignInByUsername/api/authApiRoutes';

export type SignInByUsernameData = {
  username: string;
  password: string;
};

export const [signInByUsername, useSignInByUsername] = buildAppAsyncThunk<
  User,
  SignInByUsernameData,
  SignInErrorCode
>('sign-in/signInByUsername', async (signInData, thunkAPI) => {
  const {
    rejectWithValue,
    extra: { api },
  } = thunkAPI;

  try {
    const response = await api.post<User>(authApiRoutes.signIn, signInData);
    const authorizedUser = response.data;

    if (!authorizedUser) {
      throw new Error();
    }

    return authorizedUser;
  } catch (error) {
    return rejectWithValue(SignInErrorCode.INCORRECT_DATA);
  }
});
