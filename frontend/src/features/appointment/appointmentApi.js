import { apiSlice } from '../api/apiSlice';

export const appointmentApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    bookAppointment: builder.mutation({
      query: (appointmentData) => ({
        url: '/appointments/book',
        method: 'POST',
        body: appointmentData,
      }),
      invalidatesTags: ['Appointment'],
    }),
    createRazorpayOrder: builder.mutation({
      query: (data) => ({
        url: '/payment/create-order',
        method: 'POST',
        body: data,
      }),
    }),
    verifyPayment: builder.mutation({
      query: (data) => ({
        url: '/payment/verify',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Appointment'],
    }),
    getPatientAppointments: builder.query({
      query: () => '/appointments/patient',
      providesTags: ['Appointment'],
    }),
    getDoctorAppointments: builder.query({
      query: () => '/appointments/doctor',
      providesTags: ['Appointment'],
    }),
    updateAppointmentStatus: builder.mutation({
      query: ({ id, status, cancellationReason }) => ({
        url: `/appointments/${id}/status`,
        method: 'PUT',
        body: { status, cancellationReason },
      }),
      invalidatesTags: ['Appointment'],
    }),
    getBookedSlots: builder.query({
      query: ({ doctorId, date }) => `/appointments/booked-slots?doctorId=${doctorId}&date=${date}`,
      providesTags: ['Appointment'],
    }),
  }),
});

export const {
  useBookAppointmentMutation,
  useCreateRazorpayOrderMutation,
  useVerifyPaymentMutation,
  useGetPatientAppointmentsQuery,
  useGetDoctorAppointmentsQuery,
  useUpdateAppointmentStatusMutation,
  useGetBookedSlotsQuery,
} = appointmentApi;
