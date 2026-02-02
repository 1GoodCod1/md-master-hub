import React from 'react';
import { Paper, PaperProps, Box, Typography, alpha, useTheme } from '@mui/material';

export interface SectionCardProps extends PaperProps {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  icon?: React.ReactNode;
}

export const SectionCard: React.FC<SectionCardProps> = ({
  title,
  subtitle,
  actions,
  icon,
  children,
  sx,
  ...rest
}) => {
  const theme = useTheme();
  const accent = theme.palette.primary.main;

  return (
    <Paper
      elevation={0}
      variant="outlined"
      sx={{
        p: 3,
        borderRadius: 2.5,
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        position: 'relative',
        overflow: 'hidden',
        transition: 'all 0.25s ease',
        '&::before': icon
          ? {
              content: '""',
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: 3,
              bgcolor: alpha(accent, 0.5),
              borderRadius: '0 2px 2px 0',
            }
          : {},
        '&:hover': {
          borderColor: alpha(accent, 0.2),
          boxShadow: `0 4px 20px ${alpha(accent, 0.06)}`,
        },
        ...sx,
      }}
      {...rest}
    >
      {(title || actions) ? (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 2,
            mb: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
            {icon && (
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: 1.5,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: alpha(accent, 0.1),
                  color: accent,
                  flexShrink: 0,
                }}
              >
                {icon}
              </Box>
            )}
            <Box>
              {title ? (
                <Typography variant="h6" sx={{ fontWeight: 700, letterSpacing: '-0.02em' }}>
                  {title}
                </Typography>
              ) : null}
              {subtitle ? (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                  {subtitle}
                </Typography>
              ) : null}
            </Box>
          </Box>
          {actions ? <Box sx={{ flexShrink: 0 }}>{actions}</Box> : null}
        </Box>
      ) : null}
      {children}
    </Paper>
  );
};
