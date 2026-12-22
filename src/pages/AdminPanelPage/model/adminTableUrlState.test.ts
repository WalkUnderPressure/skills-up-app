import {
  AdminTableState,
  parseAdminTableUrlState,
  serializeAdminTableUrlState,
  updateAdminTableUrlState,
} from './adminTableUrlState';

describe('admin table URL state', () => {
  test('uses defaults when URL params are absent', () => {
    expect(parseAdminTableUrlState(new URLSearchParams(), 'users')).toEqual({
      page: 1,
      pageSize: 100,
      sortBy: 'createdAt',
      sortDir: 'desc',
      search: '',
      filters: {},
    });
  });

  test('parses valid users params and serializes them deterministically', () => {
    const state = parseAdminTableUrlState(
      new URLSearchParams({
        page: '3',
        pageSize: '500',
        sortBy: 'username',
        sortDir: 'asc',
        search: 'alex',
        filters: JSON.stringify({
          createdTo: '2025-02-01T00:00:00.000Z',
          role: 'USER',
          createdFrom: '2025-01-01T00:00:00.000Z',
        }),
      }),
      'users',
    );

    expect(state).toEqual({
      page: 3,
      pageSize: 500,
      sortBy: 'username',
      sortDir: 'asc',
      search: 'alex',
      filters: {
        role: 'USER',
        createdFrom: '2025-01-01T00:00:00.000Z',
        createdTo: '2025-02-01T00:00:00.000Z',
      },
    });
    expect(serializeAdminTableUrlState(state, new URLSearchParams('keep=value')).toString()).toBe(
      'keep=value&page=3&pageSize=500&sortBy=username&sortDir=asc&search=alex&filters=%7B%22createdFrom%22%3A%222025-01-01T00%3A00%3A00.000Z%22%2C%22createdTo%22%3A%222025-02-01T00%3A00%3A00.000Z%22%2C%22role%22%3A%22USER%22%7D',
    );
  });

  test('parses post filters and ignores fields not supported for posts', () => {
    const state = parseAdminTableUrlState(
      new URLSearchParams({
        filters: JSON.stringify({
          status: 'draft',
          authorId: 'author-1',
          role: 'ADMIN',
          createdFrom: '2025-01-01T00:00:00.000Z',
        }),
      }),
      'posts',
    );

    expect(state.filters).toEqual({
      status: 'draft',
      authorId: 'author-1',
      createdFrom: '2025-01-01T00:00:00.000Z',
    });
  });

  test('falls back for invalid values and drops invalid filters', () => {
    const state = parseAdminTableUrlState(
      new URLSearchParams({
        page: '2.5',
        pageSize: '50',
        sortBy: 'password',
        sortDir: 'up',
        filters: JSON.stringify({
          role: 'SUPERUSER',
          createdFrom: '2025-02-31T00:00:00.000Z',
          createdTo: 'not-a-date',
          unknown: 'value',
        }),
      }),
      'users',
    );

    expect(state).toEqual({
      page: 1,
      pageSize: 100,
      sortBy: 'createdAt',
      sortDir: 'desc',
      search: '',
      filters: {},
    });
  });

  test('drops both date bounds when the range is reversed', () => {
    const state = parseAdminTableUrlState(
      new URLSearchParams({
        filters: JSON.stringify({
          createdFrom: '2025-02-01T00:00:00.000Z',
          createdTo: '2025-01-01T00:00:00.000Z',
        }),
      }),
      'posts',
    );

    expect(state.filters).toEqual({});
  });

  test('resets page when query criteria change, but not when changing page', () => {
    const currentState: AdminTableState<'posts'> = {
      page: 4,
      pageSize: 100,
      sortBy: 'createdAt',
      sortDir: 'desc',
      search: '',
      filters: {},
    };

    expect(updateAdminTableUrlState(currentState, { page: 5 }).page).toBe(5);
    expect(updateAdminTableUrlState(currentState, { search: 'hello' })).toMatchObject({
      page: 1,
      search: 'hello',
    });
    expect(updateAdminTableUrlState(currentState, { filters: { status: 'draft' } })).toMatchObject({
      page: 1,
      filters: { status: 'draft' },
    });
    expect(updateAdminTableUrlState(currentState, { pageSize: 500 }).page).toBe(1);
    expect(updateAdminTableUrlState(currentState, { sortBy: 'views' }).page).toBe(1);
    expect(updateAdminTableUrlState(currentState, { sortDir: 'asc' }).page).toBe(1);
  });
});
