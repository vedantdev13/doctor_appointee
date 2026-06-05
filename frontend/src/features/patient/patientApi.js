import { apiSlice } from '../api/apiSlice';

export const patientApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getMyPatientProfile: builder.query({
      query: () => '/patients/me/profile',
      providesTags: ['Patient'],
    }),
    createPatientProfile: builder.mutation({
      query: (profileData) => ({
        url: '/patients/profile',
        method: 'POST',
        body: profileData,
      }),
      invalidatesTags: ['Patient'],
    }),
    updatePatientProfile: builder.mutation({
      query: (profileData) => ({
        url: '/patients/profile',
        method: 'PUT',
        body: profileData,
      }),
      invalidatesTags: ['Patient'],
    }),
  }),
});

export const {
  useGetMyPatientProfileQuery,
  useCreatePatientProfileMutation,
  useUpdatePatientProfileMutation,
} = patientApi;
