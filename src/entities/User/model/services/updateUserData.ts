import { updateUserDataRequest as updateUserDataRequest } from '../../api/userApi';
import { buildAppAsyncThunk } from '~/app/providers/StoreProvider/api';
import UserErrorCode from '../consts/UserErrorCode';
import { User } from '../types/UserStateSchema';

export type SubmitErrorData = {
  error?: UserErrorCode;
};

export const [updateUserData, useUpdateUserData] = buildAppAsyncThunk<
  User,
  DeepPartial<Pick<User, 'settings' | 'features' | 'jsonSettings'>>,
  SubmitErrorData
>('user/updateUserData', async (newUserData, thunkAPI) => {
  const { getState, rejectWithValue, dispatch } = thunkAPI;

  const state = getState();
  const authData = state?.user.authData;
  const userId = authData?.id || '';

  try {
    let userData: Nullable<User> = null;

    if (userId && Object.keys(newUserData).length) {
      const updatedUserData = await dispatch(
        updateUserDataRequest({
          userId,
          userData: newUserData as User,
        }),
      ).unwrap();

      userData = {
        ...authData,
        ...updatedUserData,
      } satisfies User;
    }

    if (!userData) {
      throw new Error();
    }

    return userData;
  } catch (error) {
    const errorData: SubmitErrorData = { error: UserErrorCode.CANT_UPDATE_USER };

    return rejectWithValue(errorData);
  }
});
