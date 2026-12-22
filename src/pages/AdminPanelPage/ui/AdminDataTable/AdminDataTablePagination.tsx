import { useTranslation } from 'react-i18next';

import { Button } from '~/shared/ui/redesigned/Button';
import { ADMIN_TABLE_PAGE_SIZES } from '../../model/adminTableUrlState';
import cls from './AdminDataTable.module.scss';

type AdminDataTablePaginationProps = {
  pageIndex: number;
  pageSize: number;
  pageCount: number;
  rowCount: number;
  canPreviousPage: boolean;
  canNextPage: boolean;
  idPrefix: string;
  onPageIndexChange: (pageIndex: number) => void;
  onPageSizeChange: (pageSize: number) => void;
};

const AdminDataTablePagination = (props: AdminDataTablePaginationProps) => {
  const {
    pageIndex,
    pageSize,
    pageCount,
    rowCount,
    canPreviousPage,
    canNextPage,
    idPrefix,
    onPageIndexChange,
    onPageSizeChange,
  } = props;
  const { t } = useTranslation('pages.admin-panel');
  const pageSizeId = `${idPrefix}-page-size`;

  return (
    <footer className={cls.pagination}>
      <span>
        {t('pagination.pageStatus', {
          defaultValue: 'Page {{page}} of {{pageCount}} ({{rowCount}} total)',
          page: pageIndex + 1,
          pageCount: Math.max(pageCount, 1),
          rowCount,
        })}
      </span>
      <div>
        <Button
          type="button"
          disabled={!canPreviousPage}
          onClick={() => onPageIndexChange(pageIndex - 1)}
        >
          {t('pagination.previous', { defaultValue: 'Previous' })}
        </Button>
        <Button
          type="button"
          disabled={!canNextPage}
          onClick={() => onPageIndexChange(pageIndex + 1)}
        >
          {t('pagination.next', { defaultValue: 'Next' })}
        </Button>
        <label htmlFor={pageSizeId}>
          {t('pagination.rowsPerPage', { defaultValue: 'Rows per page' })}
        </label>
        <select
          id={pageSizeId}
          value={pageSize}
          onChange={(event) => {
            const nextPageSize = ADMIN_TABLE_PAGE_SIZES.find(
              (allowedSize) => allowedSize === Number(event.currentTarget.value),
            );
            if (nextPageSize) {
              onPageSizeChange(nextPageSize);
            }
          }}
        >
          {ADMIN_TABLE_PAGE_SIZES.map((allowedSize) => (
            <option key={allowedSize} value={allowedSize}>
              {allowedSize}
            </option>
          ))}
        </select>
      </div>
    </footer>
  );
};

export default AdminDataTablePagination;
