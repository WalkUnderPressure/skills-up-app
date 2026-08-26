import rtkApi from '~/shared/api/rtkApi';

import { User } from '../model/types/UserStateSchema';
import { usersApiRoutes } from './usersApiRoutes';
import { profilesApiRoutes } from '~/entities/Profile/api/profilesApiRoutes';
import { Profile } from '~/entities/Profile';

type GetUserProfileParams = {
  userId: string;
};

type UpdateUserDataParams = {
  userId: string;
  userData: Partial<User>;
};

const userApi = rtkApi.injectEndpoints({
  endpoints: (build) => ({
    getUserData: build.query<User, void>({
      query: () => ({
        url: usersApiRoutes.me,
        method: 'GET',
      }),
    }),
    getUserProfile: build.query<Profile, GetUserProfileParams>({
      query: ({ userId }) => ({
        url: profilesApiRoutes.byUserId(userId),
        method: 'GET',
      }),
    }),
    updateUserData: build.mutation<User, UpdateUserDataParams>({
      query: ({ userId, userData }) => ({
        url: usersApiRoutes.byId(userId),
        method: 'PATCH',
        body: userData,
      }),
    }),
  }),
  overrideExisting: false,
});

export const updateUserDataRequest = userApi.endpoints.updateUserData.initiate;
export const getUserDataRequest = userApi.endpoints.getUserData.initiate;
export const getUserProfileRequest = userApi.endpoints.getUserProfile.initiate;

export const { useUpdateUserDataMutation: useUpdateUserData, useGetUserDataQuery: useGetUserData } =
  userApi;
