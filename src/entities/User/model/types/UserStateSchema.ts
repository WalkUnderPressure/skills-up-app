import { FeatureFlags } from './FeatureFlagsSchema';
import { UserSettings } from './UserSettingsSchema';
import IInitialized from '~/shared/types/IInitialized';

// TODO: Need add system like here: https://github.com/WebDevSimplified/permission-system/tree/main
type UserRoles = 'GUEST' | 'USER' | 'ADMIN';

type User = {
  id: string;
  username: string;
  roles?: Array<UserRoles>;
  avatar?: string;
  features?: FeatureFlags;
  settings?: UserSettings;
};

export type UserWithAuthData = {
  currentUser: Nullable<User>;
  token: Nullable<string>;
};

type UserStateSchema = UserWithAuthData & IInitialized;

export type { UserStateSchema, User, UserRoles };
