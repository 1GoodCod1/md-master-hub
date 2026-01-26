import { Box, Stack, Typography } from '@mui/material';
import { ReactNode } from 'react';
import VerifiedIcon from '@mui/icons-material/Verified';

interface AccountInfoFieldProps {
  icon: ReactNode;
  label: string;
  value: string | ReactNode;
  verified?: boolean;
  verificationComponent?: ReactNode;
}

export default function AccountInfoField({ 
  icon, 
  label, 
  value, 
  verified, 
  verificationComponent 
}: AccountInfoFieldProps) {
  return (
    <Box>
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
        {icon}
        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
          {label}
        </Typography>
        {verified && (
          <VerifiedIcon sx={{ fontSize: 18, color: 'success.main' }} />
        )}
      </Stack>
      <Typography
        variant="body1"
        sx={{
          fontWeight: 500,
          color: 'text.primary',
          pl: 4.5,
        }}
      >
        {value}
      </Typography>
      {verificationComponent}
    </Box>
  );
}
