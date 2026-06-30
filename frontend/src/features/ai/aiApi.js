import { apiSlice } from '../api/apiSlice';

export const aiApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getChatHistory: builder.query({
      query: () => '/ai/history',
      providesTags: ['Chat'],
    }),
    chatWithAi: builder.mutation({
      query: (message) => ({
        url: '/ai/chat',
        method: 'POST',
        body: { message },
      }),
      invalidatesTags: ['Chat'],
    }),
    clearChatHistory: builder.mutation({
      query: () => ({
        url: '/ai/history',
        method: 'DELETE',
      }),
      invalidatesTags: ['Chat'],
    }),
  }),
});

export const {
  useGetChatHistoryQuery,
  useChatWithAiMutation,
  useClearChatHistoryMutation,
} = aiApi;
