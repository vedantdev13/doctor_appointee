import { apiSlice } from '../api/apiSlice';

export const reviewApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    submitReview: builder.mutation({
      query: (reviewData) => ({
        url: '/reviews',
        method: 'POST',
        body: reviewData,
      }),
      invalidatesTags: ['Review', 'Doctor'], // Invalidate Doctor to refresh average rating
    }),
    getDoctorReviews: builder.query({
      query: (doctorId) => `/reviews/doctor/${doctorId}`,
      providesTags: ['Review'],
    }),
    getPatientReviews: builder.query({
      query: () => '/reviews/patient',
      providesTags: ['Review'],
    }),
  }),
});

export const {
  useSubmitReviewMutation,
  useGetDoctorReviewsQuery,
  useGetPatientReviewsQuery,
} = reviewApi;
