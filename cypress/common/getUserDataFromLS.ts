import safeJsonParse from '~/shared/lib/helpers/safeJsonParse';
import { LS_JWT_ACCESS_TOKEN } from '~/shared/constants/localStorage';
import { User } from '~/entities/User';

export const getUserDataFromLS = () => {
  return safeJsonParse<User>(localStorage.getItem(LS_JWT_ACCESS_TOKEN));
};
