import { DEFAULT_FEATURE_FLAGS } from '../../../constants/feature-flags';
import { buildAppSelector } from '~/shared/lib/store';

export const [useFeatureFlags, getFeatureFlags] = buildAppSelector(
  (state) => state.user?.currentUser?.features || DEFAULT_FEATURE_FLAGS,
);
