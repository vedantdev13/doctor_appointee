import { apiSlice } from '../api/apiSlice';

export const doctorApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getDoctors: builder.query({
      query: (params) => ({
        url: '/doctors',
        params, // passes page, search, specialization, etc as query string
      }),
      providesTags: ['Doctor'],
    }),
    getDoctorById: builder.query({
      query: (id) => `/doctors/${id}`,
      providesTags: (result, error, id) => [{ type: 'Doctor', id }],
    }),
    createDoctorProfile: builder.mutation({
      query: (profileData) => ({
        url: '/doctors/profile',
        method: 'POST',
        body: profileData,
      }),
      invalidatesTags: ['Doctor'],
    }),
    updateDoctorProfile: builder.mutation({
      query: (profileData) => ({
        url: '/doctors/profile',
        method: 'PUT',
        body: profileData,
      }),
      invalidatesTags: ['Doctor'],
    }),
    getMyDoctorProfile: builder.query({
      query: () => '/doctors/me/profile',
      providesTags: ['Doctor'],
    }),
    toggleAutoPay: builder.mutation({
      query: (body) => ({
        url: '/doctors/autopay',
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Doctor'],
    }),
  }),
});

export const {
  useGetDoctorsQuery,
  useGetDoctorByIdQuery,
  useCreateDoctorProfileMutation,
  useUpdateDoctorProfileMutation,
  useGetMyDoctorProfileQuery,
  useToggleAutoPayMutation,
} = doctorApi;
