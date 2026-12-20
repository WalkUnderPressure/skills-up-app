import safeJsonParse from '~/shared/lib/helpers/safeJsonParse';
import { LS_USER_DATA } from '~/shared/constants/localStorage';
import { User } from '~/entities/User';

export const getUserDataFromLS = () => {
  return safeJsonParse<User>(localStorage.getItem(LS_USER_DATA));
};
