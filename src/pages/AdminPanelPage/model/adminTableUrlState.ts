import type { UserRoles } from '~/entities/User';
import { parseAdminTableFilters } from './adminTableFilters';

export type AdminTableEntity = 'users' | 'posts';
export type AdminSortDirection = 'asc' | 'desc';
export type AdminPageSize = 20 | 100 | 500 | 1000;

type AdminSortByMap = {
  users: 'username' | 'createdAt' | 'roles' | 'id';
  posts: 'title' | 'createdAt' | 'published' | 'views' | 'authorId' | 'id';
};

export type AdminTableFiltersByEntity = {
  users: {
    role?: UserRoles;
    createdFrom?: string;
    createdTo?: string;
  };
  posts: {
    status?: 'published' | 'draft';
    authorId?: string;
    createdFrom?: string;
    createdTo?: string;
  };
};

export type AdminTableState<TEntity extends AdminTableEntity> = {
  page: number;
  pageSize: AdminPageSize;
  sortBy: AdminSortByMap[TEntity];
  sortDir: AdminSortDirection;
  search: string;
  filters: AdminTableFiltersByEntity[TEntity];
};

export const ADMIN_TABLE_PAGE_SIZES: readonly AdminPageSize[] = [20, 100, 500, 1000];
const USER_SORT_FIELDS = ['username', 'createdAt', 'roles', 'id'] as const;
const POST_SORT_FIELDS = ['title', 'createdAt', 'published', 'views', 'authorId', 'id'] as const;
const TABLE_PARAM_NAMES = ['page', 'pageSize', 'sortBy', 'sortDir', 'search', 'filters'];

const parsePositiveInteger = (value: string | null, fallback: number): number => {
  if (!value || !/^[1-9]\d*$/.test(value)) {
    return fallback;
  }

  const parsedValue = Number(value);
  return Number.isSafeInteger(parsedValue) ? parsedValue : fallback;
};

const isAdminPageSize = (value: number): value is AdminPageSize =>
  ADMIN_TABLE_PAGE_SIZES.some((pageSize) => pageSize === value);

const serializeFilters = (filters: Record<string, string | undefined>): string => {
  const entries = Object.entries(filters)
    .filter((entry): entry is [string, string] => typeof entry[1] === 'string')
    .sort(([firstKey], [secondKey]) => firstKey.localeCompare(secondKey));

  return JSON.stringify(Object.fromEntries(entries));
};

export function parseAdminTableUrlState(
  searchParams: URLSearchParams,
  entity: 'users',
): AdminTableState<'users'>;
export function parseAdminTableUrlState(
  searchParams: URLSearchParams,
  entity: 'posts',
): AdminTableState<'posts'>;
export function parseAdminTableUrlState(
  searchParams: URLSearchParams,
  entity: AdminTableEntity,
): AdminTableState<'users'> | AdminTableState<'posts'> {
  const requestedPageSize = parsePositiveInteger(searchParams.get('pageSize'), 100);
  const requestedSortBy = searchParams.get('sortBy');
  const requestedSortDir = searchParams.get('sortDir');
  const commonState: Omit<AdminTableState<'users'>, 'sortBy' | 'filters'> = {
    page: parsePositiveInteger(searchParams.get('page'), 1),
    pageSize: isAdminPageSize(requestedPageSize) ? requestedPageSize : 100,
    sortDir: requestedSortDir === 'asc' || requestedSortDir === 'desc' ? requestedSortDir : 'desc',
    search: searchParams.get('search') ?? '',
  };

  if (entity === 'users') {
    return {
      ...commonState,
      sortBy: USER_SORT_FIELDS.find((field) => field === requestedSortBy) ?? 'createdAt',
      filters: parseAdminTableFilters(searchParams.get('filters'), 'users'),
    };
  }

  return {
    ...commonState,
    sortBy: POST_SORT_FIELDS.find((field) => field === requestedSortBy) ?? 'createdAt',
    filters: parseAdminTableFilters(searchParams.get('filters'), 'posts'),
  };
}

export const serializeAdminTableUrlState = <TEntity extends AdminTableEntity>(
  state: AdminTableState<TEntity>,
  currentParams = new URLSearchParams(),
): URLSearchParams => {
  const searchParams = new URLSearchParams(currentParams);
  TABLE_PARAM_NAMES.forEach((name) => searchParams.delete(name));

  searchParams.set('page', String(state.page));
  searchParams.set('pageSize', String(state.pageSize));
  searchParams.set('sortBy', state.sortBy);
  searchParams.set('sortDir', state.sortDir);

  if (state.search) {
    searchParams.set('search', state.search);
  }
  if (Object.keys(state.filters).length) {
    searchParams.set('filters', serializeFilters(state.filters));
  }

  return searchParams;
};

export const updateAdminTableUrlState = <TEntity extends AdminTableEntity>(
  currentState: AdminTableState<TEntity>,
  changes: Partial<AdminTableState<TEntity>>,
): AdminTableState<TEntity> => {
  const filtersChanged =
    changes.filters !== undefined &&
    serializeFilters(changes.filters) !== serializeFilters(currentState.filters);
  const shouldResetPage =
    (changes.pageSize !== undefined && changes.pageSize !== currentState.pageSize) ||
    (changes.sortBy !== undefined && changes.sortBy !== currentState.sortBy) ||
    (changes.sortDir !== undefined && changes.sortDir !== currentState.sortDir) ||
    (changes.search !== undefined && changes.search !== currentState.search) ||
    filtersChanged;

  return {
    ...currentState,
    ...changes,
    page: shouldResetPage ? 1 : (changes.page ?? currentState.page),
  };
};
