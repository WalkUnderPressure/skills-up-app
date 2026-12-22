import type { ColumnDef } from '@tanstack/react-table';
import { fireEvent, screen } from '@testing-library/react';

import { renderWithProviders } from '~/shared/config/tests/providers/renderWithProviders';
import AdminDataTable from './AdminDataTable';

type TestRow = {
  id: string;
  name: string;
};

const rows: TestRow[] = Array.from({ length: 1000 }, (_, index) => ({
  id: `row-${index}`,
  name: `User ${index}`,
}));

const columns: ColumnDef<TestRow, unknown>[] = [
  {
    accessorKey: 'name',
    header: 'Name',
    meta: {
      admin: {
        headerLabel: 'Name',
      },
    },
  },
];

const originalClientHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientHeight');
const originalOffsetHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetHeight');

describe('AdminDataTable virtualization', () => {
  beforeEach(() => {
    Object.defineProperty(HTMLElement.prototype, 'clientHeight', {
      configurable: true,
      get(this: HTMLElement) {
        return this.classList.contains('table-scroll') ? 600 : 0;
      },
    });
    Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
      configurable: true,
      get(this: HTMLElement) {
        return this.tagName === 'TR' ? 48 : 0;
      },
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
    if (originalClientHeight) {
      Object.defineProperty(HTMLElement.prototype, 'clientHeight', originalClientHeight);
    } else {
      Reflect.deleteProperty(HTMLElement.prototype, 'clientHeight');
    }
    if (originalOffsetHeight) {
      Object.defineProperty(HTMLElement.prototype, 'offsetHeight', originalOffsetHeight);
    } else {
      Reflect.deleteProperty(HTMLElement.prototype, 'offsetHeight');
    }
  });

  test('renders only a bounded set of rows for a 1000-row page', () => {
    renderWithProviders(
      <AdminDataTable
        caption="Users"
        columns={columns}
        data={rows}
        rowCount={1000}
        getRowId={(row) => row.id}
        pagination={{ pageIndex: 0, pageSize: 1000 }}
        sorting={[{ id: 'name', desc: false }]}
        search=""
        filters={{}}
        isLoading={false}
        isFetching={false}
        onPaginationChange={jest.fn()}
        onSortingChange={jest.fn()}
        onSearchChange={jest.fn()}
        onFilterChange={jest.fn()}
        onRetry={jest.fn()}
      />,
    );

    const table = screen.getByRole('table');
    const renderedRows = table.querySelectorAll('tbody tr[data-index]');

    expect(renderedRows.length).toBeGreaterThan(0);
    expect(renderedRows.length).toBeLessThanOrEqual(Math.ceil(600 / 48) + 2 * 10);
    expect(screen.getByRole('columnheader')).toHaveAttribute('aria-sort', 'ascending');
    expect(screen.getByRole('button', { name: /Sort by Name/ })).toBeInTheDocument();
  });

  test('offers navigation to the last page when the URL page is out of range', () => {
    const onPaginationChange = jest.fn();

    renderWithProviders(
      <AdminDataTable
        caption="Users"
        columns={columns}
        data={[]}
        rowCount={100}
        getRowId={(row) => row.id}
        pagination={{ pageIndex: 5, pageSize: 20 }}
        sorting={[]}
        search=""
        filters={{}}
        isLoading={false}
        isFetching={false}
        onPaginationChange={onPaginationChange}
        onSortingChange={jest.fn()}
        onSearchChange={jest.fn()}
        onFilterChange={jest.fn()}
        onRetry={jest.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Go to last page' }));

    expect(onPaginationChange).toHaveBeenCalledWith({ pageIndex: 4, pageSize: 20 });
  });

  test('does not report an out-of-range page while the request is loading', () => {
    renderWithProviders(
      <AdminDataTable
        caption="Users"
        columns={columns}
        data={[]}
        rowCount={0}
        getRowId={(row) => row.id}
        pagination={{ pageIndex: 4, pageSize: 20 }}
        sorting={[]}
        search=""
        filters={{}}
        isLoading
        isFetching
        onPaginationChange={jest.fn()}
        onSortingChange={jest.fn()}
        onSearchChange={jest.fn()}
        onFilterChange={jest.fn()}
        onRetry={jest.fn()}
      />,
    );

    expect(
      screen.queryByText('This page is beyond the last page of results.'),
    ).not.toBeInTheDocument();
    expect(screen.getByText('Loading results…')).toBeInTheDocument();
  });
});
