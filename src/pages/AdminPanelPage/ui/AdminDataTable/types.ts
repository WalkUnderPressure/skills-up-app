import type { ColumnDef, PaginationState, RowData, SortingState } from '@tanstack/react-table';
type AdminColumnBaseMeta = {
  headerLabel: string;
  alignment?: 'left' | 'center' | 'right';
  width?: number | string;
};

export type AdminFilterOption = {
  label: string;
  value: string;
};

export type AdminTableColumnMeta =
  | (AdminColumnBaseMeta & {
      filterType?: undefined;
    })
  | (AdminColumnBaseMeta & {
      filterType: 'text';
      filterKey?: string;
      placeholder?: string;
    })
  | (AdminColumnBaseMeta & {
      filterType: 'select';
      filterKey?: string;
      filterOptions: readonly AdminFilterOption[];
    })
  | (AdminColumnBaseMeta & {
      filterType: 'dateRange';
      fromFilterKey: string;
      toFilterKey: string;
    });

declare module '@tanstack/react-table' {
  // Keep the generic parameter names aligned with TanStack's declaration.
  // eslint-disable-next-line unused-imports/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    admin?: AdminTableColumnMeta;
  }
}

export type AdminDataTableProps<TData extends RowData> = {
  caption: string;
  columns: ColumnDef<TData, unknown>[];
  data: TData[];
  rowCount: number;
  getRowId: (originalRow: TData) => string;
  pagination: PaginationState;
  sorting: SortingState;
  search: string;
  filters: Record<string, string>;
  isLoading: boolean;
  isFetching: boolean;
  error?: Error | null;
  onPaginationChange: (pagination: PaginationState) => void;
  onSortingChange: (sorting: SortingState) => void;
  onSearchChange: (search: string) => void;
  onFilterChange: (filterKey: string, value: string) => void;
  onRetry: () => void;
};
