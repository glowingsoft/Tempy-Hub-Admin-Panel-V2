import { createApi } from "@reduxjs/toolkit/query/react";
import { API_ROUTES } from '../apiRoutes';
import { createCustomFetchBaseQuery } from "../baseQuery";

// ----------------------------------------------------------------------
// Auth API
//
// GET /app/users/profile
//   response:
//   {
//     "data": {
//       "basicInfo": {
//         "name": "string",
//         "email": "string",
//         "phoneNumber": "string" | null,
//         "profileIcon": "string" | null
//       }
//     }
//   }
//
// PUT /app/users/profile
//   request: { "name": "string", "profileIcon": "uploaded S3 object key" }
//   response: updated user profile in the GET response shape
//
// POST /auth/login
//   request:
//   {
//     "email": "superadmin@tempyhub.com",
//     "password": "...",
//     "deviceId": "<FCM registration token or browser ID>",
//     "deviceType": "desktop",
//     "timezone": "Asia/Karachi"
//   }
//   response:
//   {
//     "message": "Login success",
//     "data": {
//       "basicInfo": { ... },
//       "accountState": { ... },
//       "token": "JWT_TOKEN",
//       "access": { ... }
//     }
//   }
// ----------------------------------------------------------------------

const ADMIN_ACCESS_TOKEN =
  import.meta.env.VITE_ADMIN_ACCESS_TOKEN;

export const authApi = createApi({
  reducerPath: "auth",
  baseQuery: createCustomFetchBaseQuery(),
  tagTypes: ['profile', 'Me'],
  endpoints: (builder) => ({
    getMe: builder.query({
      query: () => ({
        url: API_ROUTES.AUTH.ME,
        method: 'GET',
      }),
      extraOptions: { disableToast: true },
      transformResponse: (res) => res?.data ?? res,
      providesTags: ['Me'],
    }),

    getUserProfile: builder.query({
      query: () => ({
        url: API_ROUTES.APP_USER_PROFILE,
        method: "GET",
      }),
      transformResponse: (res) => res?.data ?? res,
      providesTags: ['profile'],
    }),

    updateUserProfile: builder.mutation({
      query: (body) => ({
        url: API_ROUTES.APP_USER_PROFILE,
        method: "PUT",
        body,
      }),
      transformResponse: (res) => res?.data ?? res,
      invalidatesTags: ['profile'],
    }),

    login: builder.mutation({
      query: (loginData) => ({
        url: API_ROUTES.AUTH.LOGIN,
        method: "POST",
        body: loginData,
      }),
      extraOptions: { disableToast: true },
      transformResponse: (res) => res?.data ?? res,
    }),

    adminLogin: builder.mutation({
      query: (loginData) => ({
        url: API_ROUTES.AUTH.LOGIN,
        method: "POST",
        body: loginData,
        ...(ADMIN_ACCESS_TOKEN ? { headers: { 'x-admin-access-token': ADMIN_ACCESS_TOKEN } } : {}),
      }),
      extraOptions: { disableToast: true },
      transformResponse: (res) => res?.data ?? res,
    }),

    // Get invitation details by inviteToken (GET /auth/invitations/:token)
    getInvitationByToken: builder.query({
      query: (token) => ({
        url: API_ROUTES.AUTH.INVITATION_BY_TOKEN(token),
        method: "GET",
      }),
      transformResponse: (res) => res?.data ?? res,
      providesTags: (result, error, token) => [{ type: 'Invitation', id: token }],
    }),

    // Accept invitation and set password (POST /auth/invitations/:token/accept)
    acceptInvitation: builder.mutation({
      query: ({ token, ...body }) => ({
        url: API_ROUTES.AUTH.ACCEPT_INVITATION(token),
        method: "POST",
        body,
      }),
      transformResponse: (res) => res?.data ?? res,
    }),

    // Get visitor account invitation details by token (GET /auth/visitor-account-invitations/:token)
    //   response: { name, email, organizationName, expiresAt, ... }
    getVisitorAccountInvitationByToken: builder.query({
      query: (token) => ({
        url: API_ROUTES.AUTH.VISITOR_ACCOUNT_INVITATION_BY_TOKEN(token),
        method: "GET",
      }),
      transformResponse: (res) => res?.data ?? res,
    }),

    // Accept visitor account invitation and set password
    // (POST /auth/visitor-account-invitations/:token/accept, body { name, password })
    acceptVisitorAccountInvitation: builder.mutation({
      query: ({ token, ...body }) => ({
        url: API_ROUTES.AUTH.ACCEPT_VISITOR_ACCOUNT_INVITATION(token),
        method: "POST",
        body,
      }),
      transformResponse: (res) => res?.data ?? res,
    }),

    // Get family invitation details by inviteToken (GET /auth/family-invitations/:token)
    getFamilyInvitationByToken: builder.query({
      query: (token) => ({
        url: API_ROUTES.AUTH.FAMILY_INVITATION_BY_TOKEN(token),
        method: "GET",
      }),
      transformResponse: (res) => res?.data ?? res,
      providesTags: (result, error, token) => [{ type: 'FamilyInvitation', id: token }],
    }),

    // Accept family invitation and set password (POST /auth/family-invitations/:token/accept)
    acceptFamilyInvitation: builder.mutation({
      query: ({ token, ...body }) => ({
        url: API_ROUTES.AUTH.ACCEPT_FAMILY_INVITATION(token),
        method: "POST",
        body,
      }),
      transformResponse: (res) => res?.data ?? res,
    }),

    resendOtpEmail: builder.mutation({
      query: ({ email }) => ({
        url: API_ROUTES.AUTH.RESEND_OTP_EMAIL,
        method: "POST",
        body: { email },
      }),
      transformResponse: (res) => res?.data ?? res,
    }),

    verifyOtpEmail: builder.mutation({
      query: ({ email, otp }) => ({
        url: API_ROUTES.AUTH.VERIFY_OTP_EMAIL,
        method: "POST",
        body: { email, otp },
      }),
      transformResponse: (res) => res?.data ?? res,
    }),

    resetPassword: builder.mutation({
      query: ({ email, newPassword, resetToken }) => ({
        url: API_ROUTES.AUTH.RESET_PASSWORD,
        method: "POST",
        body: { email, newPassword, resetToken },
      }),
      transformResponse: (res) => res?.data ?? res,
    }),

    changePassword: builder.mutation({
      query: ({ oldPassword, newPassword }) => ({
        url: API_ROUTES.AUTH.CHANGE_PASSWORD,
        method: "POST",
        body: { oldPassword, newPassword },
      }),
      transformResponse: (res) => res?.data ?? res,
    }),
  }),
});

export const {
  useGetMeQuery,
  useLazyGetMeQuery,
  useGetUserProfileQuery,
  useUpdateUserProfileMutation,
  useLoginMutation,
  useAdminLoginMutation,
  useGetInvitationByTokenQuery,
  useAcceptInvitationMutation,
  useGetVisitorAccountInvitationByTokenQuery,
  useAcceptVisitorAccountInvitationMutation,
  useGetFamilyInvitationByTokenQuery,
  useAcceptFamilyInvitationMutation,
  useResendOtpEmailMutation,
  useVerifyOtpEmailMutation,
  useResetPasswordMutation,
  useChangePasswordMutation,
} = authApi;
