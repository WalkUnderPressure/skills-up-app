// Load before another code
import '~/shared/config/i18n';

import { ToggleFeatures, useUserIsInitialized } from '~/entities/User';
import AppPageLoader from '~/widgets/PageLoader/ui/AppPageLoader';
import AppDeprecated from './components/AppDeprecated';
import AppRedesigned from './components/AppRedesigned';
import useInitUser from '~/app/lib/useInitUser';
import './styles/index.scss';

const App = () => {
  const isUserInitialized = useUserIsInitialized();

  useInitUser();

  if (!isUserInitialized) {
    return <AppPageLoader />;
  }

  return <ToggleFeatures feature="redesign" on={<AppRedesigned />} off={<AppDeprecated />} />;
};

export default App;
