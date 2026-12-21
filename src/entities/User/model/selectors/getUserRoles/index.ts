import { createSelector } from '@reduxjs/toolkit';

import { StoreStateSchema } from '~/app/providers/StoreProvider';
import { UserRoles } from '~/entities/User';
import { buildAppSelector } from '~/shared/lib/store';

export const [useUserRoles, getUserRoles] = buildAppSelector(
  createSelector(
    [(state: StoreStateSchema) => state.user?.authData?.roles],
    (roles: Array<UserRoles> = []) => (roles.length ? roles : []),
  ),
);

export const [useIsUserAdmin, getIsUserAdmin] = buildAppSelector(
  createSelector(getUserRoles, (roles) => Boolean(roles.includes('ADMIN'))),
);
