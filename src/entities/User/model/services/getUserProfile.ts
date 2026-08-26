import { buildAppAsyncThunk } from '~/app/providers/StoreProvider/api';
import { getUserProfileRequest } from '../../api/userApi';
import UserErrorCode from '../consts/UserErrorCode';
import { Profile } from '~/entities/Profile';

export type SubmitErrorData = {
  error?: UserErrorCode;
};

export const [getUserProfile, useGetUserProfile] = buildAppAsyncThunk<
  Profile,
  void,
  Nullable<SubmitErrorData>
>('user/getUserProfile', async (_, thunkAPI) => {
  const { getState, rejectWithValue, dispatch } = thunkAPI;

  const state = getState();
  const authData = state?.user.authData;

  if (!authData) {
    return rejectWithValue(null);
  }

  const currentUserId = authData.id;

  try {
    const userProfile = await dispatch(getUserProfileRequest({ userId: currentUserId })).unwrap();

    return userProfile;
  } catch (error) {
    const errorData: SubmitErrorData = { error: UserErrorCode.CANT_UPDATE_USER };

    return rejectWithValue(errorData);
  }
});
