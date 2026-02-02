import { Box, Typography, Avatar, Stack, alpha, Tooltip, IconButton } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';
import DoneIcon from '@mui/icons-material/Done';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import DownloadIcon from '@mui/icons-material/Download';
import type { ChatMessageProps as Props, MessageFile } from '@/types/chat';
import { getFileUrl, formatMessageTime, formatFileSize, isImageFile } from '@/utils/chat';

export default function ChatMessage({
  message,
  isOwn,
  showAvatar = true,
  avatarUrl,
  senderName,
}: Props) {
  const { t } = useTranslation();
  const theme = useTheme();
  const accent = theme.palette.primary.main;

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: isOwn ? 'flex-end' : 'flex-start',
        mb: 1.5,
        px: 1,
      }}
    >
      <Stack
        direction={isOwn ? 'row-reverse' : 'row'}
        spacing={1}
        alignItems="flex-end"
        sx={{ maxWidth: '75%' }}
      >
        {showAvatar && (
          <Avatar
            src={avatarUrl ? getFileUrl(avatarUrl) : undefined}
            sx={{
              width: 32,
              height: 32,
              bgcolor: isOwn ? accent : alpha(accent, 0.2),
              color: isOwn ? 'white' : accent,
              fontSize: 14,
            }}
          >
            {senderName?.[0]?.toUpperCase() || (isOwn ? 'Я' : 'М')}
          </Avatar>
        )}

        <Box
          sx={{
            bgcolor: isOwn
              ? accent
              : theme.palette.mode === 'dark'
                ? alpha(theme.palette.common.white, 0.08)
                : alpha(theme.palette.common.black, 0.04),
            color: isOwn ? 'white' : theme.palette.text.primary,
            borderRadius: 2.5,
            borderTopRightRadius: isOwn ? 4 : 20,
            borderTopLeftRadius: isOwn ? 20 : 4,
            px: 2,
            py: 1,
            position: 'relative',
            boxShadow: isOwn
              ? `0 2px 8px ${alpha(accent, 0.25)}`
              : `0 1px 4px ${alpha(theme.palette.common.black, 0.08)}`,
          }}
        >
          <Typography
            variant="body2"
            sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', lineHeight: 1.5 }}
          >
            {message.content}
          </Typography>

          {message.files && message.files.length > 0 && (
            <Stack spacing={1} sx={{ mt: 1 }}>
              {message.files.map((mf: MessageFile) => (
                <Box key={mf.id}>
                  {isImageFile(mf.file.mimetype) ? (
                    <Box
                      component="img"
                      src={getFileUrl(mf.file.path)}
                      alt={mf.file.filename}
                      sx={{
                        maxWidth: '100%',
                        maxHeight: 200,
                        borderRadius: 1,
                        cursor: 'pointer',
                      }}
                      onClick={() => window.open(getFileUrl(mf.file.path), '_blank')}
                    />
                  ) : (
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        p: 1,
                        borderRadius: 1,
                        bgcolor: isOwn
                          ? alpha(theme.palette.common.white, 0.15)
                          : alpha(accent, 0.08),
                      }}
                    >
                      <AttachFileIcon sx={{ fontSize: 18 }} />
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography
                          variant="caption"
                          sx={{
                            display: 'block',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {mf.file.filename}
                        </Typography>
                        <Typography variant="caption" sx={{ opacity: 0.7, fontSize: 10 }}>
                          {formatFileSize(mf.file.size)}
                        </Typography>
                      </Box>
                      <Tooltip title={t('common.download')}>
                        <IconButton
                          size="small"
                          component="a"
                          href={getFileUrl(mf.file.path)}
                          download={mf.file.filename}
                          sx={{ color: 'inherit' }}
                        >
                          <DownloadIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  )}
                </Box>
              ))}
            </Stack>
          )}

          <Stack
            direction="row"
            spacing={0.5}
            alignItems="center"
            justifyContent="flex-end"
            sx={{ mt: 0.5 }}
          >
            <Typography variant="caption" sx={{ fontSize: 10, opacity: 0.7 }}>
              {formatMessageTime(message.createdAt)}
            </Typography>
            {isOwn &&
              (message.readAt ? (
                <DoneAllIcon sx={{ fontSize: 14, opacity: 0.9 }} />
              ) : (
                <DoneIcon sx={{ fontSize: 14, opacity: 0.6 }} />
              ))}
          </Stack>
        </Box>
      </Stack>
    </Box>
  );
}
