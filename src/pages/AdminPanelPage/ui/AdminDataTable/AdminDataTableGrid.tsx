import { flexRender } from '@tanstack/react-table';
import type { RowData, Table } from '@tanstack/react-table';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useVirtualizer } from '@tanstack/react-virtual';

import cls from './AdminDataTable.module.scss';

type AdminDataTableGridProps<TData extends RowData> = {
  caption: string;
  table: Table<TData>;
  isLoading: boolean;
  hasError: boolean;
  isOutOfRange: boolean;
};

const AdminDataTableGrid = <TData extends RowData>(props: AdminDataTableGridProps<TData>) => {
  const { caption, table, isLoading, hasError, isOutOfRange } = props;
  const { t } = useTranslation('pages.admin-panel');
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const rows = table.getRowModel().rows;
  const rowVirtualizer = useVirtualizer<HTMLDivElement, HTMLTableRowElement>({
    count: rows.length,
    getScrollElement: () => scrollContainerRef.current,
    estimateSize: () => 48,
    overscan: 10,
    getItemKey: (index) => rows[index]?.id ?? index,
  });
  const virtualRows = rowVirtualizer.getVirtualItems();
  const paddingTop = virtualRows[0]?.start ?? 0;
  const paddingBottom = virtualRows.length
    ? rowVirtualizer.getTotalSize() - virtualRows[virtualRows.length - 1].end
    : 0;
  const columnCount = table.getVisibleLeafColumns().length;

  return (
    <div className={cls['table-scroll']} ref={scrollContainerRef} tabIndex={0} aria-label={caption}>
      <table className={cls.table}>
        <caption className={cls['visually-hidden']}>{caption}</caption>
        <thead className={cls['table-header']}>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                const meta = header.column.columnDef.meta?.admin;
                const sortDirection = header.column.getIsSorted();
                const sortDescription =
                  sortDirection === 'asc'
                    ? t('sorting.ascending', { defaultValue: 'ascending' })
                    : sortDirection === 'desc'
                      ? t('sorting.descending', { defaultValue: 'descending' })
                      : t('sorting.notSorted', { defaultValue: 'not sorted' });
                const headerContent = flexRender(
                  header.column.columnDef.header,
                  header.getContext(),
                );

                return (
                  <th
                    key={header.id}
                    colSpan={header.colSpan}
                    aria-sort={
                      header.column.getCanSort()
                        ? sortDirection === 'asc'
                          ? 'ascending'
                          : sortDirection === 'desc'
                            ? 'descending'
                            : 'none'
                        : undefined
                    }
                    scope="col"
                    style={{
                      textAlign: meta?.alignment,
                      width: meta?.width,
                    }}
                  >
                    {header.isPlaceholder ? null : header.column.getCanSort() ? (
                      <button
                        className={cls['sort-button']}
                        type="button"
                        aria-label={t('sorting.buttonLabel', {
                          defaultValue: 'Sort by {{field}}; currently {{direction}}',
                          field: meta?.headerLabel ?? header.column.id,
                          direction: sortDescription,
                        })}
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        {headerContent}
                        <span aria-hidden="true">
                          {sortDirection === 'asc' ? ' ↑' : sortDirection === 'desc' ? ' ↓' : ' ↕'}
                        </span>
                      </button>
                    ) : (
                      headerContent
                    )}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {paddingTop > 0 && (
            <tr aria-hidden="true">
              <td colSpan={columnCount} style={{ height: paddingTop, padding: 0, border: 0 }} />
            </tr>
          )}
          {virtualRows.map((virtualRow) => {
            const row = rows[virtualRow.index];
            return (
              <tr key={row.id} data-index={virtualRow.index} ref={rowVirtualizer.measureElement}>
                {row.getVisibleCells().map((cell) => {
                  const meta = cell.column.columnDef.meta?.admin;
                  return (
                    <td
                      key={cell.id}
                      style={{
                        textAlign: meta?.alignment ?? 'center',
                        width: meta?.width,
                      }}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  );
                })}
              </tr>
            );
          })}
          {paddingBottom > 0 && (
            <tr aria-hidden="true">
              <td colSpan={columnCount} style={{ height: paddingBottom, padding: 0, border: 0 }} />
            </tr>
          )}
          {isLoading && rows.length === 0 && (
            <tr>
              <td colSpan={columnCount}>
                {t('status.loading', { defaultValue: 'Loading results…' })}
              </td>
            </tr>
          )}
          {!isLoading && !hasError && !isOutOfRange && rows.length === 0 && (
            <tr>
              <td colSpan={columnCount}>
                {t('status.empty', { defaultValue: 'No results found.' })}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default AdminDataTableGrid;
