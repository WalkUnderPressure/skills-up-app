export type {
  UserStateSchema,
  User,
  UserWithAuthData,
  UserRoles,
} from './model/types/UserStateSchema';
export {
  getUserRoles,
  getIsUserAdmin,
  useUserRoles,
  useIsUserAdmin,
} from './model/selectors/getUserRoles';
export { userActions, userReducer, useUserActions } from './model/slices/userSlice';

export { getUserAuthData, useUserAuthData } from './model/selectors/getUserAuthData';
export { getUserProfileSelector, useUserProfile } from './model/selectors/getUserProfile';
export { useUserIsInitialized, getUserIsInitialized } from './model/selectors/getUserIsInitialized';
export { updateUserData, useUpdateUserData } from './model/services/updateUserData';
export { getUserId, useUserId } from './model/selectors/getUserId';
export { getUserProfile, useGetUserProfile } from './model/services/getUserProfile';
export { useGetUserData } from './model/services/getUserData';

// Feature Flags
export type { FeatureFlags } from './model/types/FeatureFlagsSchema';
export { useToggleFeatures } from './model/hooks/useToggleFeatures';
export { useFeatureFlags } from './model/selectors/getUserFeatures';
export { default as ToggleFeatures } from './ui/ToggleFeatures';

// Settings
export type { UserSettings } from './model/types/UserSettingsSchema';
export { useUserSettings, getUserSettings } from './model/selectors/getUserSettings';
export { useUserJsonSettings, getUserJsonSettings } from './model/selectors/getUserJsonSettings';
