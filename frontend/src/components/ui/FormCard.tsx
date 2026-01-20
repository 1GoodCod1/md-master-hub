import React from 'react';
import { Box } from '@mui/material';
import { SectionCard } from '@/components/ui/SectionCard';

export function FormCard(props: { title: string; subtitle?: string; children: React.ReactNode; maxWidth?: number }) {
  const { title, subtitle, children, maxWidth = 520 } = props;
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', mt: { xs: 3, md: 6 } }}>
      <Box sx={{ width: '100%', maxWidth }}>
        <SectionCard title={title} subtitle={subtitle}>
          {children}
        </SectionCard>
      </Box>
    </Box>
  );
}
