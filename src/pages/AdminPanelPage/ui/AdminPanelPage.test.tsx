import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { useLocation, useNavigate } from 'react-router-dom';

import { getRouteAdminPanelUsers } from '~/shared/constants/appRoutes';
import { renderWithProviders } from '~/shared/config/tests/providers/renderWithProviders';
import AppRouter from '~/app/providers/AppRouter/ui/AppRouter';

jest.mock('~/pages/AdminPanelPage/model/api/adminDashboardApi', () => ({
  useAdminPostsQuery: () => ({
    data: { items: [], totalCount: 100, page: 1, pageSize: 100 },
    isLoading: false,
    isFetching: false,
    error: null,
    refetch: jest.fn(),
  }),
  useAdminUsersQuery: () => ({
    data: { items: [], totalCount: 100, page: 1, pageSize: 100 },
    isLoading: false,
    isFetching: false,
    error: null,
    refetch: jest.fn(),
  }),
}));

const LocationProbe = () => {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <>
      <output data-testid="current-search">{location.search}</output>
      <button data-testid="history-back" type="button" onClick={() => navigate(-1)} />
    </>
  );
};

const renderUsersRoute = (search = '') => {
  renderWithProviders(
    <>
      <AppRouter />
      <LocationProbe />
    </>,
    {
      router: {
        initialEntries: [`${getRouteAdminPanelUsers()}${search}`],
      },
      store: {
        initialState: {
          user: {
            isInitialized: true,
            authData: { id: '1', roles: ['ADMIN'] },
          },
        },
      },
    },
  );
};

const getSearchParams = () =>
  new URLSearchParams(screen.getByTestId('current-search').textContent ?? '');

describe('admin panel URL integration', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  test('updates page state in the URL and restores it with browser history', async () => {
    renderUsersRoute('?page=2&pageSize=20&sortBy=username&sortDir=asc');

    fireEvent.click(await screen.findByRole('button', { name: 'Next' }));
    await waitFor(() => expect(getSearchParams().get('page')).toBe('3'));
    expect(getSearchParams().get('sortBy')).toBe('username');

    fireEvent.click(screen.getByTestId('history-back'));
    await waitFor(() => expect(getSearchParams().get('page')).toBe('2'));
  });

  test('debounces search for 300 ms, resets page, and restores search from history', async () => {
    jest.useFakeTimers();
    renderUsersRoute('?page=3&pageSize=20');

    fireEvent.change(screen.getByLabelText('Search'), { target: { value: 'alex' } });
    expect(getSearchParams().get('search')).toBeNull();

    act(() => {
      jest.advanceTimersByTime(299);
    });
    expect(getSearchParams().get('search')).toBeNull();

    act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(getSearchParams().get('search')).toBe('alex');
    expect(getSearchParams().get('page')).toBe('1');

    fireEvent.click(screen.getByTestId('history-back'));
    expect(getSearchParams().get('search')).toBeNull();
    expect(getSearchParams().get('page')).toBe('3');
  });
});
