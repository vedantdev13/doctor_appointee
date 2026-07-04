import { apiSlice } from '../api/apiSlice';

export const adminApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardStats: builder.query({
      query: () => '/admin/dashboard',
      providesTags: ['Admin'],
    }),
    getAdminDoctors: builder.query({
      query: (params) => ({
        url: '/admin/doctors',
        params,
      }),
      providesTags: ['Admin', 'Doctor'],
    }),
    approveDoctor: builder.mutation({
      query: (id) => ({
        url: `/admin/doctors/${id}/approve`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Admin', 'Doctor'],
    }),
    rejectDoctor: builder.mutation({
      query: (id) => ({
        url: `/admin/doctors/${id}/reject`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Admin', 'Doctor'],
    }),
    suspendDoctor: builder.mutation({
      query: (id) => ({
        url: `/admin/doctors/${id}/suspend`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Admin', 'Doctor'],
    }),
    reactivateDoctor: builder.mutation({
      query: (id) => ({
        url: `/admin/doctors/${id}/reactivate`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Admin', 'Doctor'],
    }),
    removeDoctor: builder.mutation({
      query: (id) => ({
        url: `/admin/doctors/${id}/remove`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Admin', 'Doctor'],
    }),
    updateDoctorAdmin: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/admin/doctors/${id}/profile`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Admin', 'Doctor'],
    }),
    getAdminPatients: builder.query({
      query: (params) => ({
        url: '/admin/patients',
        params,
      }),
      providesTags: ['Admin', 'User'],
    }),
    suspendUser: builder.mutation({
      query: (id) => ({
        url: `/admin/users/${id}/suspend`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Admin', 'User'],
    }),
    reactivateUser: builder.mutation({
      query: (id) => ({
        url: `/admin/users/${id}/reactivate`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Admin', 'User'],
    }),
    getAdminAppointments: builder.query({
      query: (params) => ({
        url: '/admin/appointments',
        params,
      }),
      providesTags: ['Admin', 'Appointment'],
    }),
  }),
});

export const {
  useGetDashboardStatsQuery,
  useGetAdminDoctorsQuery,
  useApproveDoctorMutation,
  useRejectDoctorMutation,
  useSuspendDoctorMutation,
  useReactivateDoctorMutation,
  useRemoveDoctorMutation,
  useUpdateDoctorAdminMutation,
  useGetAdminPatientsQuery,
  useSuspendUserMutation,
  useReactivateUserMutation,
  useGetAdminAppointmentsQuery,
} = adminApi;
