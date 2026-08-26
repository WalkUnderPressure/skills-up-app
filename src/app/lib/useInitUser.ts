import { useEffect } from 'react';

import { useUserIsInitialized, useGetUserData } from '~/entities/User';
import useUserLangOnInit from '~/shared/lib/i18n/useUserLangOnInit';
import { useGetUserProfile } from '~/entities/User';

function useInitUser() {
  const isUserInitialized = useUserIsInitialized();

  const getUserData = useGetUserData();
  const getUserProfile = useGetUserProfile();

  useUserLangOnInit();

  useEffect(() => {
    getUserData();
  }, [getUserData]);

  useEffect(() => {
    if (isUserInitialized) {
      getUserProfile();
    }
  }, [isUserInitialized, getUserProfile]);
}

export default useInitUser;
