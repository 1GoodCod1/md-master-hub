import React from 'react';
import RefreshIcon from '@mui/icons-material/Refresh';
import { Box, Button } from '@mui/material';
import { GridToolbarContainer, GridToolbarQuickFilter, GridToolbarExport } from '@mui/x-data-grid';

export const DataGridToolbar: React.FC<{ onRefresh?: () => void }> = ({ onRefresh }) => {
  return (
    <GridToolbarContainer sx={{ p: 1, gap: 1, justifyContent: 'space-between' }}>
      <GridToolbarQuickFilter debounceMs={400} />
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
        <GridToolbarExport />
        {onRefresh ? (
          <Button size="small" startIcon={<RefreshIcon />} onClick={onRefresh}>
            Refresh
          </Button>
        ) : null}
      </Box>
    </GridToolbarContainer>
  );
};
