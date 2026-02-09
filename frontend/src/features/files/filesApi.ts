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
    filesUploadMany: build.mutation<
      any,
      { files: File[]; forLead?: boolean }
    >({
      query: ({ files, forLead }) => {
        const fd = new FormData();
        files.forEach((f) => fd.append('files', f));
        const url =
          forLead === true
            ? '/files/upload-many?forLead=true'
            : '/files/upload-many';
        return {
          url,
          method: 'POST',
          data: fd,
        };
      },
      invalidatesTags: ['Files'],
    }),
  }),
});

export const { useFilesUploadMutation, useFilesUploadManyMutation } = filesApi;
