import { useCallback } from 'react';
import type { SortingState } from '@tanstack/react-table';
import { useTranslation } from 'react-i18next';

import { useAdminPostsQuery } from '../model/api/adminDashboardApi';
import { ADMIN_TABLE_PAGE_SIZES, parseAdminTableUrlState } from '../model/adminTableUrlState';
import useAdminTableUrlController from '../model/hooks/useAdminTableUrlController';
import { AdminDataTable } from './AdminDataTable';
import { useAdminPostColumns } from '../model/hooks/useAdminTableColumns';

const parsePostsState = (searchParams: URLSearchParams) =>
  parseAdminTableUrlState(searchParams, 'posts');

const AdminPanelPostsTable = () => {
  const { t } = useTranslation('pages.admin-panel');
  const { state, searchDraft, setSearchDraft, updateState } =
    useAdminTableUrlController(parsePostsState);
  const columns = useAdminPostColumns();
  const query = useAdminPostsQuery(state);
  const sorting: SortingState = [{ id: state.sortBy, desc: state.sortDir === 'desc' }];

  const onSortingChange = useCallback(
    (nextSorting: SortingState) => {
      const nextSort = nextSorting[0];
      const params = new URLSearchParams();
      if (nextSort) {
        params.set('sortBy', nextSort.id);
      }

      const parsedState = parseAdminTableUrlState(params, 'posts');
      updateState({
        sortBy: parsedState.sortBy,
        sortDir: nextSort?.desc ? 'desc' : nextSort ? 'asc' : 'desc',
      });
    },
    [updateState],
  );

  const onFilterChange = useCallback(
    (filterKey: string, value: string) => {
      const params = new URLSearchParams();
      params.set('filters', JSON.stringify({ ...state.filters, [filterKey]: value }));
      const nextFilters = parseAdminTableUrlState(params, 'posts').filters;
      updateState({ filters: nextFilters });
    },
    [state.filters, updateState],
  );

  return (
    <AdminDataTable
      caption={t('views.posts', { defaultValue: 'Posts' })}
      columns={columns}
      data={query.data?.items ?? []}
      rowCount={query.data?.totalCount ?? 0}
      getRowId={(post) => post.id}
      pagination={{
        pageIndex: state.page - 1,
        pageSize: state.pageSize,
      }}
      sorting={sorting}
      search={searchDraft}
      filters={state.filters}
      isLoading={query.isLoading}
      isFetching={query.isFetching}
      error={query.error}
      onPaginationChange={(pagination) => {
        const pageSize = ADMIN_TABLE_PAGE_SIZES.find(
          (allowedSize) => allowedSize === pagination.pageSize,
        );
        if (pageSize) {
          updateState({ page: pagination.pageIndex + 1, pageSize });
        }
      }}
      onSortingChange={onSortingChange}
      onSearchChange={setSearchDraft}
      onFilterChange={onFilterChange}
      onRetry={() => {
        void query.refetch();
      }}
    />
  );
};

export default AdminPanelPostsTable;
