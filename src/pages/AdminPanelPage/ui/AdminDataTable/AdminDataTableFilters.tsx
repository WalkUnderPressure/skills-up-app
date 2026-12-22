import type { Column, RowData } from '@tanstack/react-table';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import { Input } from '~/shared/ui/redesigned/Input';
import cls from './AdminDataTable.module.scss';

type AdminDataTableFiltersProps<TData extends RowData> = {
  columns: Column<TData, unknown>[];
  search: string;
  filters: Record<string, string>;
  onSearchChange: (search: string) => void;
  onFilterChange: (filterKey: string, value: string) => void;
};

const getDateTimeLocalValue = (value: string | undefined): string => {
  if (!value) {
    return '';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
};

const getIsoInstant = (value: string): string => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
};

const AdminDataTableFilters = <TData extends RowData>(props: AdminDataTableFiltersProps<TData>) => {
  const { columns, search, filters, onSearchChange, onFilterChange } = props;
  const { t } = useTranslation('pages.admin-panel');
  const idPrefix = useId();

  return (
    <div className={cls['table-controls']}>
      <Input
        className={cls.search}
        label={t('search', { defaultValue: 'Search' })}
        type="search"
        value={search}
        onChange={onSearchChange}
      />
      <div className={cls.filters}>
        {columns.map((column) => {
          const meta = column.columnDef.meta?.admin;
          if (!meta || !meta.filterType) {
            return null;
          }

          const filterId = `${idPrefix}-filter-${column.id}`;
          if (meta.filterType === 'text') {
            const filterKey = meta.filterKey ?? column.id;
            return (
              <Input
                key={column.id}
                label={meta.headerLabel}
                value={filters[filterKey] ?? ''}
                placeholder={meta.placeholder}
                onChange={(value) => onFilterChange(filterKey, value)}
              />
            );
          }

          if (meta.filterType === 'select') {
            const filterKey = meta.filterKey ?? column.id;
            return (
              <div className={cls['filter-control']} key={column.id}>
                <label htmlFor={filterId}>{meta.headerLabel}</label>
                <select
                  id={filterId}
                  value={filters[filterKey] ?? ''}
                  onChange={(event) => onFilterChange(filterKey, event.currentTarget.value)}
                >
                  <option value="">{t('filters.all', { defaultValue: 'All' })}</option>
                  {meta.filterOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            );
          }

          return (
            <fieldset className={cls['date-range']} key={column.id}>
              <legend>{meta.headerLabel}</legend>
              <label htmlFor={`${filterId}-from`}>
                {t('filters.from', { defaultValue: 'From' })}
              </label>
              <input
                id={`${filterId}-from`}
                type="datetime-local"
                value={getDateTimeLocalValue(filters[meta.fromFilterKey])}
                onChange={(event) =>
                  onFilterChange(meta.fromFilterKey, getIsoInstant(event.currentTarget.value))
                }
              />
              <label htmlFor={`${filterId}-to`}>{t('filters.to', { defaultValue: 'To' })}</label>
              <input
                id={`${filterId}-to`}
                type="datetime-local"
                value={getDateTimeLocalValue(filters[meta.toFilterKey])}
                onChange={(event) =>
                  onFilterChange(meta.toFilterKey, getIsoInstant(event.currentTarget.value))
                }
              />
            </fieldset>
          );
        })}
      </div>
    </div>
  );
};

export default AdminDataTableFilters;
