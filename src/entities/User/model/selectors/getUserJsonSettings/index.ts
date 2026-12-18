import { UserJsonSettings } from '../../types/UserJsonSettings';
import { buildAppSelector } from '~/shared/lib/store';

const defaultUserJsonSettings: UserJsonSettings = {};

export const [useUserJsonSettings, getUserJsonSettings] = buildAppSelector(
  (state) => state.user?.authData?.jsonSettings ?? defaultUserJsonSettings,
);
