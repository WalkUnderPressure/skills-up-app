import { useUserAuthData } from '~/entities/User';
import { useProfileData } from '../../model/selectors/getProfileData';

function useIsCanEditProfile() {
  const userAuthData = useUserAuthData();
  const profileData = useProfileData();

  const isCanEditProfile = userAuthData?.id === profileData?.userId;

  return isCanEditProfile;
}

export default useIsCanEditProfile;
