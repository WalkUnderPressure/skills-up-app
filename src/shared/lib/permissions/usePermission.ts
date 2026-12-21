import { useUserAuthData, useUserRoles } from '~/entities/User';
import {
  hasPermission,
  type AuthUser,
  type ResourceName,
  type ActionName,
  type PostDataMap,
} from '.';

export type UsePermissionParams = {
  resource: ResourceName;
  action: ActionName<ResourceName>;
  data?: PostDataMap[ResourceName];
  user?: AuthUser;
};

/**
 * Hook to check permissions in React components.
 * If `user` is not provided, reads the current user from the Redux store.
 * Mirrors backend `hasPermission` — UX only, not security.
 */
export function usePermission(params: UsePermissionParams): boolean {
  const { resource, action, data, user: explicitUser = null } = params;

  const authData = useUserAuthData();
  const roles = useUserRoles();

  let user: Nullable<AuthUser> = explicitUser;
  if (!explicitUser && authData) {
    user = { id: authData.id, roles };
  }

  return hasPermission({ user, resource, action, data });
}
