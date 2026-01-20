import React from 'react';
import {
  FormControlLabel,
  Switch,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Stack,
  TextField,
  Box,
  Typography,
  Avatar,
  Chip,
  useTheme,
  IconButton,
  Fade,
  Paper,
  Grid,
  Tooltip,
  Slide,
} from '@mui/material';
import type { TransitionProps } from '@mui/material/transitions';
import type { GridColDef } from '@mui/x-data-grid';
import toast from 'react-hot-toast';
import { LoadingState, ErrorState } from '@/components/common/States';
import { PaginatedDataGrid } from '@/components/common/PaginatedDataGrid';
import { useAdminMastersQuery, useAdminUpdateMasterMutation } from '@/features/admin/adminApi';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import WorkIcon from '@mui/icons-material/Work';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import StarIcon from '@mui/icons-material/Star';
import PeopleIcon from '@mui/icons-material/People';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import DownloadIcon from '@mui/icons-material/Download';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CategoryIcon from '@mui/icons-material/Category';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { mediaUrl } from '@/utils/media';

// Transition for dialogs
const SlideTransition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<any, any>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export default function MastersAdminPage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const [page, setPage] = React.useState(1);
  const [limit, setLimit] = React.useState(20);

  const [verified, setVerified] = React.useState(false);
  const [featured, setFeatured] = React.useState(false);
  const [qText, setQText] = React.useState('');

  const q = useAdminMastersQuery({ page, limit, ...(verified ? { verified } : {}), ...(featured ? { featured } : {}), ...(qText ? { q: qText } : {}) } as any);
  const [update, updState] = useAdminUpdateMasterMutation();

  const [selected, setSelected] = React.useState<any>(null);

  // Calculate statistics - MUST be before any early returns
  const responseData = q.data?.data || q.data;
  const allMasters = responseData?.items || responseData?.masters || (Array.isArray(responseData) ? responseData : []);
  const totalMasters = allMasters.length;
  const verifiedMasters = allMasters.filter((m: any) => m.user?.isVerified || m.isVerified).length;
  const featuredMasters = allMasters.filter((m: any) => m.isFeatured).length;
  const avgRating = allMasters.length > 0
    ? (allMasters.reduce((sum: number, m: any) => sum + (m.avgRating || m.rating || 0), 0) / allMasters.length).toFixed(1)
    : '0.0';

  const columns: GridColDef[] = [
    {
      field: 'fullName',
      headerName: 'Master',
      flex: 1,
      minWidth: 280,
      renderCell: (params: any) => {
        const master = params.row;
        const avatarPath = master.avatarFile?.path || master.user?.avatarFile?.path;
        const avatarUrl = avatarPath ? mediaUrl(avatarPath) : master.avatarUrl;
        const hasAvatar = Boolean(avatarUrl);
        
        const firstName = master.firstName ?? '';
        const lastName = master.lastName ?? '';
        const fullName = `${firstName} ${lastName}`.trim() || master.fullName || '—';
        
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%', height: '100%' }}>
            <Avatar
              src={hasAvatar ? avatarUrl : undefined}
              sx={{
                width: 56,
                height: 56,
                background: hasAvatar ? 'transparent' : 'linear-gradient(135deg, #7B2CBF 0%, #9D4EDD 100%)',
                fontSize: '1.2rem',
                fontWeight: 600,
                borderRadius: 2,
                border: hasAvatar ? '2px solid' : 'none',
                borderColor: hasAvatar ? 'divider' : 'transparent',
                boxShadow: '0 2px 8px rgba(123, 44, 191, 0.3)',
                flexShrink: 0,
                '& img': {
                  objectFit: 'cover',
                },
              }}
            >
              {!hasAvatar && (firstName[0]?.toUpperCase() || 'M')}
            </Avatar>
            <Box sx={{ minWidth: 0, flex: 1, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              <Typography 
                variant="body2" 
                sx={{ 
                  fontWeight: 600, 
                  color: 'text.primary',
                  fontSize: '0.95rem',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  lineHeight: 1.4,
                }}
              >
                {fullName}
              </Typography>
              {master.user?.email && (
                <Typography 
                  variant="caption" 
                  color="text.secondary"
                  sx={{
                    display: 'block',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    fontSize: '0.75rem',
                    lineHeight: 1.3,
                  }}
                >
                  {master.user.email}
                </Typography>
              )}
              {master.phone && (
                <Typography 
                  variant="caption" 
                  color="text.secondary"
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    fontSize: '0.75rem',
                    lineHeight: 1.3,
                  }}
                >
                  <PhoneIcon sx={{ fontSize: 12 }} />
                  {master.phone}
                </Typography>
              )}
            </Box>
          </Box>
        );
      },
    },
    {
      field: 'category',
      headerName: 'Category',
      width: 180,
      renderCell: (params: any) => {
        const categoryName = params.row?.category?.name ?? params.row?.categoryName ?? '—';
        return (
          <Chip
            icon={<CategoryIcon sx={{ fontSize: 16 }} />}
            label={categoryName}
            size="medium"
            sx={{
              bgcolor: isDark ? 'rgba(74, 144, 226, 0.15)' : 'rgba(74, 144, 226, 0.1)',
              color: isDark ? '#6BB6FF' : '#4A90E2',
              fontWeight: 500,
              fontSize: '0.85rem',
              borderRadius: 2,
            }}
          />
        );
      },
    },
    {
      field: 'city',
      headerName: 'City',
      width: 160,
      renderCell: (params: any) => {
        const cityName = params.row?.city?.name ?? params.row?.cityName ?? '—';
        return (
          <Chip
            icon={<LocationOnIcon sx={{ fontSize: 16 }} />}
            label={cityName}
            size="medium"
            sx={{
              bgcolor: isDark ? 'rgba(156, 39, 176, 0.15)' : 'rgba(156, 39, 176, 0.1)',
              color: isDark ? '#BA68C8' : '#9C27B0',
              fontWeight: 500,
              fontSize: '0.85rem',
              borderRadius: 2,
            }}
          />
        );
      },
    },
    {
      field: 'tariff',
      headerName: 'Tariff',
      width: 120,
      renderCell: (params: any) => {
        // Ищем тариф - он в поле tariffType
        const master = params.row;
        const tariff = master?.tariffType || 
                       master?.tariff || 
                       master?.plan || 
                       'BASIC';
        
        const tariffUpper = String(tariff).toUpperCase();
        
        return (
          <Chip
            label={tariffUpper}
            size="medium"
            sx={{
              bgcolor: tariffUpper === 'VIP' 
                ? '#DC143C' 
                : tariffUpper === 'PREMIUM'
                ? '#F39C12'
                : isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)',
              color: tariffUpper === 'BASIC' ? 'text.secondary' : '#fff',
              fontWeight: 600,
              fontSize: '0.85rem',
              borderRadius: 2,
              height: 32,
              boxShadow: tariffUpper === 'VIP' 
                ? '0 2px 8px rgba(220, 20, 60, 0.3)'
                : tariffUpper === 'PREMIUM'
                ? '0 2px 8px rgba(243, 156, 18, 0.3)'
                : 'none',
            }}
          />
        );
      },
    },
    {
      field: 'rating',
      headerName: 'Rating',
      width: 130,
      cellClassName: 'rating-cell',
      renderCell: (params: any) => {
        const rating = params.row?.avgRating || params.row?.rating || 0;
        const reviewCount = params.row?.reviewCount || 0;
        if (!rating) {
          return (
            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.85rem' }}>
              No reviews
            </Typography>
          );
        }
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <StarIcon sx={{ fontSize: 20, color: '#FFB800' }} />
            <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.9rem' }}>
              {rating.toFixed(1)}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
              ({reviewCount})
            </Typography>
          </Box>
        );
      },
    },
    {
      field: 'views',
      headerName: 'Views',
      width: 110,
      cellClassName: 'views-cell',
      renderCell: (params: any) => {
        const views = params.row?.views || 0;
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <VisibilityIcon sx={{ fontSize: 18, color: isDark ? '#ff8a50' : '#4A90E2' }} />
            <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.9rem' }}>
              {views.toLocaleString()}
            </Typography>
          </Box>
        );
      },
    },
    {
      field: 'isVerified',
      headerName: 'Status',
      width: 140,
      cellClassName: 'status-cell',
      renderCell: (params: any) => {
        const isVerified = Boolean(params.value ?? params.row?.user?.isVerified);
        return (
          <Chip
            icon={isVerified ? <CheckCircleIcon sx={{ fontSize: 18, color: '#fff' }} /> : undefined}
            label={isVerified ? 'Verified' : 'Pending'}
            size="medium"
            sx={{
              bgcolor: isVerified 
                ? (isDark ? '#27AE60' : '#2ECC71')
                : (isDark ? '#F39C12' : '#F1C40F'),
              color: '#fff',
              fontWeight: 600,
              fontSize: '0.85rem',
              borderRadius: 2,
              height: 32,
              boxShadow: isVerified
                ? '0 3px 8px rgba(39, 174, 96, 0.35)'
                : '0 3px 8px rgba(243, 156, 18, 0.35)',
            }}
          />
        );
      },
    },
    {
      field: 'createdAt',
      headerName: 'Created',
      width: 180,
      renderCell: (params: any) => {
        const createdAt = params.row?.createdAt;
        if (!createdAt) return <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.9rem' }}>—</Typography>;
        const date = new Date(createdAt);
        const formatted = date.toLocaleDateString('ru-RU', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        });
        const timeFormatted = date.toLocaleTimeString('ru-RU', {
          hour: '2-digit',
          minute: '2-digit',
        });
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.3 }}>
            <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 600, fontSize: '0.9rem' }}>
              {formatted}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
              {timeFormatted}
            </Typography>
          </Box>
        );
      },
      sortable: false,
    },
  ];

  // Update master function
  const doUpdate = async () => {
    if (!selected?.id) return;
    try {
      await update({ id: selected.id } as any).unwrap();
      toast.success('Master updated successfully');
      q.refetch();
      setSelected(null);
    } catch (e: any) {
      toast.error(e?.data?.message ?? e?.message ?? 'Update failed');
    }
  };

  // Early returns after all hooks
  if (q.isLoading) return <LoadingState />;
  if (q.isError) return <ErrorState error={q.error} onRetry={q.refetch} />;

  // Export to CSV function
  const exportToCSV = () => {
    const headers = ['ID', 'Name', 'Email', 'Phone', 'Category', 'City', 'Tariff', 'Rating', 'Views', 'Verified', 'Created At'];
    const rows = allMasters.map((master: any) => [
      master.id,
      `${master.firstName || ''} ${master.lastName || ''}`.trim() || master.fullName || '-',
      master.user?.email || master.email || '-',
      master.phone || '-',
      master.category?.name || '-',
      master.city?.name || '-',
      String(master.tariffType || master.tariff || master.plan || 'BASIC').toUpperCase(),
      master.avgRating || master.rating || '0',
      master.views || '0',
      master.user?.isVerified || master.isVerified ? 'Yes' : 'No',
      master.createdAt ? new Date(master.createdAt).toLocaleString() : '-',
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map((row: any[]) => row.map((cell: any) => `"${cell}"`).join(',')),
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `masters_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast.success('Masters exported to CSV');
  };

  return (
    <Fade in timeout={400}>
      <Box>
        <PageHeader title="Masters" subtitle="Master profiles management" />
        
        {/* Statistics Cards */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Paper
              sx={{
                p: 3,
                borderRadius: 2,
                background: isDark
                  ? 'linear-gradient(135deg, rgba(123, 44, 191, 0.15) 0%, rgba(123, 44, 191, 0.05) 100%)'
                  : 'linear-gradient(135deg, rgba(106, 76, 147, 0.1) 0%, rgba(106, 76, 147, 0.02) 100%)',
                border: '1px solid',
                borderColor: isDark ? 'rgba(123, 44, 191, 0.3)' : 'rgba(106, 76, 147, 0.2)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: isDark
                    ? '0 8px 24px rgba(123, 44, 191, 0.3)'
                    : '0 8px 24px rgba(106, 76, 147, 0.2)',
                },
              }}
            >
              <Stack direction="row" alignItems="center" spacing={2}>
                <Box
                  sx={{
                    width: 56,
                    height: 56,
                    borderRadius: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'linear-gradient(135deg, #7B2CBF 0%, #9D4EDD 100%)',
                    boxShadow: '0 4px 12px rgba(123, 44, 191, 0.3)',
                  }}
                >
                  <WorkIcon sx={{ fontSize: 28, color: '#fff' }} />
                </Box>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                    {totalMasters}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                    Total Masters
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Paper
              sx={{
                p: 3,
                borderRadius: 2,
                background: isDark
                  ? 'linear-gradient(135deg, rgba(39, 174, 96, 0.15) 0%, rgba(39, 174, 96, 0.05) 100%)'
                  : 'linear-gradient(135deg, rgba(39, 174, 96, 0.1) 0%, rgba(39, 174, 96, 0.02) 100%)',
                border: '1px solid',
                borderColor: isDark ? 'rgba(39, 174, 96, 0.3)' : 'rgba(39, 174, 96, 0.2)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: isDark
                    ? '0 8px 24px rgba(39, 174, 96, 0.3)'
                    : '0 8px 24px rgba(39, 174, 96, 0.2)',
                },
              }}
            >
              <Stack direction="row" alignItems="center" spacing={2}>
                <Box
                  sx={{
                    width: 56,
                    height: 56,
                    borderRadius: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'linear-gradient(135deg, #27AE60 0%, #229954 100%)',
                    boxShadow: '0 4px 12px rgba(39, 174, 96, 0.3)',
                  }}
                >
                  <VerifiedUserIcon sx={{ fontSize: 28, color: '#fff' }} />
                </Box>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                    {verifiedMasters}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                    Verified
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Paper
              sx={{
                p: 3,
                borderRadius: 2,
                background: isDark
                  ? 'linear-gradient(135deg, rgba(255, 184, 0, 0.15) 0%, rgba(255, 184, 0, 0.05) 100%)'
                  : 'linear-gradient(135deg, rgba(255, 184, 0, 0.1) 0%, rgba(255, 184, 0, 0.02) 100%)',
                border: '1px solid',
                borderColor: isDark ? 'rgba(255, 184, 0, 0.3)' : 'rgba(255, 184, 0, 0.2)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: isDark
                    ? '0 8px 24px rgba(255, 184, 0, 0.3)'
                    : '0 8px 24px rgba(255, 184, 0, 0.2)',
                },
              }}
            >
              <Stack direction="row" alignItems="center" spacing={2}>
                <Box
                  sx={{
                    width: 56,
                    height: 56,
                    borderRadius: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'linear-gradient(135deg, #FFB800 0%, #FFA000 100%)',
                    boxShadow: '0 4px 12px rgba(255, 184, 0, 0.3)',
                  }}
                >
                  <StarIcon sx={{ fontSize: 28, color: '#fff' }} />
                </Box>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                    {avgRating}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                    Avg Rating
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Paper
              sx={{
                p: 3,
                borderRadius: 2,
                background: isDark
                  ? 'linear-gradient(135deg, rgba(220, 20, 60, 0.15) 0%, rgba(220, 20, 60, 0.05) 100%)'
                  : 'linear-gradient(135deg, rgba(220, 20, 60, 0.1) 0%, rgba(220, 20, 60, 0.02) 100%)',
                border: '1px solid',
                borderColor: isDark ? 'rgba(220, 20, 60, 0.3)' : 'rgba(220, 20, 60, 0.2)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: isDark
                    ? '0 8px 24px rgba(220, 20, 60, 0.3)'
                    : '0 8px 24px rgba(220, 20, 60, 0.2)',
                },
              }}
            >
              <Stack direction="row" alignItems="center" spacing={2}>
                <Box
                  sx={{
                    width: 56,
                    height: 56,
                    borderRadius: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'linear-gradient(135deg, #DC143C 0%, #B0122E 100%)',
                    boxShadow: '0 4px 12px rgba(220, 20, 60, 0.3)',
                  }}
                >
                  <PeopleIcon sx={{ fontSize: 28, color: '#fff' }} />
                </Box>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                    {featuredMasters}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                    Featured
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          </Grid>
        </Grid>
      <SectionCard
        title="Filters & Search"
        actions={
          <Stack direction="row" spacing={2} flexWrap="wrap" alignItems="center">
            <Tooltip title="Export masters to CSV">
              <Button
                variant="outlined"
                size="small"
                startIcon={<DownloadIcon />}
                onClick={exportToCSV}
                disabled={!allMasters.length}
                sx={{
                  borderColor: 'divider',
                  color: 'text.primary',
                  fontWeight: 500,
                  '&:hover': {
                    borderColor: isDark ? '#ff8a50' : '#4A90E2',
                    bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
                  },
                }}
              >
                Export
              </Button>
            </Tooltip>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <SearchIcon sx={{ color: isDark ? '#ff8a50' : '#4A90E2' }} />
              <TextField 
                size="small" 
                label="Search" 
                value={qText} 
                onChange={(e) => setQText(e.target.value)}
                sx={{
                  minWidth: 200,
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
            </Box>
            <FormControlLabel 
              control={
                <Switch 
                  checked={verified} 
                  onChange={(e) => setVerified(e.target.checked)}
                  sx={{
                    '& .MuiSwitch-switchBase.Mui-checked': {
                      color: isDark ? '#ff8a50' : '#4A90E2',
                    },
                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                      backgroundColor: isDark ? '#ff8a50' : '#4A90E2',
                    },
                  }}
                />
              } 
              label="Verified only" 
            />
            <FormControlLabel 
              control={
                <Switch 
                  checked={featured} 
                  onChange={(e) => setFeatured(e.target.checked)}
                  sx={{
                    '& .MuiSwitch-switchBase.Mui-checked': {
                      color: '#DC143C',
                    },
                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                      backgroundColor: '#DC143C',
                    },
                  }}
                />
              } 
              label="Featured only" 
            />
          </Stack>
        }
      >
        <PaginatedDataGrid
          data={{
            items: allMasters,
            meta: responseData?.pagination || responseData?.meta || { 
              total: allMasters.length, 
              page, 
              limit 
            },
          }}
          loading={q.isLoading}
          error={q.error}
          page={page}
          limit={limit}
          onPageChange={(p, l) => {
            setPage(p);
            setLimit(l);
          }}
          columns={columns}
          dataGridProps={{
            onRowDoubleClick: (p: any) => setSelected(p.row),
            rowHeight: 80,
            disableRowSelectionOnClick: true,
            getRowClassName: (params: any) => params.indexRelativeToCurrentPage % 2 === 0 ? 'even-row' : 'odd-row',
            sx: {
              '& .MuiDataGrid-cell': {
                display: 'flex',
                alignItems: 'center',
                cursor: 'default',
                py: 1.5,
                borderBottom: '1px solid',
                borderColor: 'divider',
                '&:hover': {
                  cursor: 'default',
                },
                '&:focus': {
                  outline: 'none',
                },
              },
              '& .MuiDataGrid-row': {
                cursor: 'default',
                minHeight: '80px !important',
                maxHeight: '80px !important',
                '&:hover': {
                  cursor: 'pointer',
                  bgcolor: isDark ? 'rgba(123, 44, 191, 0.08)' : 'rgba(106, 76, 147, 0.08)',
                },
                '&.Mui-selected': {
                  bgcolor: isDark ? 'rgba(123, 44, 191, 0.12)' : 'rgba(106, 76, 147, 0.12)',
                  '&:hover': {
                    bgcolor: isDark ? 'rgba(123, 44, 191, 0.15)' : 'rgba(106, 76, 147, 0.15)',
                  },
                },
                '&.even-row': {
                  bgcolor: isDark ? 'rgba(255, 255, 255, 0.01)' : 'rgba(0, 0, 0, 0.01)',
                },
              },
              '& .MuiDataGrid-columnHeaders': {
                bgcolor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.03)',
                borderBottom: '2px solid',
                borderColor: isDark ? 'rgba(123, 44, 191, 0.3)' : 'rgba(106, 76, 147, 0.3)',
                minHeight: '56px !important',
                maxHeight: '56px !important',
              },
              '& .MuiDataGrid-columnHeader': {
                '&:focus': {
                  outline: 'none',
                },
                '&:focus-within': {
                  outline: 'none',
                },
              },
              '& .rating-cell, & .views-cell, & .status-cell': {
                justifyContent: 'center',
              },
              '& .MuiDataGrid-virtualScroller': {
                marginTop: '56px !important',
              },
            },
          }}
        />
        
        {/* Empty State */}
        {!q.isLoading && allMasters.length === 0 && (
          <Box
            sx={{
              textAlign: 'center',
              py: 8,
              px: 3,
            }}
          >
            <WorkIcon
              sx={{
                fontSize: 80,
                color: 'text.secondary',
                opacity: 0.3,
                mb: 2,
              }}
            />
            <Typography variant="h6" sx={{ color: 'text.primary', mb: 1, fontWeight: 600 }}>
              No Masters Found
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              {verified || featured || qText
                ? 'Try adjusting your filters to see more results'
                : 'No master profiles have been created yet'}
            </Typography>
            {(verified || featured || qText) && (
              <Button
                variant="outlined"
                onClick={() => {
                  setVerified(false);
                  setFeatured(false);
                  setQText('');
                }}
                sx={{
                  borderColor: 'divider',
                  color: 'text.primary',
                  '&:hover': {
                    borderColor: isDark ? '#ff8a50' : '#4A90E2',
                    bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
                  },
                }}
              >
                Clear Filters
              </Button>
            )}
          </Box>
        )}
      </SectionCard>

      {/* Master Details Dialog */}
      <Dialog 
        open={Boolean(selected)} 
        onClose={() => setSelected(null)} 
        fullWidth 
        maxWidth="md"
        TransitionComponent={SlideTransition}
        PaperProps={{
          sx: {
            bgcolor: 'background.paper',
            borderRadius: 2,
          },
        }}
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
            Master Details
          </Typography>
          <IconButton
            size="small"
            onClick={() => setSelected(null)}
            sx={{
              color: 'text.secondary',
              '&:hover': {
                bgcolor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
              },
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ p: 3 }}>
          {selected && (
            <Stack spacing={3}>
              {/* Master Avatar and Basic Info */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, pb: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
                {(() => {
                  const avatarPath = selected.avatarFile?.path || selected.user?.avatarFile?.path;
                  const avatarUrl = avatarPath ? mediaUrl(avatarPath) : selected.avatarUrl;
                  return (
                    <Avatar
                      src={avatarUrl}
                      sx={{
                        width: 80,
                        height: 80,
                        background: avatarUrl 
                          ? 'transparent' 
                          : 'linear-gradient(135deg, #7B2CBF 0%, #9D4EDD 100%)',
                        fontSize: '2rem',
                        fontWeight: 600,
                        borderRadius: 2,
                        border: avatarUrl ? '3px solid' : 'none',
                        borderColor: avatarUrl ? 'divider' : 'transparent',
                        boxShadow: '0 4px 12px rgba(123, 44, 191, 0.3)',
                        '& img': {
                          objectFit: 'cover',
                        },
                      }}
                    >
                      {!avatarUrl && (selected.firstName?.[0]?.toUpperCase() || 'M')}
                    </Avatar>
                  );
                })()}
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                    {`${selected.firstName || ''} ${selected.lastName || ''}`.trim() || selected.fullName || '—'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    {selected.user?.email || selected.email || '—'}
                  </Typography>
                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                    {(() => {
                      // Ищем тариф - он в поле tariffType
                      const tariff = selected?.tariffType || 
                                     selected?.tariff || 
                                     selected?.plan || 
                                     'BASIC';
                      const tariffUpper = String(tariff).toUpperCase();
                      
                      return (
                        <Chip
                          label={tariffUpper}
                          size="small"
                          sx={{
                            bgcolor: tariffUpper === 'VIP' 
                              ? '#DC143C' 
                              : tariffUpper === 'PREMIUM'
                              ? '#F39C12'
                              : isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)',
                            color: tariffUpper === 'BASIC' ? 'text.secondary' : '#fff',
                            fontWeight: 600,
                            borderRadius: 2,
                            boxShadow: tariffUpper === 'VIP' 
                              ? '0 2px 8px rgba(220, 20, 60, 0.3)'
                              : tariffUpper === 'PREMIUM'
                              ? '0 2px 8px rgba(243, 156, 18, 0.3)'
                              : 'none',
                          }}
                        />
                      );
                    })()}
                    {(selected.user?.isVerified || selected.isVerified) && (
                      <Chip
                        icon={<CheckCircleIcon sx={{ fontSize: 16, color: '#fff' }} />}
                        label="Verified"
                        size="small"
                        sx={{
                          bgcolor: isDark ? '#27AE60' : '#2ECC71',
                          color: '#fff',
                          fontWeight: 600,
                          borderRadius: 2,
                          boxShadow: '0 2px 6px rgba(39, 174, 96, 0.3)',
                        }}
                      />
                    )}
                    {selected.isFeatured && (
                      <Chip
                        icon={<StarIcon sx={{ fontSize: 16, color: '#fff' }} />}
                        label="Featured"
                        size="small"
                        sx={{
                          bgcolor: '#DC143C',
                          color: '#fff',
                          fontWeight: 600,
                          borderRadius: 2,
                          boxShadow: '0 2px 6px rgba(220, 20, 60, 0.3)',
                        }}
                      />
                    )}
                  </Stack>
                </Box>
              </Box>

              {/* Profile Information */}
              <Grid container spacing={2}>
                {selected.category && (
                  <Grid item xs={12} sm={6}>
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: 1.5,
                        bgcolor: isDark ? 'rgba(74, 144, 226, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                        border: '1px solid',
                        borderColor: isDark ? 'rgba(74, 144, 226, 0.2)' : 'rgba(74, 144, 226, 0.2)',
                      }}
                    >
                      <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
                        <CategoryIcon sx={{ fontSize: 20, color: isDark ? '#6BB6FF' : '#4A90E2' }} />
                        <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                          Category
                        </Typography>
                      </Stack>
                      <Typography variant="body2" color="text.secondary" sx={{ ml: 4.5 }}>
                        {selected.category.name}
                      </Typography>
                    </Box>
                  </Grid>
                )}

                {selected.city && (
                  <Grid item xs={12} sm={6}>
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: 1.5,
                        bgcolor: isDark ? 'rgba(156, 39, 176, 0.08)' : 'rgba(156, 39, 176, 0.08)',
                        border: '1px solid',
                        borderColor: isDark ? 'rgba(156, 39, 176, 0.2)' : 'rgba(156, 39, 176, 0.2)',
                      }}
                    >
                      <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
                        <LocationOnIcon sx={{ fontSize: 20, color: isDark ? '#BA68C8' : '#9C27B0' }} />
                        <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                          City
                        </Typography>
                      </Stack>
                      <Typography variant="body2" color="text.secondary" sx={{ ml: 4.5 }}>
                        {selected.city.name}
                      </Typography>
                    </Box>
                  </Grid>
                )}

                {selected.phone && (
                  <Grid item xs={12} sm={6}>
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: 1.5,
                        bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                        border: '1px solid',
                        borderColor: isDark ? 'rgba(255, 138, 80, 0.2)' : 'rgba(74, 144, 226, 0.2)',
                      }}
                    >
                      <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
                        <PhoneIcon sx={{ fontSize: 20, color: isDark ? '#ff8a50' : '#4A90E2' }} />
                        <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                          Phone
                        </Typography>
                      </Stack>
                      <Typography variant="body2" color="text.secondary" sx={{ ml: 4.5 }}>
                        {selected.phone}
                      </Typography>
                    </Box>
                  </Grid>
                )}

                {(selected.user?.email || selected.email) && (
                  <Grid item xs={12} sm={6}>
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: 1.5,
                        bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                        border: '1px solid',
                        borderColor: isDark ? 'rgba(255, 138, 80, 0.2)' : 'rgba(74, 144, 226, 0.2)',
                      }}
                    >
                      <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
                        <EmailIcon sx={{ fontSize: 20, color: isDark ? '#ff8a50' : '#4A90E2' }} />
                        <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                          Email
                        </Typography>
                      </Stack>
                      <Typography variant="body2" color="text.secondary" sx={{ ml: 4.5 }}>
                        {selected.user?.email || selected.email}
                      </Typography>
                    </Box>
                  </Grid>
                )}
              </Grid>

              {/* Statistics */}
              <Box
                sx={{
                  p: 2.5,
                  borderRadius: 2,
                  bgcolor: isDark ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.02)',
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', mb: 2 }}>
                  Statistics
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6} sm={3}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                      Rating
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {selected.avgRating || selected.rating 
                        ? `⭐ ${(selected.avgRating || selected.rating).toFixed(1)}` 
                        : 'No reviews'}
                    </Typography>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                      Reviews
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {selected.reviewCount || 0}
                    </Typography>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                      Views
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {(selected.views || 0).toLocaleString()}
                    </Typography>
                  </Grid>
                  {selected.experienceYears !== undefined && (
                    <Grid item xs={6} sm={3}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                        Experience
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {selected.experienceYears} {selected.experienceYears === 1 ? 'year' : 'years'}
                      </Typography>
                    </Grid>
                  )}
                </Grid>
              </Box>

              {/* Description */}
              {selected.description && (
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', mb: 1 }}>
                    Description
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'pre-wrap' }}>
                    {selected.description}
                  </Typography>
                </Box>
              )}
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2.5, gap: 1 }}>
          <Button
            onClick={() => setSelected(null)}
            variant="outlined"
            sx={{
              borderColor: 'divider',
              color: 'text.primary',
              borderRadius: 2,
              px: 2,
              '&:hover': {
                borderColor: isDark ? '#ff8a50' : '#4A90E2',
                bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
              },
            }}
          >
            Close
          </Button>
          <Button
            variant="contained"
            disabled={updState.isLoading}
            onClick={doUpdate}
            sx={{
              bgcolor: isDark ? '#ff8a50' : '#4A90E2',
              color: '#fff',
              fontWeight: 600,
              borderRadius: 2,
              px: 2,
              '&:hover': {
                bgcolor: isDark ? '#ff9d6b' : '#357ABD',
              },
            }}
          >
            {updState.isLoading ? 'Updating...' : 'Update Master'}
          </Button>
        </DialogActions>
      </Dialog>
      </Box>
    </Fade>
  );
}
