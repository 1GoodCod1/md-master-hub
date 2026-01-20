import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { router } from '@/app/router';
import { useAppSelector } from '@/app/hooks';
import { selectIsAuthed } from '@/features/auth/selectors';
import { useAuthMeQuery } from '@/features/auth/authApi';
import { store } from '@/app/store';
import { connectSocket, disconnectSocket } from '@/services/socket';

export function App() {
  const isAuthed = useAppSelector(selectIsAuthed);

  // Используем refetchOnMountOrArgChange: false чтобы не перезапрашивать при быстром переходе
  useAuthMeQuery(undefined, { 
    skip: !isAuthed,
    refetchOnMountOrArgChange: false 
  });

  React.useEffect(() => {
    if (isAuthed) connectSocket(store);
    else disconnectSocket();
  }, [isAuthed]);

  return <RouterProvider router={router} future={{ v7_startTransition: true }} />;
}
