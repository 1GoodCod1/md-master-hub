import { api } from '@/services/api';

export const filesApi = api.injectEndpoints({
  endpoints: (build) => ({
    filesUpload: build.mutation<any, { file: File }>({
      query: ({ file }) => {
        const fd = new FormData();
        fd.append('file', file);
        return { 
          url: '/files/upload', 
          method: 'POST', 
          data: fd,
        };
      },
      invalidatesTags: ['Files', 'Me'],
    }),
    filesUploadMany: build.mutation<any, { files: File[] }>({
      query: ({ files }) => {
        const fd = new FormData();
        files.forEach((f) => fd.append('files', f));
        return { 
          url: '/files/upload-many', 
          method: 'POST', 
          data: fd,
        };
      },
      invalidatesTags: ['Files'],
    }),
  }),
});

export const { useFilesUploadMutation, useFilesUploadManyMutation } = filesApi;
