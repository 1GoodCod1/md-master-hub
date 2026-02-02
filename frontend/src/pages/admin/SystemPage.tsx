import { useTranslation } from 'react-i18next';
import {
  Stack,
  Button,
  Paper,
  Typography,
  Box,
  useTheme,
  LinearProgress,
  Chip,
  Grid,
  Card,
  CardContent,
  Fade,
  Divider,
} from '@mui/material';
import {
  useAdminSystemInfoQuery,
  useAdminListBackupsQuery,
  useAdminCreateBackupMutation,
} from '@/features/admin/adminApi';
import { useAppSelector } from '@/app/hooks';
import { env } from '@/services/env';
import { formatTimeOnly, formatDateTimeString, getLocaleFromLanguage } from '@/utils/date';
import { LoadingState, ErrorState } from '@/components/common/States';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import toast from 'react-hot-toast';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface SystemStats {
  database: {
    totalUsers: number;
    totalMasters: number;
    totalLeads: number;
    totalReviews: number;
    totalPayments: number;
  };
  system: {
    memory: {
      total: string;
      used: string;
      free: string;
      usage: string;
    };
    cpu: {
      load: number[];
      cores: number;
    };
    uptime: string;
    platform: string;
  };
  redis: {
    connectedClients: number;
    usedMemory: string;
    totalCommands: number;
  };
  daily: {
    newUsers: number;
    newLeads: number;
    newReviews: number;
    revenue: number;
  };
}

