import { useEffect } from 'react';

// Load before another code
import '~/shared/config/i18n';

import { ToggleFeatures, useUserIsInitialized, useGetUserData } from '~/entities/User';
import useUserLangOnInit from '~/shared/lib/i18n/useUserLangOnInit';
import AppPageLoader from '~/widgets/PageLoader/ui/AppPageLoader';
import AppDeprecated from './components/AppDeprecated';
import AppRedesigned from './components/AppRedesigned';
import './styles/index.scss';

const App = () => {
  const isUserInitialized = useUserIsInitialized();

  const getUserData = useGetUserData();

  useUserLangOnInit();

  useEffect(() => {
    getUserData();
  }, [getUserData]);

  if (!isUserInitialized) {
    return <AppPageLoader />;
  }

  return <ToggleFeatures feature="redesign" on={<AppRedesigned />} off={<AppDeprecated />} />;
};

export default App;
