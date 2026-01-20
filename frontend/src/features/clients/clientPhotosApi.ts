import { api } from '@/services/api';
import { FileDto } from '@/types';

export type MyPhotosResponse = {
  avatarFileId: string | null;
  items: FileDto[];
};

export const clientPhotosApi = api.injectEndpoints({
  endpoints: (build) => ({
    clientsMyPhotos: build.query<MyPhotosResponse, void>({
      query: () => ({ url: '/users/me/photos', method: 'GET' }),
      providesTags: ['Files', 'Me'],
      transformResponse: (raw: any) => {
        const r = raw?.data ?? raw;
        return {
          avatarFileId: r?.avatarFileId ?? null,
          items: Array.isArray(r?.items) ? r.items : [],
        };
      },
    }),

    clientsRemovePhoto: build.mutation<any, { fileId: string }>({
      query: ({ fileId }) => ({ url: `/users/me/photos/${fileId}`, method: 'DELETE' }),
      invalidatesTags: ['Me', 'Files'],
    }),
  }),
});

export const {
  useClientsMyPhotosQuery,
  useClientsRemovePhotoMutation,
} = clientPhotosApi;
