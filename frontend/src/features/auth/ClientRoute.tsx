import { Box, CircularProgress, Fade } from '@mui/material';
import { Navigate, Outlet } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks';
import { selectIsAuthed, selectRestoring, selectRole } from '@/features/auth/selectors';
import { useAuthMeQuery } from '@/features/auth/authApi';

const LoadingSpinner = () => (
  <Box sx={{ 
    display: 'flex', 
    justifyContent: 'center', 
    alignItems: 'center', 
    minHeight: '100vh',
    bgcolor: 'background.default',
    transition: 'background-color 0.3s ease'
  }}>
    <CircularProgress />
  </Box>
);

export function ClientRoute() {
  const isAuthed = useAppSelector(selectIsAuthed);
  const role = useAppSelector(selectRole);
  const restoring = useAppSelector(selectRestoring);
  useAuthMeQuery(undefined, { skip: !isAuthed });

  if (restoring) return <LoadingSpinner />;
  if (!isAuthed) return <Navigate to="/login" replace />;
  if (!role) return <LoadingSpinner />;

  if (role === 'CLIENT') {
    return (
      <Fade in timeout={200}>
        <Box>
          <Outlet />
        </Box>
      </Fade>
    );
  }
  if (role === 'MASTER') return <Navigate to="/dashboard" replace />;
  if (role === 'ADMIN') return <Navigate to="/admin" replace />;
  
  return <Navigate to="/" replace />;
}
