import { Box, Typography } from '@mui/material';
import SecurityIcon from '@mui/icons-material/Security';

export default function AuditEmptyState() {
  return (
    <Box
      sx={{
        textAlign: 'center',
        py: 8,
        px: 3,
      }}
    >
      <SecurityIcon
        sx={{
          fontSize: 80,
          color: 'text.secondary',
          opacity: 0.3,
          mb: 2,
        }}
      />
      <Typography variant="h6" sx={{ color: 'text.primary', mb: 1, fontWeight: 600 }}>
        No Audit Logs Yet
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Audit logs will appear here when users perform actions on the platform
      </Typography>
    </Box>
  );
}
