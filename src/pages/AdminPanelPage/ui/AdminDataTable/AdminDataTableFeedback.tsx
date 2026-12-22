import { useTranslation } from 'react-i18next';

import { Button } from '~/shared/ui/redesigned/Button';
import cls from './AdminDataTable.module.scss';

type AdminDataTableFeedbackProps = {
  isFetching: boolean;
  error?: Error | null;
  isOutOfRange: boolean;
  lastPageIndex: number;
  onGoToLastPage: (pageIndex: number) => void;
  onRetry: () => void;
};

const AdminDataTableFeedback = (props: AdminDataTableFeedbackProps) => {
  const { isFetching, error, isOutOfRange, lastPageIndex, onGoToLastPage, onRetry } = props;
  const { t } = useTranslation('pages.admin-panel');

  return (
    <div aria-live="polite" className={cls['table-status']}>
      {isFetching && <span>{t('status.updating', { defaultValue: 'Updating results…' })}</span>}
      {isOutOfRange && (
        <div className={cls['out-of-range']} role="status">
          <span>
            {t('status.outOfRange', {
              defaultValue: 'This page is beyond the last page of results.',
            })}
          </span>
          <Button type="button" onClick={() => onGoToLastPage(lastPageIndex)}>
            {t('status.goToLastPage', { defaultValue: 'Go to last page' })}
          </Button>
        </div>
      )}
      {error && (
        <div className={cls['error-message']} role="alert">
          <span>
            {t('status.error', {
              defaultValue: 'Unable to load table data: {{message}}',
              message: error.message || t('status.unknownError', { defaultValue: 'Unknown error' }),
            })}
          </span>
          <Button type="button" onClick={onRetry}>
            {t('status.retry', { defaultValue: 'Retry' })}
          </Button>
        </div>
      )}
    </div>
  );
};

export default AdminDataTableFeedback;
