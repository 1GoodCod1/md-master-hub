import { api } from '@/services/api';
import { FileDto } from '@/types';

export type MyPhotosResponse = {
  avatarFileId: string | null;
  items: FileDto[];
};

export const masterPhotosApi = api.injectEndpoints({
  endpoints: (build) => ({
    mastersMyPhotos: build.query<MyPhotosResponse, void>({
      query: () => ({ url: '/masters/photos/me', method: 'GET' }),
      providesTags: ['Files', 'Master'],
      transformResponse: (raw: any) => {
        const r = raw?.data ?? raw;
        return {
          avatarFileId: r?.avatarFileId ?? null,
          items: Array.isArray(r?.items) ? r.items : [],
        };
      },
    }),

    mastersPhotosById: build.query<MyPhotosResponse, { id: string; limit?: number }>({
      query: ({ id, limit }) => ({ url: `/masters/${id}/photos`, method: 'GET', params: { limit } }),
      transformResponse: (raw: any) => {
        const r = raw?.data ?? raw;
        const items = Array.isArray(r?.items) ? r.items : [];
        return {
          avatarFileId: r?.avatarFileId ?? null,
          items: items.map((x: any) => ({ ...x, path: x.path ?? x.url ?? null })),
        };
      },
    }),

    mastersSetAvatar: build.mutation<any, { fileId: string }>( {
      query: (body) => ({ url: '/masters/avatar/me', method: 'PATCH', data: body }),
      invalidatesTags: ['Master', 'Me', 'Files'],
    }),

    mastersRemovePhoto: build.mutation<any, { fileId: string }>({
      query: ({ fileId }) => ({ url: `/masters/photos/${fileId}`, method: 'DELETE' }),
      invalidatesTags: ['Master', 'Files'],
    }),
  }),
});

export const {
  useMastersMyPhotosQuery,
  useMastersPhotosByIdQuery,
  useMastersSetAvatarMutation,
  useMastersRemovePhotoMutation,
} = masterPhotosApi;
