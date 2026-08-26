import axios from 'axios';

import { LS_JWT_ACCESS_TOKEN } from '~/shared/constants/localStorage';
import safeJsonParse from '~/shared/lib/helpers/safeJsonParse';
import { createAuthHeader } from '~/shared/api/common';

const $api = axios.create({
  baseURL: __API_URL__,
});

if (__PROJECT__ === 'app') {
  $api.interceptors.request.use(
    (config) => {
      const authToken = safeJsonParse<string>(localStorage.getItem(LS_JWT_ACCESS_TOKEN)) || '';

      if (authToken) {
        const authHeader = createAuthHeader(authToken);
        config.headers.setAuthorization(authHeader.Authorization);
      }

      return config;
    },
    (error) => {
      return Promise.reject(error);
    },
  );
}

export default $api;
