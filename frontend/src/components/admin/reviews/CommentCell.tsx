import { Typography, Tooltip } from '@mui/material';

interface CommentCellProps {
  comment: string | null | undefined;
}

export default function CommentCell({ comment }: CommentCellProps) {
  const commentText = comment || '—';

  return (
    <Tooltip title={commentText} placement="top">
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          fontSize: '0.85rem',
        }}
      >
        {commentText}
      </Typography>
    </Tooltip>
  );
}
