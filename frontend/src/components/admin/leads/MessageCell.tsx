import { Typography, Tooltip } from '@mui/material';

interface MessageCellProps {
  message: string | null | undefined;
}

export default function MessageCell({ message }: MessageCellProps) {
  const messageText = message || '—';

  return (
    <Tooltip title={messageText} placement="top">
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
        {messageText}
      </Typography>
    </Tooltip>
  );
}
