import rtkApi from '~/shared/api/rtkApi';

import { User } from '../model/types/UserStateSchema';
import { usersApiRoutes } from './usersApiRoutes';

type SetUserSettingsParams = {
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
    updateUserData: build.mutation<User, SetUserSettingsParams>({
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

export const { useUpdateUserDataMutation: useUpdateUserData, useGetUserDataQuery: useGetUserData } =
  userApi;
