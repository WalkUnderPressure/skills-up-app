import { AxiosHeaders } from 'axios';
import type { AxiosAdapter, InternalAxiosRequestConfig } from 'axios';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, waitFor } from '@testing-library/react';
import { ReactNode } from 'react';

import $api from '~/shared/api/api';
import type { AdminTableState } from '../adminTableUrlState';
import { useAdminPostsQuery, useAdminUsersQuery } from './adminDashboardApi';

const requestConfigs: InternalAxiosRequestConfig[] = [];
const previousAdapter = $api.defaults.adapter;

const queryAdapter: AxiosAdapter = async (config) => {
  requestConfigs.push(config);
  return {
    data: {
      items: [],
      totalCount: 0,
      page: 1,
      pageSize: 100,
    },
    status: 200,
    statusText: 'OK',
    headers: new AxiosHeaders(),
    config,
  };
};

const withQueryClient = (children: ReactNode) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
};

const UsersQueryProbe = ({ state }: { state: AdminTableState<'users'> }) => {
  useAdminUsersQuery(state);
  return null;
};

const PostsQueryProbe = ({ state }: { state: AdminTableState<'posts'> }) => {
  useAdminPostsQuery(state);
  return null;
};

describe('admin dashboard queries', () => {
  beforeEach(() => {
    requestConfigs.length = 0;
    $api.defaults.adapter = queryAdapter;
  });

  afterEach(() => {
    $api.defaults.adapter = previousAdapter;
  });

  test('requests users with JSON filters and forwards the abort signal', async () => {
    const state: AdminTableState<'users'> = {
      page: 3,
      pageSize: 500,
      sortBy: 'username',
      sortDir: 'asc',
      search: 'alex',
      filters: {
        role: 'USER',
        createdFrom: '2025-01-01T00:00:00.000Z',
      },
    };

    render(withQueryClient(<UsersQueryProbe state={state} />));

    await waitFor(() => expect(requestConfigs).toHaveLength(1));

    expect(requestConfigs[0].url).toBe('/dashboard/users');
    expect(requestConfigs[0].params).toEqual({
      page: 3,
      pageSize: 500,
      sortBy: 'username',
      sortDir: 'asc',
      search: 'alex',
      filters: JSON.stringify(state.filters),
    });
    expect(requestConfigs[0].signal).toBeDefined();
  });

  test('requests posts with server-side status and author filters', async () => {
    const state: AdminTableState<'posts'> = {
      page: 2,
      pageSize: 1000,
      sortBy: 'views',
      sortDir: 'desc',
      search: 'science',
      filters: {
        status: 'published',
        authorId: 'author-1',
        createdTo: '2025-06-30T23:59:59.999Z',
      },
    };

    render(withQueryClient(<PostsQueryProbe state={state} />));

    await waitFor(() => expect(requestConfigs).toHaveLength(1));

    expect(requestConfigs[0].url).toBe('/dashboard/posts');
    expect(requestConfigs[0].params).toEqual({
      page: 2,
      pageSize: 1000,
      sortBy: 'views',
      sortDir: 'desc',
      search: 'science',
      filters: JSON.stringify(state.filters),
    });
    expect(requestConfigs[0].signal).toBeDefined();
  });
});
