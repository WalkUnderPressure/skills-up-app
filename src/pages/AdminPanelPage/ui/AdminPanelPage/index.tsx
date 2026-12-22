import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { memo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import classNames from '~/shared/lib/classNames';
import { Page } from '~/widgets/Page';
import { AppLink } from '~/shared/ui/redesigned/AppLink';
import {
  getRouteAdminPanel,
  getRouteAdminPanelPosts,
  getRouteAdminPanelUsers,
} from '~/shared/constants/appRoutes';
import UsersIcon from '~/shared/assets/icons/profile.svg';
import PostsIcon from '~/shared/assets/icons/article.svg';
import BackIcon from '~/shared/assets/icons/arrow-right-line.svg';
import AdminPanelPostsTable from '../AdminPanelPostsTable';
import AdminPanelUsersTable from '../AdminPanelUsersTable';
import cls from './AdminPanelPage.module.scss';

export const AdminPanelPageDataTestId = 'AdminPanelPageDataTestId';

type AdminPanelPageProps = {
  table?: 'users' | 'posts';
} & PropsWithClassName;

const AdminPanelPage = memo((props: AdminPanelPageProps) => {
  const { className, table } = props;
  const { t } = useTranslation('pages.admin-panel');
  const [queryClient] = useState(() => new QueryClient());
  const pageTitle =
    table === 'users'
      ? t('views.users', { defaultValue: 'Users' })
      : table === 'posts'
        ? t('views.posts', { defaultValue: 'Posts' })
        : t('pageTitle', { defaultValue: 'Admin panel' });

  return (
    <QueryClientProvider client={queryClient}>
      <Page
        className={classNames(cls['admin-panel-page'], {}, [className])}
        data-testid={AdminPanelPageDataTestId}
      >
        <div className={cls['admin-panel-content']}>
          {table ? (
            <header className={cls['page-heading']}>
              <AppLink to={getRouteAdminPanel()} className={cls['back-link']}>
                <BackIcon className={cls['back-icon']} aria-hidden="true" />
                {t('pageTitle', { defaultValue: 'Admin panel' })}
              </AppLink>
              <div>
                <p className={cls.eyebrow}>
                  {t('pageEyebrow', { defaultValue: 'Administration' })}
                </p>
                <h1>{pageTitle}</h1>
                <p className={cls['page-description']}>
                  {table === 'users'
                    ? t('descriptions.users', {
                        defaultValue: 'Review accounts, roles, and registration dates.',
                      })
                    : t('descriptions.posts', {
                        defaultValue: 'Review publication status, authors, and engagement.',
                      })}
                </p>
              </div>
            </header>
          ) : (
            <>
              <header className={cls['page-heading']}>
                <p className={cls.eyebrow}>
                  {t('pageEyebrow', { defaultValue: 'Administration' })}
                </p>
                <h1>{pageTitle}</h1>
                <p className={cls['page-description']}>
                  {t('pageDescription', {
                    defaultValue: 'Manage your community and keep content running smoothly.',
                  })}
                </p>
              </header>
              <nav
                className={cls['admin-panel-links']}
                aria-label={t('views.label', { defaultValue: 'Admin tables' })}
              >
                <AppLink to={getRouteAdminPanelUsers()} className={cls['dashboard-card']}>
                  <span className={cls['card-icon']}>
                    <UsersIcon aria-hidden="true" />
                  </span>
                  <span className={cls['card-copy']}>
                    <span className={cls['card-title']}>
                      {t('views.users', { defaultValue: 'Users' })}
                    </span>
                    <span className={cls['card-description']}>
                      {t('descriptions.users', {
                        defaultValue: 'Review accounts, roles, and registration dates.',
                      })}
                    </span>
                  </span>
                  <span className={cls['card-arrow']} aria-hidden="true">
                    →
                  </span>
                </AppLink>
                <AppLink to={getRouteAdminPanelPosts()} className={cls['dashboard-card']}>
                  <span className={cls['card-icon']}>
                    <PostsIcon aria-hidden="true" />
                  </span>
                  <span className={cls['card-copy']}>
                    <span className={cls['card-title']}>
                      {t('views.posts', { defaultValue: 'Posts' })}
                    </span>
                    <span className={cls['card-description']}>
                      {t('descriptions.posts', {
                        defaultValue: 'Review publication status, authors, and engagement.',
                      })}
                    </span>
                  </span>
                  <span className={cls['card-arrow']} aria-hidden="true">
                    →
                  </span>
                </AppLink>
              </nav>
            </>
          )}
          {table === 'users' && <AdminPanelUsersTable />}
          {table === 'posts' && <AdminPanelPostsTable />}
        </div>
      </Page>
    </QueryClientProvider>
  );
});

export default AdminPanelPage;
