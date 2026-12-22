import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import type { PaginationState, RowData, SortingState, Updater } from '@tanstack/react-table';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import AdminDataTableFeedback from './AdminDataTableFeedback';
import AdminDataTableFilters from './AdminDataTableFilters';
import AdminDataTableGrid from './AdminDataTableGrid';
import AdminDataTablePagination from './AdminDataTablePagination';
import type { AdminDataTableProps } from './types';
import cls from './AdminDataTable.module.scss';

const AdminDataTable = <TData extends RowData>(props: AdminDataTableProps<TData>) => {
  const {
    caption,
    columns,
    data,
    rowCount,
    getRowId,
    pagination,
    sorting,
    search,
    filters,
    isLoading,
    isFetching,
    error,
    onPaginationChange,
    onSortingChange,
    onSearchChange,
    onFilterChange,
    onRetry,
  } = props;
  const { t } = useTranslation('pages.admin-panel');
  const idPrefix = useId();

  const table = useReactTable({
    data,
    columns,
    getRowId,
    rowCount,
    state: {
      pagination,
      sorting,
    },
    manualPagination: true,
    manualSorting: true,
    manualFiltering: true,
    enableMultiSort: false,
    autoResetPageIndex: false,
    getCoreRowModel: getCoreRowModel(),
    onPaginationChange: (updater: Updater<PaginationState>) => {
      const nextPagination = typeof updater === 'function' ? updater(pagination) : updater;
      onPaginationChange(nextPagination);
    },
    onSortingChange: (updater: Updater<SortingState>) => {
      const nextSorting = typeof updater === 'function' ? updater(sorting) : updater;
      onSortingChange(nextSorting);
    },
  });

  const pageCount = table.getPageCount();
  const isOutOfRange =
    !isLoading &&
    !isFetching &&
    !error &&
    pagination.pageIndex > 0 &&
    pagination.pageIndex >= pageCount;
  const goToLastPage = (pageIndex: number) =>
    onPaginationChange({ pageIndex, pageSize: pagination.pageSize });

  return (
    <section className={cls['admin-data-table']} aria-label={caption}>
      <div className={cls['table-summary']}>
        <span>{t('summary.label', { defaultValue: 'Matching records' })}</span>
        <span className={cls['result-count']}>{rowCount.toLocaleString()}</span>
      </div>
      <AdminDataTableFilters
        columns={table.getAllLeafColumns()}
        search={search}
        filters={filters}
        onSearchChange={onSearchChange}
        onFilterChange={onFilterChange}
      />
      <AdminDataTableFeedback
        isFetching={isFetching && !isLoading}
        error={error}
        isOutOfRange={isOutOfRange}
        lastPageIndex={Math.max(pageCount - 1, 0)}
        onGoToLastPage={goToLastPage}
        onRetry={onRetry}
      />
      <AdminDataTableGrid
        caption={caption}
        table={table}
        isLoading={isLoading}
        hasError={Boolean(error)}
        isOutOfRange={isOutOfRange}
      />
      <AdminDataTablePagination
        pageIndex={pagination.pageIndex}
        pageSize={pagination.pageSize}
        pageCount={pageCount}
        rowCount={rowCount}
        canPreviousPage={table.getCanPreviousPage()}
        canNextPage={table.getCanNextPage()}
        idPrefix={idPrefix}
        onPageIndexChange={(pageIndex) =>
          onPaginationChange({ pageIndex, pageSize: pagination.pageSize })
        }
        onPageSizeChange={(pageSize) => onPaginationChange({ pageIndex: 0, pageSize })}
      />
      <span className={cls['visually-hidden']} aria-live="polite">
        {t('status.rowCount', {
          defaultValue: '{{count}} rows',
          count: rowCount,
        })}
      </span>
    </section>
  );
};

export default AdminDataTable;
