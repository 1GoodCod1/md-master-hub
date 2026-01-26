import { Box } from '@mui/material';

interface FeaturesCellProps {
  features: string[] | undefined;
}

export default function FeaturesCell({ features }: FeaturesCellProps) {
  const featuresArray = Array.isArray(features) ? features : [];
  
  if (featuresArray.length === 0) {
    return <span style={{ color: '#999' }}>No features</span>;
  }
  
  return (
    <Box sx={{ py: 0.5, width: '100%' }}>
      {featuresArray.map((feature: string, idx: number) => (
        <Box
          key={idx}
          sx={{
            fontSize: '0.875rem',
            py: 0.25,
            borderBottom: idx < featuresArray.length - 1 ? '1px solid' : 'none',
            borderColor: 'divider',
          }}
        >
          • {feature}
        </Box>
      ))}
    </Box>
  );
}
