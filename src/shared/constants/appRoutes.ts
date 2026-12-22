export enum AppRoutes {
  HOME = 'home',
  ABOUT = 'about',
  PROFILE = 'profile',
  SETTINGS = 'settings',
  BLOG = 'blog',
  POST = 'post',
  POST_CREATE = 'post_create',
  POST_EDIT = 'post_edit',
  ADMIN_PANEL = 'admin_panel',
  ADMIN_PANEL_USERS = 'admin_panel_users',
  ADMIN_PANEL_POSTS = 'admin_panel_posts',

  // when page is forbidden
  FORBIDDEN = 'forbidden',

  // when no route is suitable
  NOT_FOUND = 'not_found',
}

export const getRouteHome = () => '/';
export const getRouteAbout = () => '/about';
export const getRouteProfile = (id: string) => `/profile/${id}`;
export const getRouteSettings = () => `/settings`;
export const getRouteBlog = () => '/blog';
export const getRoutePost = (id: string) => `/posts/${id}`;
export const getRoutePostCreate = () => '/posts/create';
export const getRoutePostEdit = (id: string) => `/posts/${id}/edit`;
export const getRouteAdminPanel = () => '/admin-panel';
export const getRouteAdminPanelUsers = () => '/admin-panel/users';
export const getRouteAdminPanelPosts = () => '/admin-panel/posts';
// when page is forbidden
export const getRouteForbidden = () => '/forbidden';
// when no one route is suitable
export const getRouteNotFound = () => '*';

export const AppRouteByPathPattern: Record<string, AppRoutes> = {
  [getRouteHome()]: AppRoutes.HOME,
  [getRouteAbout()]: AppRoutes.ABOUT,
  [getRouteProfile(':id')]: AppRoutes.PROFILE,
  [getRouteSettings()]: AppRoutes.SETTINGS,
  [getRouteBlog()]: AppRoutes.BLOG,
  [getRoutePost(':id')]: AppRoutes.POST,
  [getRoutePostCreate()]: AppRoutes.POST_CREATE,
  [getRoutePostEdit(':id')]: AppRoutes.POST_EDIT,
  [getRouteAdminPanel()]: AppRoutes.ADMIN_PANEL,
  [getRouteAdminPanelUsers()]: AppRoutes.ADMIN_PANEL_USERS,
  [getRouteAdminPanelPosts()]: AppRoutes.ADMIN_PANEL_POSTS,
  [getRouteForbidden()]: AppRoutes.FORBIDDEN,
};
