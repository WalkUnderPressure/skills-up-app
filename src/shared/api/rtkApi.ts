import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const fetchBaseQueryFetchFn = (...args: Parameters<typeof fetch>): ReturnType<typeof fetch> => {
  return typeof window === 'undefined' ? fetch(...args) : window.fetch(...args);
};

const rtkApi = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: __API_URL__,
    fetchFn: fetchBaseQueryFetchFn,
    credentials: 'include',
  }),
  endpoints: () => ({}),
});

export default rtkApi;
