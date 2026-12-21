import IInitialized from '~/shared/types/IInitialized';
import { FeatureFlags } from './FeatureFlagsSchema';
import { UserSettings } from './UserSettingsSchema';
import { UserJsonSettings } from './UserJsonSettings';
import { Profile } from '~/entities/Profile';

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
};

type UserStateSchema = {
  profile: Nullable<Profile>;
} & UserWithAuthData &
  IInitialized;

export type { UserStateSchema, User, UserRoles };
