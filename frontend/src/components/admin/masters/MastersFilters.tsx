import { Stack, TextField, FormControlLabel, Switch, Button, Tooltip, Box, useTheme } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import DownloadIcon from '@mui/icons-material/Download';

interface MastersFiltersProps {
  qText: string;
  verified: boolean;
  featured: boolean;
  allMastersLength: number;
  onQTextChange: (value: string) => void;
  onVerifiedChange: (value: boolean) => void;
  onFeaturedChange: (value: boolean) => void;
  onExport: () => void;
}

export default function MastersFilters({
  qText,
  verified,
  featured,
  allMastersLength,
  onQTextChange,
  onVerifiedChange,
  onFeaturedChange,
  onExport,
}: MastersFiltersProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Stack direction="row" spacing={2} flexWrap="wrap" alignItems="center">
      <Tooltip title="Export masters to CSV">
        <Button
          variant="outlined"
          size="small"
          startIcon={<DownloadIcon />}
          onClick={onExport}
          disabled={!allMastersLength}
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
          onChange={(e) => onQTextChange(e.target.value)}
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
            onChange={(e) => onVerifiedChange(e.target.checked)}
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
            onChange={(e) => onFeaturedChange(e.target.checked)}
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
  );
}
