import { Stack, Tooltip, Button, Box, TextField, FormControl, InputLabel, Select, MenuItem, FormControlLabel, Switch, useTheme } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import DownloadIcon from '@mui/icons-material/Download';

interface UsersFiltersProps {
  qText: string;
  role: string;
  verified: boolean | null;
  banned: boolean | null;
  allUsersLength: number;
  onQTextChange: (value: string) => void;
  onRoleChange: (value: string) => void;
  onVerifiedChange: (value: boolean | null) => void;
  onBannedChange: (value: boolean | null) => void;
  onExport: () => void;
}

export default function UsersFilters({
  qText,
  role,
  verified,
  banned,
  allUsersLength,
  onQTextChange,
  onRoleChange,
  onVerifiedChange,
  onBannedChange,
  onExport,
}: UsersFiltersProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Stack direction="row" spacing={2} flexWrap="wrap" alignItems="center">
      <Tooltip title="Export users to CSV">
        <Button
          variant="outlined"
          size="small"
          startIcon={<DownloadIcon />}
          onClick={onExport}
          disabled={!allUsersLength}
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
      <FormControl size="small" sx={{ minWidth: 160 }}>
        <InputLabel>Role</InputLabel>
        <Select 
          label="Role" 
          value={role} 
          onChange={(e) => onRoleChange(String(e.target.value))}
          sx={{
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: isDark ? '#ff8a50' : '#4A90E2',
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: isDark ? '#ff8a50' : '#4A90E2',
            },
          }}
        >
          <MenuItem value="">All Roles</MenuItem>
          <MenuItem value="MASTER">Master</MenuItem>
          <MenuItem value="CLIENT">Client</MenuItem>
          <MenuItem value="ADMIN">Admin</MenuItem>
        </Select>
      </FormControl>

      <FormControlLabel
        control={
          <Switch
            checked={verified === true}
            onChange={(e) => onVerifiedChange(e.target.checked ? true : null)}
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
            checked={banned === true}
            onChange={(e) => onBannedChange(e.target.checked ? true : null)}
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
        label="Banned only"
      />
    </Stack>
  );
}
