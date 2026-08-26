import { createSelector } from '@reduxjs/toolkit';

import { StoreStateSchema } from '~/app/providers/StoreProvider';
import { buildAppSelector } from '~/shared/lib/store';

export const [useUserRoles, getUserRoles] = buildAppSelector(
  createSelector(
    [(state: StoreStateSchema) => state.user?.currentUser?.roles],
    (roles: Array<string> = []) => (roles.length ? roles : []),
  ),
);

export const [useIsUserAdmin, getIsUserAdmin] = buildAppSelector(
  createSelector(getUserRoles, (roles) => Boolean(roles.includes('ADMIN'))),
);
