import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Slider,
  Alert,
  Stack,
  Chip,
  CircularProgress,
} from '@mui/material';
import { Star, TrendingUp, Speed } from '@mui/icons-material';
import { usePaymentsCreatePremiumLeadCheckoutMutation } from '@/features/payments/paymentsApi';

interface PremiumLeadPaymentProps {
  open: boolean;
  onClose: () => void;
  masterId: string;
  masterName: string;
  onSuccess: (sessionId: string) => void;
}

export const PremiumLeadPayment: React.FC<PremiumLeadPaymentProps> = ({
  open,
  onClose,
  masterId,
  masterName,
  onSuccess,
}) => {
  const [amount, setAmount] = useState(75);
  const [createCheckout, { isLoading }] = usePaymentsCreatePremiumLeadCheckoutMutation();

  const platformFee = Math.round(amount * 0.25);
  const masterAmount = amount - platformFee;

  const handlePayment = async () => {
    try {
      const response = await createCheckout({ masterId, amount }).unwrap();
      
      if (response.url) {
        onSuccess(response.sessionId);
        window.location.href = response.url;
      }
    } catch (error) {
      console.error('Failed to create premium lead checkout:', error);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Star sx={{ color: 'warning.main' }} />
          <Typography variant="h6">Приоритетный лид</Typography>
        </Box>
      </DialogTitle>

      <DialogContent>
        <Alert severity="info" sx={{ mb: 3 }}>
          Приоритетный лид получает максимальное внимание мастера!
        </Alert>

        <Typography variant="body2" color="text.secondary" gutterBottom>
          Мастер: <strong>{masterName}</strong>
        </Typography>

        <Box sx={{ my: 3 }}>
          <Typography variant="body2" gutterBottom>
            Сумма: <strong>{amount} MDL</strong>
          </Typography>
          <Slider
            value={amount}
            onChange={(_, value) => setAmount(value as number)}
            min={50}
            max={100}
            step={5}
            marks={[
              { value: 50, label: '50 MDL' },
              { value: 75, label: '75 MDL' },
              { value: 100, label: '100 MDL' },
            ]}
            sx={{ mt: 2 }}
          />
        </Box>

        <Stack spacing={2}>
          <Box
            sx={{
              p: 2,
              border: 1,
              borderColor: 'divider',
              borderRadius: 2,
              bgcolor: 'background.paper',
            }}
          >
            <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Мастер получит:
              </Typography>
              <Typography variant="body1" fontWeight="bold" color="success.main">
                {masterAmount} MDL
              </Typography>
            </Stack>
            <Stack direction="row" justifyContent="space-between">
              <Typography variant="body2" color="text.secondary">
                Комиссия платформы (25%):
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {platformFee} MDL
              </Typography>
            </Stack>
          </Box>

          <Typography variant="h6" sx={{ mt: 2 }}>
            Преимущества приоритетного лида:
          </Typography>

          <Stack spacing={1.5}>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
              <Speed sx={{ color: 'primary.main', fontSize: 20 }} />
              <Box>
                <Typography variant="body2" fontWeight="600">
                  Быстрый ответ
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Мастер видит что лид оплачен и отвечает в первую очередь
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
              <TrendingUp sx={{ color: 'success.main', fontSize: 20 }} />
              <Box>
                <Typography variant="body2" fontWeight="600">
                  Высокий приоритет
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Ваш запрос показывается первым в списке лидов мастера
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
              <Star sx={{ color: 'warning.main', fontSize: 20 }} />
              <Box>
                <Typography variant="body2" fontWeight="600">
                  Золотая метка
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Ваш лид выделяется среди остальных запросов
                </Typography>
              </Box>
            </Box>
          </Stack>

          <Chip
            label="💎 Рекомендуем для срочных заказов"
            color="primary"
            size="small"
            sx={{ mt: 2 }}
          />
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={isLoading}>
          Отмена
        </Button>
        <Button
          variant="contained"
          onClick={handlePayment}
          disabled={isLoading}
          sx={{
            background: 'linear-gradient(45deg, #FE6B8B 30%, #FF8E53 90%)',
            boxShadow: '0 3px 5px 2px rgba(255, 105, 135, .3)',
          }}
        >
          {isLoading ? (
            <CircularProgress size={24} color="inherit" />
          ) : (
            `Оплатить ${amount} MDL`
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
