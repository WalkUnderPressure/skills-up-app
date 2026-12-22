import type { UserRoles } from '~/entities/User';
import type { AdminPageSize, AdminSortDirection } from '../adminTableUrlState';

export type AdminUserRow = {
  id: string;
  username: string;
  roles: UserRoles[];
  createdAt: number;
};

export type AdminPostRow = {
  id: string;
  title: string;
  subtitle: string;
  published: boolean;
  createdAt: number;
  views: number;
  authorId: string | null;
  author: {
    id: string;
    username: string;
  } | null;
};

export type AdminListResponse<TItem> = {
  items: TItem[];
  totalCount: number;
  page: number;
  pageSize: AdminPageSize;
};

export type AdminListQuery<TFilters extends object> = {
  page: number;
  pageSize: AdminPageSize;
  sortBy: string;
  sortDir: AdminSortDirection;
  search: string;
  filters: TFilters;
};
