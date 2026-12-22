import type { UserRoles } from '~/entities/User';
import type { AdminTableEntity, AdminTableFiltersByEntity } from './adminTableUrlState';

const USER_ROLES: readonly UserRoles[] = ['GUEST', 'USER', 'ADMIN'];

const isUserRole = (value: string): value is UserRoles =>
  USER_ROLES.some((userRole) => userRole === value);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isIsoInstant = (value: unknown): value is string => {
  if (typeof value !== 'string') {
    return false;
  }

  const match = value.match(
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(Z|[+-](\d{2}):(\d{2}))$/,
  );

  if (!match || !Number.isFinite(Date.parse(value))) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);
  const offsetHour = Number(match[8] ?? 0);
  const offsetMinute = Number(match[9] ?? 0);
  const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysPerMonth = [31, isLeapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  return (
    month >= 1 &&
    month <= 12 &&
    day >= 1 &&
    day <= daysPerMonth[month - 1] &&
    hour <= 23 &&
    minute <= 59 &&
    second <= 59 &&
    offsetHour <= 23 &&
    offsetMinute <= 59
  );
};

const clearReversedDateRange = (filters: { createdFrom?: string; createdTo?: string }) => {
  if (
    filters.createdFrom &&
    filters.createdTo &&
    Date.parse(filters.createdFrom) > Date.parse(filters.createdTo)
  ) {
    delete filters.createdFrom;
    delete filters.createdTo;
  }
};

const parseFiltersObject = (value: string | null): Record<string, unknown> | undefined => {
  if (!value) {
    return undefined;
  }

  try {
    const parsedFilters: unknown = JSON.parse(value);
    return isRecord(parsedFilters) ? parsedFilters : undefined;
  } catch {
    return undefined;
  }
};

const parseUserFilters = (value: string | null): AdminTableFiltersByEntity['users'] => {
  const parsedFilters = parseFiltersObject(value);
  const filters: AdminTableFiltersByEntity['users'] = {};

  if (!parsedFilters) {
    return filters;
  }

  const role = parsedFilters.role;
  if (typeof role === 'string' && isUserRole(role)) {
    filters.role = role;
  }

  const { createdFrom, createdTo } = parsedFilters;
  if (isIsoInstant(createdFrom)) {
    filters.createdFrom = createdFrom;
  }
  if (isIsoInstant(createdTo)) {
    filters.createdTo = createdTo;
  }

  clearReversedDateRange(filters);
  return filters;
};

const parsePostFilters = (value: string | null): AdminTableFiltersByEntity['posts'] => {
  const parsedFilters = parseFiltersObject(value);
  const filters: AdminTableFiltersByEntity['posts'] = {};

  if (!parsedFilters) {
    return filters;
  }

  const { status, authorId, createdFrom, createdTo } = parsedFilters;
  if (status === 'published' || status === 'draft') {
    filters.status = status;
  }
  if (typeof authorId === 'string' && authorId.trim()) {
    filters.authorId = authorId;
  }
  if (isIsoInstant(createdFrom)) {
    filters.createdFrom = createdFrom;
  }
  if (isIsoInstant(createdTo)) {
    filters.createdTo = createdTo;
  }

  clearReversedDateRange(filters);
  return filters;
};

export function parseAdminTableFilters(
  value: string | null,
  entity: 'users',
): AdminTableFiltersByEntity['users'];
export function parseAdminTableFilters(
  value: string | null,
  entity: 'posts',
): AdminTableFiltersByEntity['posts'];
export function parseAdminTableFilters(
  value: string | null,
  entity: AdminTableEntity,
): AdminTableFiltersByEntity['users'] | AdminTableFiltersByEntity['posts'] {
  return entity === 'users' ? parseUserFilters(value) : parsePostFilters(value);
}
