export const usersApiRoutes = {
  base: '/users/',
  me: '/users/me/',
  byId: (userId: string) => `${usersApiRoutes.base}${userId}`,
};
