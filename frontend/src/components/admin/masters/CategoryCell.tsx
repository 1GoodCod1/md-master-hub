import { Chip, useTheme } from '@mui/material';
import CategoryIcon from '@mui/icons-material/Category';

interface CategoryCellProps {
  category: any;
  categoryName?: string;
}

export default function CategoryCell({ category, categoryName }: CategoryCellProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  
  const name = category?.name ?? categoryName ?? '—';
  
  return (
    <Chip
      icon={<CategoryIcon sx={{ fontSize: 16 }} />}
      label={name}
      size="medium"
      sx={{
        bgcolor: isDark ? 'rgba(74, 144, 226, 0.15)' : 'rgba(74, 144, 226, 0.1)',
        color: isDark ? '#6BB6FF' : '#4A90E2',
        fontWeight: 500,
        fontSize: '0.85rem',
        borderRadius: 2,
      }}
    />
  );
}