function StatCard({
  title,
  value,
  subtitle,
  icon,
  color,
  progress,
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: string;
  color?: string;
  progress?: number;
}) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Card
      sx={{
        height: '100%',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: isDark
            ? '0 8px 24px rgba(0, 0, 0, 0.4)'
            : '0 8px 24px rgba(0, 0, 0, 0.15)',
        },
      }}
    >
      <CardContent>
        <Stack spacing={1}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="body2" color="text.secondary" fontWeight={500}>
              {title}
            </Typography>
            {icon && <Typography variant="h5">{icon}</Typography>}
          </Stack>
          <Typography variant="h4" fontWeight={700} color={color || 'primary.main'}>
            {value}
          </Typography>
          {subtitle && (
            <Typography variant="caption" color="text.secondary">
              {subtitle}
            </Typography>
          )}
          {progress !== undefined && (
            <Box sx={{ mt: 1 }}>
              <LinearProgress
                variant="determinate"
                value={progress}
                sx={{
                  height: 6,
                  borderRadius: 3,
                  bgcolor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                  '& .MuiLinearProgress-bar': {
                    bgcolor: color || 'primary.main',
                  },
                }}
              />
              <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                {progress.toFixed(1)}%
              </Typography>
            </Box>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}

function MemoryUsageChart({ data }: { data: SystemStats['system']['memory'] }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  
  const parseBytes = (bytesStr: string): number => {
    if (!bytesStr) return 0;
    const match = bytesStr.match(/^(\d+\.?\d*)\s*([KMGT]?B)$/);
    if (!match) return 0;
    const [, value, unit] = match;
    const multipliers: { [key: string]: number } = {
      B: 1,
      KB: 1024,
      MB: 1024 ** 2,
      GB: 1024 ** 3,
      TB: 1024 ** 4,
    };
    return parseFloat(value) * (multipliers[unit] || 1);
  };

  const used = parseBytes(data.used);
  const free = parseBytes(data.free);

  const chartData = [
    { name: 'Used', value: used, fill: isDark ? '#9e9e9e' : '#4A90E2' },
    { name: 'Free', value: free, fill: isDark ? '#424242' : '#e0e0e0' },
  ];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={5}
          dataKey="value"
          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
        >
          {chartData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.fill} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: isDark ? '#252525' : '#ffffff',
            border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.12)' : '#e0e0e0'}`,
            borderRadius: 8,
          }}
          formatter={(value: number) => {
            const mb = value / (1024 ** 2);
            return `${mb.toFixed(2)} MB`;
          }}
        />
        <Legend
          wrapperStyle={{ color: isDark ? '#e8e8e8' : '#1a1a1a' }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

function DailyMetricsChart({ data }: { data: SystemStats['daily'] }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const chartData = [
    { name: 'Users', value: data.newUsers, color: isDark ? '#9e9e9e' : '#4A90E2' },
    { name: 'Leads', value: data.newLeads, color: isDark ? '#757575' : '#6BA3E8' },
    { name: 'Reviews', value: data.newReviews, color: isDark ? '#616161' : '#357ABD' },
  ];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke={isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'} />
        <XAxis
          dataKey="name"
          stroke={isDark ? '#b0b0b0' : '#666666'}
          style={{ fontSize: '12px' }}
        />
        <YAxis
          stroke={isDark ? '#b0b0b0' : '#666666'}
          style={{ fontSize: '12px' }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: isDark ? '#252525' : '#ffffff',
            border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.12)' : '#e0e0e0'}`,
            borderRadius: 8,
          }}
          labelStyle={{ color: isDark ? '#e8e8e8' : '#1a1a1a' }}
        />
        <Bar dataKey="value" radius={[8, 8, 0, 0]}>
          {chartData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

function DatabaseMetricsChart({ data }: { data: SystemStats['database'] }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const chartData = [
    { name: 'Users', value: data.totalUsers },
    { name: 'Masters', value: data.totalMasters },
    { name: 'Leads', value: data.totalLeads },
    { name: 'Reviews', value: data.totalReviews },
    { name: 'Payments', value: data.totalPayments },
  ];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke={isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'} />
        <XAxis
          dataKey="name"
          stroke={isDark ? '#b0b0b0' : '#666666'}
          style={{ fontSize: '12px' }}
        />
        <YAxis
          stroke={isDark ? '#b0b0b0' : '#666666'}
          style={{ fontSize: '12px' }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: isDark ? '#252525' : '#ffffff',
            border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.12)' : '#e0e0e0'}`,
            borderRadius: 8,
          }}
          labelStyle={{ color: isDark ? '#e8e8e8' : '#1a1a1a' }}
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke={isDark ? '#9e9e9e' : '#4A90E2'}
          fill={isDark ? 'rgba(158, 158, 158, 0.2)' : 'rgba(74, 144, 226, 0.2)'}
          strokeWidth={2}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function CpuLoadChart({ load }: { load: number[] }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const chartData = load.map((value, index) => ({
    name: `Core ${index + 1}`,
    load: value,
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData} layout="horizontal">
        <CartesianGrid strokeDasharray="3 3" stroke={isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'} />
        <XAxis
          type="number"
          domain={[0, 100]}
          stroke={isDark ? '#b0b0b0' : '#666666'}
          style={{ fontSize: '12px' }}
        />
        <YAxis
          type="category"
          dataKey="name"
          stroke={isDark ? '#b0b0b0' : '#666666'}
          style={{ fontSize: '12px' }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: isDark ? '#252525' : '#ffffff',
            border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.12)' : '#e0e0e0'}`,
            borderRadius: 8,
          }}
          labelStyle={{ color: isDark ? '#e8e8e8' : '#1a1a1a' }}
          formatter={(value: number) => `${value.toFixed(1)}%`}
        />
        <Bar dataKey="load" radius={[0, 8, 8, 0]}>
          {chartData.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={
                entry.load > 80
                  ? isDark
                    ? '#f44336'
                    : '#e57373'
                  : entry.load > 50
                  ? isDark
                    ? '#ff9800'
                    : '#ffb74d'
                  : isDark
                  ? '#4caf50'
                  : '#81c784'
              }
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export default function SystemPage() {
  const { t, i18n } = useTranslation();
  const locale = getLocaleFromLanguage(i18n.language);
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const accessToken = useAppSelector((state) => state.auth.tokens?.accessToken);
  
  // Real-time updates every 5 seconds
  const info = useAdminSystemInfoQuery(undefined, {
    pollingInterval: 5000,
    refetchOnMountOrArgChange: true,
  });
  const backups = useAdminListBackupsQuery(undefined, {
    pollingInterval: 30000, // Update backups every 30 seconds
  });

  // Извлекаем массив backup'ов из ответа
  // API возвращает: { success: true, data: [...], timestamp, path }
  const backupsList = backups.data?.data || (Array.isArray(backups.data) ? backups.data : []);
  const [createBackup, { isLoading: isCreatingBackup }] = useAdminCreateBackupMutation();

  const stats: SystemStats | undefined = info.data?.stats || (info.data as any)?.data?.stats;

  const handleCreateBackup = async () => {
    try {
      await createBackup({} as any).unwrap();
      toast.success(t('admin.system.backupCreated'));
      
      // Принудительно обновляем список backup'ов несколько раз
      // Это гарантирует что новый backup появится в списке
      const refetchBackups = () => {
        backups.refetch();
      };
      
      // Обновляем сразу и через небольшие задержки
      refetchBackups();
      setTimeout(refetchBackups, 500);
      setTimeout(refetchBackups, 1500);
      setTimeout(refetchBackups, 3000);
    } catch (e: any) {
      toast.error(e?.data?.message ?? e?.message ?? t('admin.system.createFailed'));
    }
  };

  const handleDownloadBackup = async (filename: string) => {
    try {
      if (!accessToken) {
        toast.error(t('admin.system.authRequired'));
        return;
      }

      const response = await fetch(`${env.apiUrl}/admin/backups/${encodeURIComponent(filename)}`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || t('admin.system.downloadFailed'));
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success(t('admin.system.backupDownloaded'));
    } catch (e: any) {
      toast.error(e?.message ?? t('admin.system.downloadFailed'));
    }
  };

  const parseUsage = (usageStr: string): number => {
    if (!usageStr) return 0;
    const match = usageStr.match(/^(\d+\.?\d*)%$/);
    return match ? parseFloat(match[1]) : 0;
  };


  // Показываем загрузку только при первой загрузке
  if (info.isLoading && !info.data) {
    return <LoadingState />;
  }

  // Показываем ошибку только если нет данных вообще
  if (info.isError && !info.data) {
    return <ErrorState error={info.error as any} onRetry={info.refetch} />;
  }

  return (
    <Fade in timeout={400}>
      <Box>
        <PageHeader
          title={t('admin.system.title')}
          subtitle={t('admin.system.subtitle')}
        />

        {/* Показываем сообщение если данные загружаются */}
        {info.isLoading && (
          <Box sx={{ mb: 3 }}>
            <Chip
              label={`⏳ ${t('admin.system.loadingSystemInfo')}`}
              sx={{
                bgcolor: isDark ? 'rgba(158, 158, 158, 0.15)' : 'rgba(74, 144, 226, 0.1)',
                color: isDark ? '#bdbdbd' : '#4A90E2',
              }}
            />
          </Box>
        )}

        {/* Real-time indicator */}
        {info.data && (
          <Box sx={{ mb: 3 }}>
            <Chip
              icon={<Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#4caf50', animation: 'pulse 2s infinite' }} />}
              label={`🔴 ${t('admin.system.liveLastUpdated')}: ${info.data.timestamp ? new Date(info.data.timestamp).toLocaleTimeString() : t('admin.system.justNow')}`}
              sx={{
                bgcolor: isDark ? 'rgba(76, 175, 80, 0.15)' : 'rgba(76, 175, 80, 0.1)',
                color: isDark ? '#81c784' : '#4caf50',
                fontWeight: 600,
                '@keyframes pulse': {
                  '0%, 100%': { opacity: 1 },
                  '50%': { opacity: 0.5 },
                },
              }}
            />
          </Box>
        )}

        {/* Показываем сообщение если данных нет */}
        {!stats && info.data && (
          <Paper
            variant="outlined"
            sx={{
              p: 3,
              mb: 3,
              textAlign: 'center',
              bgcolor: isDark ? 'rgba(255, 152, 0, 0.1)' : 'rgba(255, 152, 0, 0.05)',
            }}
          >
            <Typography variant="h6" color="warning.main" gutterBottom>
              ⚠️ {t('admin.system.systemDataNotAvailable')}
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              {t('admin.system.systemDataCouldNotLoad')}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
              Expected: info.data.stats, but got: {Object.keys(info.data || {}).join(', ') || 'empty object'}
            </Typography>
            <Button
              variant="outlined"
              onClick={() => info.refetch()}
              sx={{ mt: 2 }}
            >
              {t('admin.system.retry')}
            </Button>
            <Box sx={{ mt: 2, textAlign: 'left', maxHeight: 300, overflow: 'auto' }}>
              <Typography variant="caption" color="text.secondary" component="pre" sx={{ fontSize: '10px' }}>
                {JSON.stringify(info.data, null, 2)}
              </Typography>
            </Box>
          </Paper>
        )}

        {/* Database Stats Cards */}
        {stats && (
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                📊 {t('admin.system.databaseStatistics')}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={2.4}>
              <StatCard
                title={t('admin.system.totalUsers')}
                value={stats.database.totalUsers.toLocaleString()}
                icon="👥"
                color={isDark ? '#9e9e9e' : '#4A90E2'}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={2.4}>
              <StatCard
                title={t('admin.system.totalMasters')}
                value={stats.database.totalMasters.toLocaleString()}
                icon="🔧"
                color={isDark ? '#9e9e9e' : '#4A90E2'}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={2.4}>
              <StatCard
                title={t('admin.system.totalLeads')}
                value={stats.database.totalLeads.toLocaleString()}
                icon="📋"
                color={isDark ? '#9e9e9e' : '#4A90E2'}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={2.4}>
              <StatCard
                title={t('admin.system.totalReviews')}
                value={stats.database.totalReviews.toLocaleString()}
                icon="⭐"
                color={isDark ? '#9e9e9e' : '#4A90E2'}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={2.4}>
              <StatCard
                title={t('admin.system.totalPayments')}
                value={stats.database.totalPayments.toLocaleString()}
                icon="💳"
                color={isDark ? '#9e9e9e' : '#4A90E2'}
              />
            </Grid>
          </Grid>
        )}

        {/* System Metrics */}
        {stats && (
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} md={4}>
              <SectionCard title={`💾 ${t('admin.system.memoryUsage')}`}>
                <Stack spacing={2}>
                  <StatCard
                    title={t('admin.system.totalMemory')}
                    value={stats.system.memory.total}
                    subtitle={`Used: ${stats.system.memory.used} | Free: ${stats.system.memory.free}`}
                    progress={parseUsage(stats.system.memory.usage)}
                    color={parseUsage(stats.system.memory.usage) > 80 ? '#f44336' : isDark ? '#9e9e9e' : '#4A90E2'}
                  />
                  <MemoryUsageChart data={stats.system.memory} />
                </Stack>
              </SectionCard>
            </Grid>

            <Grid item xs={12} md={4}>
              <SectionCard title={`⚡ ${t('admin.system.cpuLoad')}`}>
                <Stack spacing={2}>
                  <StatCard
                    title={`${t('admin.system.cpuCores')}: ${stats.system.cpu.cores}`}
                    value={`Avg: ${(stats.system.cpu.load.reduce((a, b) => a + b, 0) / stats.system.cpu.load.length).toFixed(1)}%`}
                    subtitle={t('admin.system.avgLoadAcrossCores')}
                  />
                  <CpuLoadChart load={stats.system.cpu.load} />
                </Stack>
              </SectionCard>
            </Grid>

            <Grid item xs={12} md={4}>
              <SectionCard title={`🖥️ ${t('admin.system.systemInfo')}`}>
                <Stack spacing={2}>
                  <StatCard 
title={t('admin.system.systemUptime')}
                    value={stats.system.uptime}
                    icon="⏱️"
                    subtitle={`${stats.system.platform}`}
                  />
                  <Divider />
                  <Typography variant="subtitle2" fontWeight={600} sx={{ mt: 1 }}>
                    🔴 {t('admin.system.redisInfo')}
                  </Typography>
                  <StatCard
                    title={t('admin.system.connectedClients')}
                    value={stats.redis.connectedClients}
                    icon="🔴"
                    color={isDark ? '#f44336' : '#e57373'}
                  />
                  <StatCard
                    title={t('admin.system.usedMemory')}
                    value={stats.redis.usedMemory}
                    icon="💾"
                  />
                  <StatCard
                    title={t('admin.system.totalCommands')}
                    value={stats.redis.totalCommands.toLocaleString()}
                    icon="📊"
                  />
                </Stack>
              </SectionCard>
            </Grid>
          </Grid>
        )}

        {/* Daily Metrics */}
        {stats && (
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} md={6}>
              <SectionCard title={`📈 ${t('admin.system.dailyMetrics')}`}>
                <Stack spacing={2}>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <StatCard
                        title={t('admin.system.newUsersToday')}
                        value={stats.daily.newUsers}
                        color={isDark ? '#4caf50' : '#66bb6a'}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <StatCard
                        title={t('admin.system.newLeadsToday')}
                        value={stats.daily.newLeads}
                        color={isDark ? '#9e9e9e' : '#4A90E2'}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <StatCard
                        title={t('admin.system.newReviewsToday')}
                        value={stats.daily.newReviews}
                        color={isDark ? '#ff9800' : '#ffa726'}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <StatCard
                        title={t('admin.system.revenueToday')}
                        value={`${stats.daily.revenue.toFixed(2)} MDL`}
                        color={isDark ? '#4caf50' : '#66bb6a'}
                      />
                    </Grid>
                  </Grid>
                  <DailyMetricsChart data={stats.daily} />
                </Stack>
              </SectionCard>
            </Grid>

            <Grid item xs={12} md={6}>
              <SectionCard title={`🗄️ ${t('admin.system.databaseMetrics')}`}>
                <DatabaseMetricsChart data={stats.database} />
              </SectionCard>
            </Grid>
          </Grid>
        )}

        {/* Backups Section */}
        <SectionCard
          title={`💾 ${t('admin.system.backups')}`}
          subtitle={t('admin.system.manageBackups')}
          actions={
            <Button
              variant="contained"
              onClick={handleCreateBackup}
              disabled={isCreatingBackup}
              sx={{
                bgcolor: isDark ? '#9e9e9e' : '#4A90E2',
                color: isDark ? '#1a1a1a' : '#ffffff',
                '&:hover': {
                  bgcolor: isDark ? '#bdbdbd' : '#357ABD',
                },
              }}
            >
              {isCreatingBackup ? t('admin.system.creating') : t('admin.system.createBackup')}
            </Button>
          }
        >
          {backups.isLoading ? (
            <LoadingState />
          ) : backups.isError ? (
            <ErrorState error={backups.error as any} onRetry={backups.refetch} />
          ) : Array.isArray(backupsList) && backupsList.length > 0 ? (
            <Stack spacing={2}>
              {backupsList.map((backup: any, index: number) => (
                <Paper
                  key={index}
                  variant="outlined"
                  sx={{
                    p: 2,
                    transition: 'background-color 0.2s',
                    '&:hover': {
                      bgcolor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
                    },
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
                    <Stack spacing={0.5} sx={{ flex: 1 }}>
                      <Typography variant="subtitle1" fontWeight={600}>
                        {backup.filename || `Backup ${index + 1}`}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Created: {backup.created
                          ? formatDateTimeString(backup.created, locale)
                          : backup.modified
                          ? formatDateTimeString(backup.modified, locale)
                          : 'Unknown date'}
                      </Typography>
                    </Stack>
                    <Stack direction="row" spacing={1} alignItems="center">
                      {backup.size && (
                        <Chip
                          label={backup.size}
                          size="small"
                          sx={{
                            bgcolor: isDark ? 'rgba(158, 158, 158, 0.15)' : 'rgba(74, 144, 226, 0.1)',
                          }}
                        />
                      )}
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => handleDownloadBackup(backup.filename)}
                        sx={{
                          borderColor: isDark ? 'rgba(255, 255, 255, 0.23)' : 'rgba(0, 0, 0, 0.23)',
                          color: isDark ? '#e8e8e8' : '#1a1a1a',
                          '&:hover': {
                            borderColor: isDark ? '#9e9e9e' : '#4A90E2',
                            bgcolor: isDark ? 'rgba(158, 158, 158, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                          },
                        }}
                      >
                        {t('admin.system.download')}
                      </Button>
                    </Stack>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          ) : (
            <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ py: 4 }}>
              No backups available
            </Typography>
          )}
        </SectionCard>
      </Box>
    </Fade>
  );
}