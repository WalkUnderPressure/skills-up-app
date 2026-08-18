import { ReactElement } from 'react';

import { useRouteChange } from '~/shared/lib/router/useRouteChange';
import { AppRoutes } from '~/shared/constants/appRoutes';
import { ScrollToolbar } from '~/widgets/ScrollToolbar';

export function useAppToolbar() {
  const appRoute = useRouteChange();

  const toolbarByAppRoute: PartialRecord<AppRoutes, ReactElement> = {
    [AppRoutes.BLOG]: <ScrollToolbar />,
    [AppRoutes.POST]: <ScrollToolbar />,
  };

  return toolbarByAppRoute[appRoute];
}
