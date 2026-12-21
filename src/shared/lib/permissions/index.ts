import type { UserRoles } from '~/entities/User';
import type { Post } from '~/entities/Post';

// Add RBAC system like here: https://github.com/WebDevSimplified/permission-system/tree/main
export type BaseAction = 'view' | 'create' | 'update' | 'delete';

export type PostAction = BaseAction;

export interface AuthUser {
  id: string;
  roles: Array<UserRoles>;
}

export type PermissionRule<User, Resource> =
  | boolean
  | ((user: User | null, resource: Resource | null) => boolean);

export interface PostPermissions {
  view: PermissionRule<AuthUser, Post>;
  create: PermissionRule<AuthUser, Post | null>;
  update: PermissionRule<AuthUser, Post>;
  delete: PermissionRule<AuthUser, Post>;
}

interface PermissionsMap {
  posts: PostPermissions;
}

export type ResourceName = keyof PermissionsMap;
export type ActionName<R extends ResourceName> = keyof PermissionsMap[R];

export type PostDataMap = {
  posts: Post;
};

const permissions: Record<UserRoles, PermissionsMap> = {
  GUEST: {
    posts: {
      view: (_user, post) => Boolean(post?.published),
      create: false,
      update: false,
      delete: false,
    },
  },
  USER: {
    posts: {
      view: (user, post) =>
        Boolean(post?.published || (post?.userId && user?.id && post.userId === user.id)),
      create: (user) => Boolean(user?.roles.includes('USER')),
      update: (user, post) => Boolean(user && post && post.userId === user.id),
      delete: (user, post) => Boolean(user && post && post.userId === user.id),
    },
  },
  ADMIN: {
    posts: {
      view: () => true,
      create: () => true,
      update: () => true,
      delete: () => true,
    },
  },
};

function resolveUserRole(user: AuthUser | null): UserRoles {
  const roles = user?.roles ?? [];

  if (roles.includes('ADMIN')) {
    return 'ADMIN';
  }

  if (roles.includes('USER')) {
    return 'USER';
  }

  return 'GUEST';
}

/**
 * Check if a user is allowed to perform an action on a resource.
 * Pure function — no framework dependencies. Returns false for null/unauthenticated users.
 * Mirrors the backend implementation in app-server/src/permissions/index.ts
 */
export function hasPermission<R extends ResourceName>(params: {
  user: AuthUser | null;
  resource: R;
  action: ActionName<R>;
  data?: PostDataMap[R];
}): boolean {
  const { user, resource, action, data } = params;
  const userRole = resolveUserRole(user);
  const roleRules = permissions[userRole][resource];
  const rule = roleRules[action] as PermissionRule<AuthUser, unknown> | boolean;

  if (typeof rule === 'boolean') {
    return rule;
  }

  return Boolean(rule(user, data ?? null));
}
