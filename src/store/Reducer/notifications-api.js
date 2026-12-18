import { createApi } from '@reduxjs/toolkit/query/react';

import { API_ROUTES } from '../apiRoutes';
import { createCustomFetchBaseQuery } from '../baseQuery';

const notificationsTag = 'Notifications';
const invalidateOnSuccess = (_result, error) => (error ? [] : [notificationsTag]);

export const notificationsApi = createApi({
  reducerPath: 'notificationsApi',
  baseQuery: createCustomFetchBaseQuery(),
  tagTypes: [notificationsTag],
  endpoints: (builder) => ({
    getNotifications: builder.infiniteQuery({
      infiniteQueryOptions: {
        initialPageParam: 1,
        getNextPageParam: (lastPage, _pages, lastPageParam) => {
          const page = lastPage.meta?.currentPage ?? lastPageParam;
          return page < lastPage.meta?.totalPages ? Number(page) + 1 : undefined;
        },
      },
      query: ({ pageParam }) => ({
        url: API_ROUTES.NOTIFICATIONS.LIST,
        params: { page: pageParam, limit: 30 },
      }),
      extraOptions: { disableToast: true },
      providesTags: [notificationsTag],
    }),
    markNotificationRead: builder.mutation({
      query: (id) => ({ url: API_ROUTES.NOTIFICATIONS.READ(id), method: 'PUT' }),
      invalidatesTags: invalidateOnSuccess,
    }),
    markAllNotificationsRead: builder.mutation({
      query: () => ({ url: API_ROUTES.NOTIFICATIONS.READ_ALL, method: 'PUT' }),
      invalidatesTags: invalidateOnSuccess,
    }),
  }),
});

export const {
  useGetNotificationsInfiniteQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
} = notificationsApi;
