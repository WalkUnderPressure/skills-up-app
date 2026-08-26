import { buildAppSelector } from '~/shared/lib/store';

export const [useUserProfile, getUserProfileSelector] = buildAppSelector(
  (state) => state.user?.profile || null,
);
