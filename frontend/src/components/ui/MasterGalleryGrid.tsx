import {
  Box,
  Card,
  CardContent,
  CardMedia,
  Chip,
  Grid,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { FileDto } from '@/types';
import { mediaUrl } from '@/utils/media';


export function MasterGalleryGrid({
  items,
  avatarFileId,
  onSetAvatar,
  onRemove,
  busyId,
  max = 15,
}: {
  items: FileDto[];
  avatarFileId: string | null;
  onSetAvatar: (fileId: string) => void;
  onRemove: (fileId: string) => void;
  busyId?: string | null;
  max?: number;
}) {
  const list = Array.isArray(items) ? items.slice(0, max) : [];

  return (
    <Grid container spacing={2}>
      {list.map((f) => {
        const isAvatar = avatarFileId && f.id === avatarFileId;
        const isBusy = busyId === f.id;

        return (
          <Grid item xs={12} sm={6} md={4} lg={3} key={f.id}>
            <Card variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden' }}>
              <Box
                onClick={() => window.open(mediaUrl((f as any).path ?? (f as any).url), '_blank')}
                sx={{
                  position: 'relative',
                  cursor: isBusy ? 'default' : 'pointer',
                  pointerEvents: isBusy ? 'none' : 'auto',
                }}
              >
                <CardMedia
                  component="img"
                  height={180}
                  image={mediaUrl((f as any).path ?? (f as any).url)}
                  alt={f.filename}
                  style={{ objectFit: 'cover' }}
                />

                <Box sx={{ position: 'absolute', top: 10, left: 10 }}>
                  {isAvatar ? <Chip size="small" color="success" label="Avatar" /> : null}
                </Box>

                <Box sx={{ position: 'absolute', top: 6, right: 6 }}>
                  <Stack direction="row" spacing={0.5}>
                    <Tooltip title="Set as avatar">
                      <span>
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            onSetAvatar(f.id);
                          }}
                          disabled={isBusy}
                          sx={{
                            bgcolor: 'background.paper',
                            border: '1px solid',
                            borderColor: 'divider',
                          }}
                        >
                          <CheckCircleOutlineIcon fontSize="small" />
                        </IconButton>
                      </span>
                    </Tooltip>

                    <Tooltip title="Remove from gallery">
                      <span>
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            onRemove(f.id);
                          }}
                          disabled={isBusy}
                          sx={{
                            bgcolor: 'background.paper',
                            border: '1px solid',
                            borderColor: 'divider',
                          }}
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </span>
                    </Tooltip>
                  </Stack>
                </Box>
              </Box>

              <CardContent sx={{ py: 1.25 }}>
                <Typography variant="body2" sx={{ fontWeight: 700 }} noWrap title={f.filename}>
                  {f.filename}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {f.size ? `${Math.round(f.size / 1024)} KB` : '—'}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        );
      })}
    </Grid>
  );
}
