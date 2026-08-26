import { UserSettings } from '../../types/UserSettingsSchema';
import { buildAppSelector } from '~/shared/lib/store';

const defaultUserSettings: UserSettings = {};

export const [useUserSettings, getUserSettings] = buildAppSelector(
  (state) => state.user?.currentUser?.settings ?? defaultUserSettings,
);
