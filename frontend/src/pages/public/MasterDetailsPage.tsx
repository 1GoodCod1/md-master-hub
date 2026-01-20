import { useState, useEffect, useRef } from 'react';
import { Box, Button, Divider, Stack, TextField, Typography, Grid, Chip, Card, CardContent, useTheme, IconButton, List, ListItem, ListItemText, ListItemSecondaryAction, CardMedia } from '@mui/material';
import { useParams, Link as RouterLink, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import DeleteIcon from '@mui/icons-material/Delete';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import toast from 'react-hot-toast';
import { Alert } from '@mui/material';
import { useMastersByIdQuery } from '@/features/masters/mastersApi';
import { useLeadsCreateMutation } from '@/features/leads/leadsApi';
import { useReviewsForMasterQuery, useReviewsCanCreateQuery, useReviewsCreateMutation } from '@/features/reviews/reviewsApi';
import { useFavoritesAddMutation, useFavoritesRemoveMutation, useFavoritesCheckQuery } from '@/features/favorites/favoritesApi';
import { useAppSelector } from '@/app/hooks';
import { selectIsAuthed, selectRole } from '@/features/auth/selectors';
import { ErrorState } from '@/components/common/States';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { DetailSkeleton } from '@/components/common/Skeletons';
import { useMastersPhotosByIdQuery } from '@/features/masters/masterPhotosApi';
import { useFilesUploadManyMutation } from '@/features/files/filesApi';
import { mediaUrl } from '@/utils/media';
import StarIcon from '@mui/icons-material/Star';
import { SimilarMasters } from '@/components/recommendations/SimilarMasters';
import { PremiumLeadPayment } from '@/components/leads/PremiumLeadPayment';
import { LazyImage } from '@/components/ui/LazyImage';

export default function MasterDetailsPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const navigate = useNavigate();
  const isDark = theme.palette.mode === 'dark';
  const { slug } = useParams<{ slug: string }>();
  const slugOrId = slug ?? '';
  const [searchParams, setSearchParams] = useSearchParams();
  const reviewsSectionRef = useRef<HTMLDivElement>(null);
  
  const isAuthed = useAppSelector(selectIsAuthed);
  const role = useAppSelector(selectRole);
  const isClient = isAuthed && role === 'CLIENT';
  
  const [attach, setAttach] = useState<File[]>([]);
  const [showPremium, setShowPremium] = useState(false);
  const [premiumSessionId, setPremiumSessionId] = useState<string | null>(null);
  const [favoriteAnimation, setFavoriteAnimation] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewPhotos, setReviewPhotos] = useState<File[]>([]);
  
  // Используем slug или id для поиска
  const master = useMastersByIdQuery({ id: slugOrId } as any, { skip: !slugOrId });
  const galleryQuery = useMastersPhotosByIdQuery({ id: slugOrId, limit: 15 } , { skip: !slugOrId } as any);
  const [uploadMany] = useFilesUploadManyMutation();

  const [createLead, leadState] = useLeadsCreateMutation();

  const root: any = master.data;
  const m: any = root?.data ?? root;
  const masterId = m?.id;

  // Загружаем отзывы для мастера
  const reviewsQuery = useReviewsForMasterQuery(
    { masterId, status: 'VISIBLE' },
    { skip: !masterId }
  );
  const canCreateReview = useReviewsCanCreateQuery(masterId, { skip: !isClient || !masterId });
  const [createReview, createReviewState] = useReviewsCreateMutation();

  // Проверяем, в избранном ли мастер (только для клиентов)
  const favoriteCheck = useFavoritesCheckQuery(
    { masterId },
    { skip: !isClient || !masterId }
  );
  const [localFavoriteState, setLocalFavoriteState] = useState<boolean | null>(null);
  const isFavorite = localFavoriteState !== null 
    ? localFavoriteState 
    : (favoriteCheck.data?.isFavorite ?? false);
  
  const [addFavorite] = useFavoritesAddMutation();
  const [removeFavorite] = useFavoritesRemoveMutation();

  // Синхронизируем локальное состояние с данными из кеша
  useEffect(() => {
    if (favoriteCheck.data?.isFavorite !== undefined) {
      setLocalFavoriteState(null); // Сбрасываем локальное состояние когда данные из кеша обновились
    }
  }, [favoriteCheck.data?.isFavorite]);

  // Автопрокрутка к блоку отзывов при ?review=1 (например с «Посмотреть мастера» по закрытому лиду)
  useEffect(() => {
    if (searchParams.get('review') !== '1' || !masterId) return;
    if (isClient && canCreateReview.isLoading) return;
    const t = setTimeout(() => {
      reviewsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const next = new URLSearchParams(searchParams);
      next.delete('review');
      setSearchParams(next, { replace: true });
    }, 200);
    return () => clearTimeout(t);
  }, [searchParams, masterId, isClient, canCreateReview.isLoading, setSearchParams]);

  const handleToggleFavorite = async () => {
    if (!isClient || !masterId) {
      toast.error(t('favorites.loginRequired', { defaultValue: 'Please login to add to favorites' }));
      return;
    }

    const newFavoriteState = !isFavorite;
    
    // Оптимистично обновляем состояние сразу
    setLocalFavoriteState(newFavoriteState);
    
    // Запускаем анимацию при добавлении
    if (newFavoriteState) {
      setFavoriteAnimation(true);
      setTimeout(() => setFavoriteAnimation(false), 600);
    }

    try {
      if (isFavorite) {
        await removeFavorite({ masterId }).unwrap();
        toast.success(t('favorites.removed'));
      } else {
        await addFavorite({ masterId }).unwrap();
        toast.success(t('favorites.added'));
      }
    } catch (error: any) {
      // Откатываем оптимистичное обновление при ошибке
      setLocalFavoriteState(!newFavoriteState);
      setFavoriteAnimation(false);
      toast.error(error?.data?.message || error?.message || t('favorites.error'));
    }
  };

  const handleCreateReview = async () => {
    if (!masterId) return;
    let fileIds: string[] = [];
    if (reviewPhotos.length) {
      const up = await uploadMany({ files: reviewPhotos }).unwrap();
      const items = up?.data?.items ?? up?.items ?? [];
      fileIds = items.map((x: any) => x.id).filter(Boolean);
    }
    try {
      await createReview({
        masterId,
        rating: reviewRating,
        comment: reviewComment || undefined,
        fileIds: fileIds.length ? fileIds : undefined,
      }).unwrap();
      toast.success(t('reviews.created', { defaultValue: 'Review submitted. Thank you!' }));
      setReviewRating(5);
      setReviewComment('');
      setReviewPhotos([]);
    } catch (e: any) {
      toast.error(e?.data?.message || e?.message || t('reviews.errorCreate', { defaultValue: 'Failed to submit review' }));
    }
  };

  if (!slugOrId) return <ErrorState error={{ message: 'Invalid master identifier' } as any} onRetry={() => {}} />;
  
  // Показываем skeleton только если данных нет в кеше (первый раз)
  // Если данные есть в кеше - показываем их сразу с fade-in анимацией
  const hasCachedData = master.data && !master.isLoading;
  const isLoadingWithoutCache = master.isLoading && !hasCachedData;
  
  if (master.isError) return <ErrorState error={master.error as any} onRetry={master.refetch} />;

  const fullName = [m?.firstName, m?.lastName].filter(Boolean).join(' ').trim();
  const title = fullName || m?.displayName || m?.name || 'Master';
  const photos = Array.isArray(galleryQuery.data?.items) ? galleryQuery.data.items.slice(0, 15) : [];
  
  // Если данные загружаются впервые - показываем skeleton
  if (isLoadingWithoutCache) return <DetailSkeleton />;
  
  // Если данных нет (даже после загрузки) - показываем ошибку
  if (!m) return <ErrorState error={{ message: 'Master not found' } as any} onRetry={master.refetch} />;

  const onSendLead = async () => {
    // Если пользователь авторизован, но не CLIENT - блокируем
    if (isAuthed && role !== 'CLIENT') {
      toast.error('Only clients can send leads. Please register as a client.');
      navigate('/register');
      return;
    }

    let fileIds: string[] = [];
    if (attach.length) {
      const up = await uploadMany({ files: attach }).unwrap();
      const items = up?.data?.items ?? up?.items ?? [];
      fileIds = items.map((x: any) => x.id).filter(Boolean);
    }
    try {
      const payload: any = {
        masterId: m?.id,
        name: (document.getElementById('lead_name') as HTMLInputElement)?.value || '',
        clientPhone: (document.getElementById('lead_phone') as HTMLInputElement)?.value || '',
        message: (document.getElementById('lead_message') as HTMLInputElement)?.value || '',
        fileIds,
        premiumPaymentSessionId: premiumSessionId || undefined,
      };

      await createLead(payload).unwrap();
      toast.success(premiumSessionId ? '💎 Premium lead sent!' : 'Lead sent');
      (document.getElementById('lead_message') as HTMLInputElement).value = '';
      setAttach([]);
      setPremiumSessionId(null);
    } catch (e: any) {
      toast.error(e?.data?.message || e?.message || 'Failed to send lead');
    }
  };

  return (
    <Box
      sx={{
        animation: 'fadeInSlideUp 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
        '@keyframes fadeInSlideUp': {
          '0%': {
            opacity: 0,
            transform: 'translateY(8px)',
          },
          '100%': {
            opacity: 1,
            transform: 'translateY(0)',
          },
        },
      }}
    >
        <PageHeader
        title={title}
        subtitle={`${m?.category?.name ?? ''}${m?.city?.name ? ' • ' + m.city.name : ''}`}
        crumbs={[
          { label: 'Home', to: '/' },
          { label: 'Masters', to: '/masters' },
          { label: m?.firstName },
        ]}
        actions={
          <Stack direction="row" spacing={1}>
            {isClient && masterId && (
              <IconButton
                onClick={handleToggleFavorite}
                disabled={favoriteCheck.isLoading}
                sx={{
                  color: isFavorite ? '#DC143C' : 'text.secondary',
                  border: '1px solid',
                  borderColor: isFavorite ? '#DC143C' : 'divider',
                  bgcolor: isFavorite 
                    ? (isDark ? 'rgba(220, 20, 60, 0.15)' : 'rgba(220, 20, 60, 0.08)')
                    : 'transparent',
                  '&:hover:not(:disabled)': {
                    bgcolor: isFavorite 
                      ? (isDark ? 'rgba(220, 20, 60, 0.25)' : 'rgba(220, 20, 60, 0.15)')
                      : (isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)'),
                    borderColor: isFavorite ? '#B22222' : (isDark ? '#ff8a50' : '#4A90E2'),
                    ...(favoriteAnimation ? {} : { transform: 'scale(1.1)' }),
                  },
                  transition: favoriteAnimation ? 'none' : 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  animation: favoriteAnimation ? 'favoritePulse 0.6s ease-in-out' : 'none',
                  '@keyframes favoritePulse': {
                    '0%': {
                      transform: 'scale(1)',
                    },
                    '50%': {
                      transform: 'scale(1.4)',
                      boxShadow: isDark 
                        ? '0 0 20px rgba(220, 20, 60, 0.8)' 
                        : '0 0 20px rgba(220, 20, 60, 0.6)',
                    },
                    '100%': {
                      transform: 'scale(1.1)',
                    },
                  },
                  '& .MuiSvgIcon-root': {
                    fontSize: isFavorite ? 28 : 24,
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    transform: favoriteAnimation ? 'rotate(0deg) scale(1.3)' : 'rotate(0deg)',
                  },
                }}
              >
                {isFavorite ? (
                  <FavoriteIcon sx={{ 
                    color: '#DC143C', 
                    filter: isDark 
                      ? 'drop-shadow(0 0 8px rgba(220, 20, 60, 0.8))' 
                      : 'drop-shadow(0 0 4px rgba(220, 20, 60, 0.5))',
                  }} />
                ) : (
                  <FavoriteBorderIcon />
                )}
              </IconButton>
            )}
            <Button 
              component={RouterLink} 
              to={`/masters/${slug}/book`} 
              variant="contained" 
              startIcon={<CalendarTodayIcon />}
              sx={{
                fontWeight: 600,
                boxShadow: isDark 
                  ? '0 2px 8px rgba(255, 138, 80, 0.3)' 
                  : '0 2px 8px rgba(74, 144, 226, 0.3)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: isDark 
                    ? '0 4px 12px rgba(255, 138, 80, 0.4)' 
                    : '0 4px 12px rgba(74, 144, 226, 0.4)',
                },
              }}
            >
              {t('masterDetails.bookAppointment')}
            </Button>
            <Button 
              component={RouterLink} 
              to="/masters" 
              variant="outlined"
              sx={{
                borderColor: 'divider',
                color: 'text.primary',
                '&:hover': {
                  borderColor: isDark ? '#ff8a50' : '#4A90E2',
                  bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
                },
              }}
            >
              {t('common.back')}
            </Button>
          </Stack>
        }
      />
    {/* About */}
      <Grid container spacing={2}>
        <Grid item xs={12} md={7}>
          <SectionCard title="About" subtitle="Profile details">
            <Stack spacing={1}>
              <Stack direction="row" spacing={1} flexWrap="wrap">
                {m?.user?.isVerified ? (
                  <Chip 
                    label="Verified" 
                    size="small" 
                    sx={{ 
                      bgcolor: isDark ? '#ff8a50' : '#4A90E2',
                      color: '#fff',
                      fontWeight: 600,
                      boxShadow: isDark 
                        ? '0 2px 4px rgba(255, 138, 80, 0.3)' 
                        : '0 2px 4px rgba(74, 144, 226, 0.3)',
                    }} 
                  />
                ) : (
                  <Chip 
                    label="Not verified" 
                    size="small" 
                    sx={{ 
                      bgcolor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)',
                      color: 'text.secondary',
                    }} 
                  />
                )}
                {m?.tariff ? (
                  <Chip 
                    label={`Tariff: ${m.tariff}`} 
                    size="small"
                    sx={{
                      bgcolor: isDark ? 'rgba(255, 138, 80, 0.15)' : 'rgba(74, 144, 226, 0.15)',
                      color: isDark ? '#ff8a50' : '#4A90E2',
                      fontWeight: 500,
                    }}
                  />
                ) : null}
                {m?.vip ? (
                  <Chip 
                    label="VIP" 
                    size="small"
                    sx={{
                      bgcolor: '#DC143C',
                      color: '#fff',
                      fontWeight: 600,
                      boxShadow: '0 2px 4px rgba(220, 20, 60, 0.3)',
                    }}
                  />
                ) : null}
              </Stack>

              <Typography color="text.secondary">{m?.description || 'No description provided.'}</Typography>

              <Divider sx={{ my: 1.5 }} />

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={4}>
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 1.5,
                      bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                      border: '1px solid',
                      borderColor: isDark ? 'rgba(255, 138, 80, 0.2)' : 'rgba(74, 144, 226, 0.2)',
                    }}
                  >
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      Phone
                    </Typography>
                    {m?.phone ? (
                      <Typography sx={{ fontWeight: 600, color: isDark ? '#ff8a50' : '#4A90E2' }}>{m?.phone}</Typography>
                    ) : (
                      <Chip label="Phone available in VIP" size="small" sx={{ bgcolor: isDark ? 'rgba(255, 184, 0, 0.2)' : 'rgba(255, 184, 0, 0.1)', color: '#FFB800' }} />
                    )}
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 1.5,
                      bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                      border: '1px solid',
                      borderColor: isDark ? 'rgba(255, 138, 80, 0.2)' : 'rgba(74, 144, 226, 0.2)',
                    }}
                  >
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      Email
                    </Typography>
                    <Typography sx={{ fontWeight: 600, color: isDark ? '#ff8a50' : '#4A90E2' }}>{m?.email || m?.user?.email || '—'}</Typography>
                  </Box>
                </Grid>
                {m?.experienceYears !== undefined && m?.experienceYears !== null && (
                  <Grid item xs={12} sm={6} md={4}>
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: 1.5,
                        bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                        border: '1px solid',
                        borderColor: isDark ? 'rgba(255, 138, 80, 0.2)' : 'rgba(74, 144, 226, 0.2)',
                      }}
                    >
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                        Experience
                      </Typography>
                      <Typography sx={{ fontWeight: 600, color: isDark ? '#ff8a50' : '#4A90E2' }}>
                        {m.experienceYears} {m.experienceYears === 1 ? 'year' : 'years'}
                      </Typography>
                    </Box>
                  </Grid>
                )}
              </Grid>
            </Stack>
          </SectionCard>
          {/* Master Gallery */}
          <Box sx={{ mt: 2 }}>
            <SectionCard
              title="Gallery"
              subtitle={`Photos (${photos.length}/15)`}
            >
              {galleryQuery.isLoading ? (
                <Typography color="text.secondary">Loading photos...</Typography>
              ) : galleryQuery.isError ? (
                <ErrorState error={galleryQuery.error as any} onRetry={galleryQuery.refetch} />
              ) : !photos.length ? (
                <Box
                  sx={{
                    height: 220,
                    borderRadius: 2,
                    bgcolor: 'action.hover',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: 0.8,
                  }}
                >
                  <Typography color="text.secondary">No photos yet</Typography>
                </Box>
              ) : (
                <Grid container spacing={2}>
                  {photos.map((f: any) => {
                    const src = mediaUrl(f.path ?? f.url);
                    return (
                      <Grid item xs={12} sm={6} md={4} key={f.id}>
                        <Card 
                          variant="outlined" 
                          sx={{ 
                            borderRadius: 1, 
                            overflow: 'hidden',
                            bgcolor: 'background.paper',
                            border: '1px solid',
                            borderColor: 'divider',
                            boxShadow: isDark ? '0 1px 3px rgba(0, 0, 0, 0.3)' : '0 1px 3px rgba(0, 0, 0, 0.05)',
                            transition: 'all 0.25s ease',
                            '&:hover': {
                              boxShadow: isDark ? '0 4px 12px rgba(0, 0, 0, 0.5)' : '0 4px 12px rgba(0, 0, 0, 0.1)',
                              transform: 'translateY(-2px)',
                            },
                          }}
                        >
                          <LazyImage
                            src={src}
                            alt={f.filename ?? 'photo'}
                            objectFit="cover"
                            skeletonHeight={180}
                            style={{ cursor: 'pointer', height: 180 }}
                            onClick={() => window.open(src, '_blank')}
                          />
                        </Card>
                      </Grid>
                    );
                  })}
                </Grid>
              )}
            </SectionCard>
          </Box>

          {/* Similar Masters */}
          {masterId && (
            <Box sx={{ mt: 2 }}>
              <SimilarMasters masterId={masterId} limit={4} />
            </Box>
          )}

          {/* Reviews */}
          <Box ref={reviewsSectionRef} sx={{ mt: 2 }}>
            <SectionCard title={t('masterDetails.reviews')} subtitle={t('masterDetails.reviewsSubtitle')}>
              <Stack spacing={2}>
                {/* Create review: only for clients, when lead is CLOSED */}
                {isClient && masterId && !canCreateReview.isLoading && canCreateReview.data && (
                  <>
                    {canCreateReview.data.canCreate && (
                      <Box
                        sx={{
                          p: 2,
                          borderRadius: 2,
                          border: '1px solid',
                          borderColor: isDark ? 'rgba(74, 144, 226, 0.3)' : 'rgba(74, 144, 226, 0.25)',
                          bgcolor: isDark ? 'rgba(74, 144, 226, 0.06)' : 'rgba(74, 144, 226, 0.04)',
                        }}
                      >
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
                          {t('reviews.leaveReview', { defaultValue: 'Leave a review' })}
                        </Typography>
                        <Stack spacing={1.5}>
                          <Stack direction="row" spacing={0.5} alignItems="center">
                            {[1, 2, 3, 4, 5].map((v) => (
                              <IconButton
                                key={v}
                                size="small"
                                onClick={() => setReviewRating(v)}
                                sx={{ p: 0.25 }}
                              >
                                <StarIcon
                                  sx={{
                                    fontSize: 28,
                                    color: v <= reviewRating ? '#FFB800' : (isDark ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.2)'),
                                  }}
                                />
                              </IconButton>
                            ))}
                          </Stack>
                          <TextField
                            fullWidth
                            size="small"
                            multiline
                            minRows={2}
                            placeholder={t('reviews.commentPlaceholder', { defaultValue: 'Your review (optional)' })}
                            value={reviewComment}
                            onChange={(e) => setReviewComment(e.target.value)}
                            sx={{
                              '& .MuiOutlinedInput-root': {
                                '&:hover fieldset': { borderColor: isDark ? '#ff8a50' : '#4A90E2' },
                                '&.Mui-focused fieldset': { borderColor: isDark ? '#ff8a50' : '#4A90E2' },
                              },
                            }}
                          />
                          <Box>
                            <Button
                              variant="outlined"
                              size="small"
                              component="label"
                              startIcon={<AttachFileIcon />}
                              disabled={reviewPhotos.length >= 5}
                              sx={{
                                borderColor: 'divider',
                                color: 'text.secondary',
                                '&:hover': { borderColor: isDark ? '#ff8a50' : '#4A90E2', bgcolor: isDark ? 'rgba(255,138,80,0.05)' : 'rgba(74,144,226,0.05)' },
                              }}
                            >
                              {t('reviews.addPhotos', { defaultValue: 'Add photos' })} ({reviewPhotos.length}/5)
                              <input
                                hidden
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={(e) => {
                                  const list = Array.from(e.target.files ?? []);
                                  const left = 5 - reviewPhotos.length;
                                  if (left <= 0) return;
                                  setReviewPhotos((p) => [...p, ...list.slice(0, left)]);
                                  e.target.value = '';
                                }}
                              />
                            </Button>
                            {reviewPhotos.length > 0 && (
                              <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
                                {reviewPhotos.map((f, i) => (
                                  <Box
                                    key={i}
                                    sx={{
                                      width: 48,
                                      height: 48,
                                      borderRadius: 1,
                                      overflow: 'hidden',
                                      position: 'relative',
                                      border: '1px solid',
                                      borderColor: 'divider',
                                    }}
                                  >
                                    <CardMedia
                                      component="img"
                                      image={URL.createObjectURL(f)}
                                      alt=""
                                      sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                    <IconButton
                                      size="small"
                                      onClick={() => setReviewPhotos((p) => p.filter((_, j) => j !== i))}
                                      sx={{
                                        position: 'absolute',
                                        top: 0,
                                        right: 0,
                                        bgcolor: 'rgba(0,0,0,0.5)',
                                        color: '#fff',
                                        width: 20,
                                        height: 20,
                                        '&:hover': { bgcolor: 'rgba(0,0,0,0.7)' },
                                      }}
                                    >
                                      <DeleteIcon sx={{ fontSize: 14 }} />
                                    </IconButton>
                                  </Box>
                                ))}
                              </Stack>
                            )}
                          </Box>
                          <Button
                            variant="contained"
                            size="small"
                            onClick={handleCreateReview}
                            disabled={createReviewState.isLoading}
                            sx={{
                              bgcolor: isDark ? '#ff8a50' : '#4A90E2',
                              fontWeight: 600,
                              '&:hover': { bgcolor: isDark ? '#ff9d6b' : '#357ABD' },
                            }}
                          >
                            {createReviewState.isLoading ? t('common.loading') : t('reviews.submit', { defaultValue: 'Submit' })}
                          </Button>
                        </Stack>
                      </Box>
                    )}
                    {canCreateReview.data.alreadyReviewed && (
                      <Alert severity="info" sx={{ py: 0.5 }}>
                        {t('reviews.alreadyReviewed', { defaultValue: 'You have already reviewed this master.' })}
                      </Alert>
                    )}
                    {canCreateReview.data.noClosedLead && (
                      <Alert severity="info" sx={{ py: 0.5 }}>
                        {t('reviews.needClosedLead', { defaultValue: 'You can leave a review only after your lead is completed (status CLOSED).' })}
                      </Alert>
                    )}
                  </>
                )}

                {reviewsQuery.isLoading ? (
                  <Typography color="text.secondary">{t('common.loading')}</Typography>
                ) : reviewsQuery.isError ? (
                  <ErrorState error={reviewsQuery.error as any} onRetry={reviewsQuery.refetch} />
                ) : !reviewsQuery.data?.data?.length && !reviewsQuery.data?.length ? (
                  <Typography color="text.secondary">{t('reviews.noReviewsYet')}</Typography>
                ) : (
                  <Stack spacing={2}>
                    {(reviewsQuery.data?.data ?? reviewsQuery.data ?? []).map((review: any) => (
                    <Card 
                      key={review.id} 
                      variant="outlined" 
                      sx={{ 
                        borderRadius: 1.5,
                        bgcolor: 'background.paper',
                        border: '1px solid',
                        borderColor: 'divider',
                        boxShadow: isDark ? '0 1px 3px rgba(0, 0, 0, 0.3)' : '0 1px 3px rgba(0, 0, 0, 0.05)',
                        transition: 'all 0.25s ease',
                        '&:hover': {
                          boxShadow: isDark ? '0 4px 12px rgba(0, 0, 0, 0.4)' : '0 4px 12px rgba(0, 0, 0, 0.1)',
                          transform: 'translateY(-2px)',
                          borderColor: isDark ? 'rgba(255, 138, 80, 0.3)' : 'rgba(74, 144, 226, 0.3)',
                        },
                      }}
                    >
                      <CardContent>
                        <Stack spacing={1.5}>
                          <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
                            <Stack direction="row" spacing={1} alignItems="center">
                              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                                {review.clientName || review.clientPhone || t('reviews.anonymous')}
                              </Typography>
                              <Chip
                                icon={<StarIcon sx={{ color: '#FFB800' }} />}
                                label={review.rating}
                                size="small"
                                sx={{ 
                                  bgcolor: isDark ? 'rgba(255, 184, 0, 0.2)' : 'rgba(255, 184, 0, 0.1)',
                                  color: '#FFB800',
                                  fontWeight: 600,
                                }}
                              />
                            </Stack>
                            {review.createdAt && (
                              <Typography variant="caption" color="text.secondary">
                                {new Date(review.createdAt).toLocaleDateString()}
                              </Typography>
                            )}
                          </Stack>

                          {/* Review Criteria */}
                          {review.reviewCriteria && review.reviewCriteria.length > 0 && (
                            <Stack direction="row" spacing={1} flexWrap="wrap">
                              {review.reviewCriteria.map((crit: any) => (
                                <Chip
                                  key={crit.id}
                                  label={`${t(`reviews.criteria.${crit.criteria}`, crit.criteria)}: ${crit.rating}`}
                                  size="small"
                                  variant="outlined"
                                />
                              ))}
                            </Stack>
                          )}

                          {/* Review Comment */}
                          {review.comment && (
                            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                              {review.comment}
                            </Typography>
                          )}

                          {/* Review Photos */}
                          {review.reviewFiles && review.reviewFiles.length > 0 && (
                            <Grid container spacing={1}>
                              {review.reviewFiles.map((rf: any) => {
                                const src = mediaUrl(rf.file?.path ?? rf.file?.url);
                                return (
                                  <Grid item xs={6} sm={4} md={3} key={rf.id}>
                                    <CardMedia
                                      component="img"
                                      height={100}
                                      image={src}
                                      alt="Review photo"
                                      sx={{ borderRadius: 1, cursor: 'pointer' }}
                                      onClick={() => window.open(src, '_blank')}
                                    />
                                  </Grid>
                                );
                              })}
                            </Grid>
                          )}
                        </Stack>
                      </CardContent>
                    </Card>
                  ))}
                  </Stack>
                )}
              </Stack>
            </SectionCard>
          </Box>
        </Grid>
        
        {/* Create Lead */}
        <Grid item xs={12} md={5}>
          {isAuthed && role !== 'CLIENT' ? (
            // Блок для авторизованных не-клиентов (MASTER, ADMIN)
            <SectionCard 
              title="Order a Master" 
              subtitle="Become a client and order a master for your needs"
            >
              <Box
                sx={{
                  textAlign: 'center',
                  py: 4,
                  px: 2,
                }}
              >
                <Box
                  sx={{
                    width: 80,
                    height: 80,
                    borderRadius: '50%',
                    bgcolor: isDark ? 'rgba(74, 144, 226, 0.15)' : 'rgba(74, 144, 226, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 3,
                    border: '2px solid',
                    borderColor: isDark ? 'rgba(74, 144, 226, 0.3)' : 'rgba(74, 144, 226, 0.2)',
                  }}
                >
                  <FavoriteIcon 
                    sx={{ 
                      fontSize: 40, 
                      color: isDark ? '#4A90E2' : '#1976d2' 
                    }} 
                  />
                </Box>
                
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 700,
                    mb: 1.5,
                    color: 'text.primary',
                  }}
                >
                  Become a Client to Order Masters
                </Typography>
                
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{
                    mb: 3,
                    maxWidth: 400,
                    mx: 'auto',
                    lineHeight: 1.7,
                  }}
                >
                  To order masters and send leads, you need to register as a client. Join our community and find the perfect master for your needs!
                </Typography>
                
                <Button
                  variant="contained"
                  size="large"
                  fullWidth
                  onClick={() => navigate('/register')}
                  sx={{
                    fontWeight: 600,
                    py: 1.5,
                    background: isDark 
                      ? 'linear-gradient(135deg, #4A90E2 0%, #357ABD 100%)'
                      : 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
                    boxShadow: isDark 
                      ? '0 4px 12px rgba(74, 144, 226, 0.4)'
                      : '0 4px 12px rgba(25, 118, 210, 0.3)',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: isDark 
                        ? '0 6px 16px rgba(74, 144, 226, 0.5)'
                        : '0 6px 16px rgba(25, 118, 210, 0.4)',
                    },
                  }}
                >
                  Register as Client
                </Button>
              </Box>
            </SectionCard>
          ) : (
            // Форма отправки лида - доступна всем (неавторизованным и CLIENT)
            <SectionCard 
              title="Send a lead" 
              subtitle={isAuthed ? "Contact the master in 30 seconds" : "Contact the master in 30 seconds (registration not required)"}
            >
              {!isAuthed && (
                <Alert 
                  severity="info" 
                  sx={{ mb: 2 }}
                  action={
                    <Button
                      size="small"
                      onClick={() => navigate('/register')}
                      sx={{ fontWeight: 600 }}
                    >
                      Register
                    </Button>
                  }
                >
                  <Typography variant="body2">
                    <strong>Tip:</strong> Register as a client for a better experience and faster responses!
                  </Typography>
                </Alert>
              )}
              <Stack spacing={2.5}>
              <TextField 
                id="lead_name" 
                label="Your name" 
                fullWidth
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '&:hover fieldset': {
                      borderColor: isDark ? '#ff8a50' : '#4A90E2',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: isDark ? '#ff8a50' : '#4A90E2',
                    },
                  },
                }}
              />
              <TextField 
                id="lead_phone" 
                label="Phone" 
                fullWidth
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '&:hover fieldset': {
                      borderColor: isDark ? '#ff8a50' : '#4A90E2',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: isDark ? '#ff8a50' : '#4A90E2',
                    },
                  },
                }}
              />
              <TextField 
                id="lead_message" 
                label="Message" 
                fullWidth 
                multiline 
                minRows={4}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '&:hover fieldset': {
                      borderColor: isDark ? '#ff8a50' : '#4A90E2',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: isDark ? '#ff8a50' : '#4A90E2',
                    },
                  },
                }}
              />
              <Button 
                variant="outlined" 
                component="label"
                startIcon={<AttachFileIcon />}
                sx={{
                  borderColor: 'divider',
                  color: 'text.primary',
                  '&:hover': {
                    borderColor: isDark ? '#ff8a50' : '#4A90E2',
                    bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
                  },
                }}
              >
                Attach files (max 10)
                <input
                  hidden
                  type="file"
                  multiple
                  onChange={(e) => {
                    const list = Array.from(e.target.files ?? []);
                    const currentCount = attach.length;
                    const remaining = 10 - currentCount;
                    
                    if (remaining <= 0) {
                      toast.error('Maximum 10 files allowed');
                      return;
                    }
                    
                    if (list.length > remaining) {
                      toast(`Only ${remaining} more file(s) can be added. ${list.length - remaining} file(s) were ignored.`, {
                        icon: '⚠️',
                        duration: 4000,
                      });
                    }
                    
                    const next = list.slice(0, remaining);
                    setAttach([...attach, ...next]);
                    e.target.value = ''; // Сбрасываем input для возможности повторного выбора тех же файлов
                  }}
                />
              </Button>
              
              {attach.length > 0 && (
                <Box
                  sx={{
                    mt: 1,
                    p: 2,
                    borderRadius: 1.5,
                    bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                    border: '1px solid',
                    borderColor: isDark ? 'rgba(255, 138, 80, 0.2)' : 'rgba(74, 144, 226, 0.2)',
                  }}
                >
                  <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
                    <AttachFileIcon sx={{ fontSize: 18, color: isDark ? '#ff8a50' : '#4A90E2' }} />
                    <Typography variant="body2" sx={{ fontWeight: 600, color: isDark ? '#ff8a50' : '#4A90E2' }}>
                      Selected files: {attach.length}/10
                    </Typography>
                  </Stack>
                  <List dense sx={{ p: 0 }}>
                    {attach.map((file, index) => (
                      <ListItem
                        key={index}
                        sx={{
                          bgcolor: 'background.paper',
                          borderRadius: 1,
                          mb: 1,
                          border: '1px solid',
                          borderColor: 'divider',
                          '&:last-child': {
                            mb: 0,
                          },
                        }}
                      >
                        <ListItemText
                          primary={
                            <Typography 
                              variant="body2" 
                              sx={{ 
                                fontWeight: 500,
                                color: 'text.primary',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {file.name}
                            </Typography>
                          }
                          secondary={
                            <Typography variant="caption" color="text.secondary">
                              {(file.size / 1024).toFixed(2)} KB
                            </Typography>
                          }
                        />
                        <ListItemSecondaryAction>
                          <IconButton
                            edge="end"
                            size="small"
                            onClick={() => {
                              const newAttach = attach.filter((_, i) => i !== index);
                              setAttach(newAttach);
                            }}
                            sx={{
                              color: isDark ? '#ff8a50' : '#4A90E2',
                              '&:hover': {
                                bgcolor: isDark ? 'rgba(255, 138, 80, 0.1)' : 'rgba(74, 144, 226, 0.1)',
                              },
                            }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </ListItemSecondaryAction>
                      </ListItem>
                    ))}
                  </List>
                </Box>
              )}
              
              {attach.length === 0 && (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', mt: 1 }}>
                  No files selected
                </Typography>
              )}
              
              {/* Premium Lead Option */}
              {isClient ? (
                // Для авторизованных клиентов - полный доступ к Premium
                <Alert 
                  severity="info" 
                  icon={<StarIcon sx={{ color: 'warning.main' }} />}
                  action={
                    <Button
                      size="small"
                      onClick={() => setShowPremium(true)}
                      sx={{ 
                        fontWeight: 600,
                        color: 'warning.main',
                      }}
                    >
                      💎 Premium
                    </Button>
                  }
                >
                  <Typography variant="body2">
                    <strong>Want fast response?</strong> Make it a priority lead!
                  </Typography>
                </Alert>
              ) : (
                // Для неавторизованных - показываем с призывом к регистрации
                <Alert 
                  severity="info" 
                  icon={<StarIcon sx={{ color: 'warning.main' }} />}
                  action={
                    <Button
                      size="small"
                      onClick={() => navigate('/register')}
                      sx={{ 
                        fontWeight: 600,
                        color: 'warning.main',
                      }}
                    >
                      Register
                    </Button>
                  }
                >
                  <Typography variant="body2">
                    <strong>Want fast response?</strong> Register as a client to use Premium priority leads!
                  </Typography>
                </Alert>
              )}

              {premiumSessionId && (
                <Chip 
                  label="✅ Premium lead paid" 
                  color="success"
                  icon={<StarIcon />}
                  sx={{ fontWeight: 'bold' }}
                />
              )}

              <Button 
                variant="contained" 
                onClick={onSendLead} 
                disabled={leadState.isLoading}
                sx={{
                  fontWeight: 600,
                  background: premiumSessionId 
                    ? 'linear-gradient(45deg, #FE6B8B 30%, #FF8E53 90%)'
                    : undefined,
                  boxShadow: isDark 
                    ? '0 2px 8px rgba(255, 138, 80, 0.3)' 
                    : '0 2px 8px rgba(74, 144, 226, 0.3)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: isDark 
                      ? '0 4px 12px rgba(255, 138, 80, 0.4)' 
                      : '0 4px 12px rgba(74, 144, 226, 0.4)',
                  },
                }}
              >
                {leadState.isLoading ? 'Sending...' : premiumSessionId ? '💎 Send Premium Lead' : 'Send'}
              </Button>
              </Stack>
            </SectionCard>
          )}
        </Grid>
      </Grid>

      {/* Premium Lead Payment Dialog */}
      {masterId && (
        <PremiumLeadPayment
          open={showPremium}
          onClose={() => setShowPremium(false)}
          masterId={masterId}
          masterName={fullName}
          onSuccess={(sessionId) => {
            setPremiumSessionId(sessionId);
            setShowPremium(false);
            toast.success('💎 Premium paid! Now send your lead.');
          }}
        />
      )}
      </Box>
  );
}
