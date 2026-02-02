import { useState, useRef, useCallback, useEffect, KeyboardEvent } from 'react';
import {
  Box,
  TextField,
  IconButton,
  Stack,
  Chip,
  CircularProgress,
  alpha,
  Tooltip,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import SendIcon from '@mui/icons-material/Send';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import CloseIcon from '@mui/icons-material/Close';
import { useTranslation } from 'react-i18next';
import { useFilesUploadManyMutation } from '@/features/files/filesApi';
import { TYPING_DEBOUNCE_MS, MAX_ATTACH_FILES } from '@/features/chat/constants';
import type { ChatInputProps } from '@/types/chat';

export default function ChatInput({
  onSend,
  onTyping,
  disabled = false,
  placeholder,
}: ChatInputProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const accent = theme.palette.primary.main;
  const [message, setMessage] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [uploadedFileIds, setUploadedFileIds] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [uploadFiles, { isLoading: isUploading }] = useFilesUploadManyMutation();

  const defaultPlaceholder = t('common.writeMessage');

  const handleTyping = useCallback(() => {
    if (!onTyping) return;
    onTyping(true);
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    typingTimeoutRef.current = setTimeout(() => {
      onTyping(false);
      typingTimeoutRef.current = null;
    }, TYPING_DEBOUNCE_MS);
  }, [onTyping]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
      }
    };
  }, []);

  const handleSend = async () => {
    const trimmed = message.trim();
    if (!trimmed && files.length === 0) return;

    let fileIds = [...uploadedFileIds];

    if (files.length > 0) {
      try {
        const result = await uploadFiles({ files }).unwrap();
        const items = (result as { data?: { items?: unknown[] }; items?: unknown[] })?.data?.items
          ?? (result as { items?: unknown[] })?.items
          ?? result;
        if (Array.isArray(items)) {
          const ids = items
            .map((f: { id?: string }) => f.id)
            .filter((id): id is string => Boolean(id));
          fileIds = [...fileIds, ...ids];
        }
      } catch {
        return;
      }
    }

    onSend(trimmed, fileIds.length > 0 ? fileIds : undefined);
    setMessage('');
    setFiles([]);
    setUploadedFileIds([]);

    if (onTyping) {
      onTyping(false);
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length > 0) {
      setFiles((prev) => [...prev, ...selectedFiles].slice(0, MAX_ATTACH_FILES));
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <Box
      sx={{
        p: 2,
        borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
        bgcolor: theme.palette.background.paper,
      }}
    >
      {files.length > 0 && (
        <Stack
          direction="row"
          spacing={1}
          sx={{ mb: 1.5, flexWrap: 'wrap', gap: 1 }}
        >
          {files.map((file, index) => (
            <Chip
              key={`${file.name}-${index}`}
              label={file.name.length > 20 ? `${file.name.slice(0, 17)}...` : file.name}
              size="small"
              onDelete={() => removeFile(index)}
              deleteIcon={<CloseIcon sx={{ fontSize: 16 }} />}
              sx={{
                maxWidth: 200,
                bgcolor: alpha(accent, 0.1),
                borderColor: alpha(accent, 0.3),
              }}
              variant="outlined"
            />
          ))}
        </Stack>
      )}

      <Stack direction="row" spacing={1} alignItems="flex-end">
        <Tooltip title={t('common.attachFile')}>
          <IconButton
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled || isUploading}
            sx={{
              color: 'text.secondary',
              '&:hover': { color: accent, bgcolor: alpha(accent, 0.1) },
            }}
          >
            <AttachFileIcon />
          </IconButton>
        </Tooltip>

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          multiple
          hidden
          accept="image/*,.pdf,.doc,.docx,.txt"
        />

        <TextField
          fullWidth
          multiline
          maxRows={4}
          placeholder={placeholder ?? defaultPlaceholder}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            handleTyping();
          }}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 3,
              bgcolor:
                theme.palette.mode === 'dark'
                  ? alpha(theme.palette.common.white, 0.05)
                  : alpha(theme.palette.common.black, 0.03),
              '& fieldset': { borderColor: 'transparent' },
              '&:hover fieldset': { borderColor: alpha(accent, 0.3) },
              '&.Mui-focused fieldset': { borderColor: accent, borderWidth: 1 },
            },
          }}
        />

        <IconButton
          onClick={handleSend}
          disabled={disabled || isUploading || (!message.trim() && files.length === 0)}
          sx={{
            bgcolor: accent,
            color: 'white',
            width: 44,
            height: 44,
            '&:hover': { bgcolor: theme.palette.primary.dark },
            '&.Mui-disabled': {
              bgcolor: alpha(accent, 0.3),
              color: alpha(theme.palette.common.white, 0.5),
            },
          }}
        >
          {isUploading ? (
            <CircularProgress size={20} color="inherit" />
          ) : (
            <SendIcon />
          )}
        </IconButton>
      </Stack>
    </Box>
  );
}
