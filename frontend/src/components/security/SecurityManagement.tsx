import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Alert,
  Stack,
  Divider,
} from '@mui/material';
import { Block } from '@mui/icons-material';
import {
  useSecurityBanUserMutation,
  useSecurityUnbanUserMutation,
  useSecurityBlacklistIpMutation,
} from '@/features/security/securityApi';

export const SecurityManagement: React.FC = () => {
  const [userId, setUserId] = useState('');
  const [banReason, setBanReason] = useState('');
  const [ipAddress, setIpAddress] = useState('');
  const [ipReason, setIpReason] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [banUserMutation, { isLoading: isBanning }] = useSecurityBanUserMutation();
  const [unbanUserMutation, { isLoading: isUnbanning }] = useSecurityUnbanUserMutation();
  const [blacklistIpMutation, { isLoading: isBlacklisting }] = useSecurityBlacklistIpMutation();

  const loading = isBanning || isUnbanning || isBlacklisting;

  const handleBanUser = async () => {
    if (!userId || !banReason) {
      setMessage({ type: 'error', text: 'Заполните все поля' });
      return;
    }

    setMessage(null);

    try {
      await banUserMutation({ userId, reason: banReason }).unwrap();
      setMessage({ type: 'success', text: 'Пользователь заблокирован' });
      setUserId('');
      setBanReason('');
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.data?.message || 'Ошибка' });
    }
  };

  const handleUnbanUser = async () => {
    if (!userId) {
      setMessage({ type: 'error', text: 'Введите ID пользователя' });
      return;
    }

    setMessage(null);

    try {
      await unbanUserMutation({ userId }).unwrap();
      setMessage({ type: 'success', text: 'Пользователь разблокирован' });
      setUserId('');
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.data?.message || 'Ошибка' });
    }
  };

  const handleBlacklistIp = async () => {
    if (!ipAddress || !ipReason) {
      setMessage({ type: 'error', text: 'Заполните все поля' });
      return;
    }

    setMessage(null);

    try {
      await blacklistIpMutation({ ipAddress, reason: ipReason }).unwrap();
      setMessage({ type: 'success', text: 'IP адрес заблокирован' });
      setIpAddress('');
      setIpReason('');
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.data?.message || 'Ошибка' });
    }
  };

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto', p: 2 }}>
      <Typography variant="h4" gutterBottom>
        Управление безопасностью
      </Typography>

      {message && (
        <Alert severity={message.type} sx={{ mb: 2 }} onClose={() => setMessage(null)}>
          {message.text}
        </Alert>
      )}

      <Stack spacing={3}>
        {/* Ban User */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Block /> Блокировка пользователя
            </Typography>
            <TextField
              fullWidth
              label="ID пользователя"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Причина блокировки"
              value={banReason}
              onChange={(e) => setBanReason(e.target.value)}
              multiline
              rows={3}
              sx={{ mb: 2 }}
            />
            <Stack direction="row" spacing={2}>
              <Button
                variant="contained"
                color="error"
                onClick={handleBanUser}
                disabled={loading}
              >
                Заблокировать
              </Button>
              <Button
                variant="outlined"
                color="success"
                onClick={handleUnbanUser}
                disabled={loading}
              >
                Разблокировать
              </Button>
            </Stack>
          </CardContent>
        </Card>

        <Divider />

        {/* Blacklist IP */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Block /> Блокировка IP адреса
            </Typography>
            <TextField
              fullWidth
              label="IP адрес"
              value={ipAddress}
              onChange={(e) => setIpAddress(e.target.value)}
              placeholder="192.168.1.1"
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Причина блокировки"
              value={ipReason}
              onChange={(e) => setIpReason(e.target.value)}
              multiline
              rows={3}
              sx={{ mb: 2 }}
            />
            <Button
              variant="contained"
              color="error"
              onClick={handleBlacklistIp}
              disabled={loading}
            >
              Заблокировать IP
            </Button>
          </CardContent>
        </Card>
      </Stack>
    </Box>
  );
};
