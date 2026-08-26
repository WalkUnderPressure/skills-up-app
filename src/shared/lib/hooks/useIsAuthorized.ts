import { useUserAuthData } from '~/entities/User';

function useIsAuthorized() {
  const userAuthData = useUserAuthData();
  const isAuthorized = Boolean(userAuthData?.id);

  console.log('userAuthData', userAuthData);

  return isAuthorized;
}

export default useIsAuthorized;
