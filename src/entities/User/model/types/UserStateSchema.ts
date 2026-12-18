import IInitialized from '~/shared/types/IInitialized';
import { FeatureFlags } from './FeatureFlagsSchema';
import { UserSettings } from './UserSettingsSchema';
import { UserJsonSettings } from './UserJsonSettings';
import { Profile } from '~/entities/Profile';

// TODO: Need add system like here: https://github.com/WebDevSimplified/permission-system/tree/main
type UserRoles = 'GUEST' | 'USER' | 'ADMIN';

type User = {
  id: string;
  username: string;
  roles?: Array<UserRoles>;
  features?: FeatureFlags;
  settings?: UserSettings;
  jsonSettings?: UserJsonSettings;
};

export type UserWithAuthData = {
  authData: Nullable<User>;
  token: Nullable<string>;
};

type UserStateSchema = {
  profile: Nullable<Profile>;
} & UserWithAuthData &
  IInitialized;

export type { UserStateSchema, User, UserRoles };
