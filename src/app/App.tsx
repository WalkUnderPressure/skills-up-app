import { useEffect } from 'react';

// Load before another code
import '~/shared/config/i18n';

import { useUserActions, useUserIsInitialized, ToggleFeatures } from '~/entities/User';
import useUserLangOnInit from '~/shared/lib/i18n/useUserLangOnInit';
import AppDeprecated from './components/AppDeprecated';
import AppRedesigned from './components/AppRedesigned';
import './styles/index.scss';

const App = () => {
  const { initAuthData } = useUserActions();
  const isUserInitialized = useUserIsInitialized();

  useUserLangOnInit();

  useEffect(() => {
    initAuthData();
  }, [initAuthData]);

  if (!isUserInitialized) {
    return null;
  }

  return <ToggleFeatures feature="redesign" on={<AppRedesigned />} off={<AppDeprecated />} />;
};

export default App;
