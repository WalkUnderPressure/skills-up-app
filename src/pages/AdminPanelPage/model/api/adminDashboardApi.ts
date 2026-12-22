import { keepPreviousData, useQuery } from '@tanstack/react-query';

import $api from '~/shared/api/api';
import type { AdminTableState } from '../adminTableUrlState';
import type {
  AdminListQuery,
  AdminListResponse,
  AdminPostRow,
  AdminUserRow,
} from '../types/adminDashboard';

const USERS_ENDPOINT = '/dashboard/users';
const POSTS_ENDPOINT = '/dashboard/posts';

const fetchAdminList = async <TItem, TFilters extends object>(
  endpoint: string,
  state: AdminListQuery<TFilters>,
  signal: AbortSignal,
): Promise<AdminListResponse<TItem>> => {
  const response = await $api.get<AdminListResponse<TItem>>(endpoint, {
    params: {
      page: state.page,
      pageSize: state.pageSize,
      sortBy: state.sortBy,
      sortDir: state.sortDir,
      search: state.search,
      filters: JSON.stringify(state.filters),
    },
    signal,
  });

  return response.data;
};

export const useAdminUsersQuery = (state: AdminTableState<'users'>) =>
  useQuery({
    queryKey: ['dashboard', 'users', state],
    queryFn: ({ signal }) =>
      fetchAdminList<AdminUserRow, typeof state.filters>(USERS_ENDPOINT, state, signal),
    placeholderData: keepPreviousData,
  });

export const useAdminPostsQuery = (state: AdminTableState<'posts'>) =>
  useQuery({
    queryKey: ['dashboard', 'posts', state],
    queryFn: ({ signal }) =>
      fetchAdminList<AdminPostRow, typeof state.filters>(POSTS_ENDPOINT, state, signal),
    placeholderData: keepPreviousData,
  });
