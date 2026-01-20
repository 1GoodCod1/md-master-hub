import React from 'react';
import { Paper, PaperProps, Box, Typography } from '@mui/material';

export interface SectionCardProps extends PaperProps {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export const SectionCard: React.FC<SectionCardProps> = ({ title, subtitle, actions, children, sx, ...rest }) => {
  return (
    <Paper elevation={0} variant="outlined" sx={{ p: 2, borderRadius: 3, ...sx }} {...rest}>
      {(title || actions) ? (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 1 }}>
          <Box>
            {title ? (
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                {title}
              </Typography>
            ) : null}
            {subtitle ? (
              <Typography variant="body2" color="text.secondary">
                {subtitle}
              </Typography>
            ) : null}
          </Box>
          {actions ? <Box sx={{ display: 'flex', gap: 1 }}>{actions}</Box> : null}
        </Box>
      ) : null}
      {children}
    </Paper>
  );
};
