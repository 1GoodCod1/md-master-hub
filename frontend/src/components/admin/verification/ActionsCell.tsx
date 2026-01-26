import { Button } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';

interface ActionsCellProps {
  id: string;
  onReview: (id: string) => void;
}

export default function ActionsCell({ id, onReview }: ActionsCellProps) {
  return (
    <Button
      variant="outlined"
      size="small"
      startIcon={<VisibilityIcon />}
      onClick={() => onReview(id)}
    >
      Review
    </Button>
  );
}
