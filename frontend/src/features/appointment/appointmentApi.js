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
  useGetPatientAppointmentsQuery,
  useGetDoctorAppointmentsQuery,
  useUpdateAppointmentStatusMutation,
  useGetBookedSlotsQuery,
} = appointmentApi;
