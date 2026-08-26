import { buildAppAsyncThunk } from '~/app/providers/StoreProvider/api';
import { getUserDataRequest } from '../../api/userApi';
import UserErrorCode from '../consts/UserErrorCode';
import { User } from '../types/UserStateSchema';

export type SubmitErrorData = {
  error?: UserErrorCode;
};

export const [getUserData, useGetUserData] = buildAppAsyncThunk<User, void, SubmitErrorData>(
  'user/getUserData',
  async (_, thunkAPI) => {
    const { getState, rejectWithValue, dispatch } = thunkAPI;

    const state = getState();
    const authData = state?.user.currentUser ?? {};

    try {
      const updatedUserData = await dispatch(getUserDataRequest()).unwrap();

      const userData: User = {
        ...authData,
        ...updatedUserData,
      } satisfies User;

      if (!userData) {
        throw new Error();
      }

      return userData;
    } catch (error) {
      const errorData: SubmitErrorData = { error: UserErrorCode.CANT_UPDATE_USER };

      return rejectWithValue(errorData);
    }
  },
);
