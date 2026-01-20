import { Navigate, Outlet, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAppSelector } from '@/app/hooks';
import { selectIsAuthed, selectRole, selectRestoring, selectPlan } from './selectors';
import { LoadingState } from '@/components/common/States';
import { TariffPlan, hasMinPlan } from '@/features/auth/plan';
import { Box, Fade } from '@mui/material';
import { useAuthMeQuery } from './authApi';

function LoadingProfileWithReload({ label = 'Loading profile...' }: { label?: string }) {
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    // Через 800ms начинаем fade-out
    const fadeTimer = setTimeout(() => {
      setFadeOut(true);
    }, 800);

    const reloadTimer = setTimeout(() => {
      window.location.reload();
    }, 1000);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(reloadTimer);
    };
  }, []);

  return (
    <Box sx={{
      minHeight: '100vh',
      bgcolor: 'background.default',
      transition: 'background-color 0.3s ease'
    }}>
      <Fade in={!fadeOut} timeout={200}>
        <Box sx={{
          display: 'flex',
          gap: 2,
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh'
        }}>
          <LoadingState label={label} />
        </Box>
      </Fade>
    </Box>
  );
}

export function PublicRoute() {
  const restoring = useAppSelector(selectRestoring);
  const isAuthed = useAppSelector(selectIsAuthed);
  const role = useAppSelector(selectRole);
  const navigate = useNavigate();

  useEffect(() => {
    if (!restoring && isAuthed && role) {
      if (role === 'ADMIN') {
        navigate('/admin', { replace: true });
      } else if (role === 'MASTER') {
        navigate('/dashboard', { replace: true });
      } else if (role === 'CLIENT') {
        navigate('/client-dashboard', { replace: true });
      }
    }
  }, [restoring, isAuthed, role, navigate]);

  if (restoring) return <LoadingState label="Restoring session..." fullScreen />;
  if (isAuthed && !role) return <LoadingProfileWithReload />;

  return (
    <Fade in timeout={400}>
      <Box>
        <Outlet />
      </Box>
    </Fade>
  );
}

export function PlanRoute({ min }: { min: TariffPlan }) {
  const restoring = useAppSelector(selectRestoring);
  const isAuthed = useAppSelector(selectIsAuthed);
  const role = useAppSelector(selectRole);
  const plan = useAppSelector(selectPlan);

  if (restoring) return <LoadingState label="Restoring session..." fullScreen />;
  if (!isAuthed) return <Navigate to="/login" replace />;
  if (!role || !plan) return <LoadingProfileWithReload label="Loading plan..." />;
  if (role !== 'MASTER') return <Navigate to="/" replace />;

  if (!hasMinPlan(plan, min)) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <Fade in timeout={400}>
      <Box>
        <Outlet />
      </Box>
    </Fade>
  );
}

export function MasterRoute() {
  const restoring = useAppSelector(selectRestoring);
  const isAuthed = useAppSelector(selectIsAuthed);
  const role = useAppSelector(selectRole);
  const [showLoading, setShowLoading] = useState(false);
  
  const { isLoading: isLoadingMe } = useAuthMeQuery(undefined, { 
    skip: !isAuthed 
  });

  useEffect(() => {
    if (restoring) {
      setShowLoading(true);
      return;
    }
    if (isAuthed && !role && isLoadingMe) {
      const timer = setTimeout(() => {
        setShowLoading(true);
      }, 300);
      return () => clearTimeout(timer);
    } else {
      setShowLoading(false);
    }
  }, [restoring, isAuthed, role, isLoadingMe]);

  if (restoring || (isAuthed && !role && showLoading)) {
    return <LoadingState label="Restoring session..." fullScreen />;
  }
  if (!isAuthed) return <Navigate to="/login" replace />;
  if (!role) {
    if (isLoadingMe) return <LoadingState label="Loading profile..." fullScreen />;
    return <LoadingProfileWithReload />;
  }
  
  if (role !== 'MASTER') return <Navigate to="/" replace />;

  return (
    <Fade in timeout={400}>
      <Box>
        <Outlet />
      </Box>
    </Fade>
  );
}

export function AdminRoute() {
  const restoring = useAppSelector(selectRestoring);
  const isAuthed = useAppSelector(selectIsAuthed);
  const role = useAppSelector(selectRole);
  const [showLoading, setShowLoading] = useState(false);

  const { isLoading: isLoadingMe } = useAuthMeQuery(undefined, { 
    skip: !isAuthed 
  });

  useEffect(() => {
    if (restoring) {
      setShowLoading(true);
      return;
    }
    if (isAuthed && !role && isLoadingMe) {
      const timer = setTimeout(() => {
        setShowLoading(true);
      }, 300);
      return () => clearTimeout(timer);
    } else {
      setShowLoading(false);
    }
  }, [restoring, isAuthed, role, isLoadingMe]);

  if (restoring || (isAuthed && !role && showLoading)) {
    return <LoadingState label="Restoring session..." fullScreen />;
  }
  if (!isAuthed) return <Navigate to="/login" replace />;
  
  if (!role) {
    if (isLoadingMe) return <LoadingState label="Loading profile..." fullScreen />;
    return <LoadingProfileWithReload />;
  }

  if (role !== 'ADMIN') return <Navigate to="/" replace />;

  return (
    <Fade in timeout={400}>
      <Box>
        <Outlet />
      </Box>
    </Fade>
  );
}
