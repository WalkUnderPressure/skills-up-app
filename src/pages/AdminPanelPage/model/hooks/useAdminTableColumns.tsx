import { useMemo } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { useTranslation } from 'react-i18next';

import type { AdminPostRow, AdminUserRow } from '../types/adminDashboard';
import type { AdminTableColumnMeta } from '../../ui/AdminDataTable/types';

export const useAdminUserColumns = (): ColumnDef<AdminUserRow, unknown>[] => {
  const { t } = useTranslation('pages.admin-panel');

  return useMemo(
    () => [
      {
        accessorKey: 'id',
        header: t('columns.id', { defaultValue: 'ID' }),
        meta: {
          admin: {
            headerLabel: t('columns.id', { defaultValue: 'ID' }),
            width: 180,
            alignment: 'left',
          } satisfies AdminTableColumnMeta,
        },
      },
      {
        accessorKey: 'username',
        header: t('columns.username', { defaultValue: 'Username' }),
        meta: {
          admin: {
            headerLabel: t('columns.username', { defaultValue: 'Username' }),
            width: 220,
          } satisfies AdminTableColumnMeta,
        },
      },
      {
        accessorFn: (user) => user.roles.join(', '),
        id: 'roles',
        header: t('columns.roles', { defaultValue: 'Roles' }),
        meta: {
          admin: {
            headerLabel: t('columns.roles', { defaultValue: 'Roles' }),
            filterType: 'select',
            filterKey: 'role',
            filterOptions: [
              { label: t('roles.admin', { defaultValue: 'Admin' }), value: 'ADMIN' },
              { label: t('roles.user', { defaultValue: 'User' }), value: 'USER' },
              { label: t('roles.guest', { defaultValue: 'Guest' }), value: 'GUEST' },
            ],
            width: 150,
          } satisfies AdminTableColumnMeta,
        },
      },
      {
        accessorKey: 'createdAt',
        header: t('columns.createdAt', { defaultValue: 'Created at' }),
        cell: ({ getValue }) => new Date(getValue<number>()).toLocaleString(),
        meta: {
          admin: {
            headerLabel: t('columns.createdAt', { defaultValue: 'Created at' }),
            filterType: 'dateRange',
            fromFilterKey: 'createdFrom',
            toFilterKey: 'createdTo',
            width: 240,
          } satisfies AdminTableColumnMeta,
        },
      },
    ],
    [t],
  );
};

export const useAdminPostColumns = (): ColumnDef<AdminPostRow, unknown>[] => {
  const { t } = useTranslation('pages.admin-panel');

  return useMemo(
    () => [
      {
        accessorKey: 'id',
        header: t('columns.id', { defaultValue: 'ID' }),
        meta: {
          admin: {
            headerLabel: t('columns.id', { defaultValue: 'ID' }),
            width: 180,
          } satisfies AdminTableColumnMeta,
        },
      },
      {
        accessorKey: 'title',
        header: t('columns.title', { defaultValue: 'Title' }),
        meta: {
          admin: {
            headerLabel: t('columns.title', { defaultValue: 'Title' }),
            width: 240,
          } satisfies AdminTableColumnMeta,
        },
      },
      {
        accessorKey: 'subtitle',
        header: t('columns.subtitle', { defaultValue: 'Subtitle' }),
        meta: {
          admin: {
            headerLabel: t('columns.subtitle', { defaultValue: 'Subtitle' }),
            width: 260,
          } satisfies AdminTableColumnMeta,
        },
      },
      {
        accessorKey: 'published',
        header: t('columns.status', { defaultValue: 'Status' }),
        cell: ({ getValue }) =>
          getValue<boolean>()
            ? t('status.published', { defaultValue: 'Published' })
            : t('status.draft', { defaultValue: 'Draft' }),
        meta: {
          admin: {
            headerLabel: t('columns.status', { defaultValue: 'Status' }),
            filterType: 'select',
            filterKey: 'status',
            filterOptions: [
              {
                label: t('status.published', { defaultValue: 'Published' }),
                value: 'published',
              },
              { label: t('status.draft', { defaultValue: 'Draft' }), value: 'draft' },
            ],
            width: 140,
          } satisfies AdminTableColumnMeta,
        },
      },
      {
        accessorKey: 'createdAt',
        header: t('columns.createdAt', { defaultValue: 'Created at' }),
        cell: ({ getValue }) => new Date(getValue<number>()).toLocaleString(),
        meta: {
          admin: {
            headerLabel: t('columns.createdAt', { defaultValue: 'Created at' }),
            filterType: 'dateRange',
            fromFilterKey: 'createdFrom',
            toFilterKey: 'createdTo',
            width: 240,
          } satisfies AdminTableColumnMeta,
        },
      },
      {
        accessorKey: 'views',
        header: t('columns.views', { defaultValue: 'Views' }),
        meta: {
          admin: {
            headerLabel: t('columns.views', { defaultValue: 'Views' }),
            alignment: 'right',
            width: 100,
          } satisfies AdminTableColumnMeta,
        },
      },
      {
        accessorKey: 'authorId',
        header: t('columns.authorId', { defaultValue: 'Author ID' }),
        meta: {
          admin: {
            headerLabel: t('columns.authorId', { defaultValue: 'Author ID' }),
            filterType: 'text',
            width: 220,
          } satisfies AdminTableColumnMeta,
        },
      },
      {
        accessorFn: (post) =>
          post.author?.username ?? t('authorUnavailable', { defaultValue: 'Unavailable' }),
        id: 'author',
        header: t('columns.author', { defaultValue: 'Author' }),
        enableSorting: false,
        meta: {
          admin: {
            headerLabel: t('columns.author', { defaultValue: 'Author' }),
            width: 200,
          } satisfies AdminTableColumnMeta,
        },
      },
    ],
    [t],
  );
};
