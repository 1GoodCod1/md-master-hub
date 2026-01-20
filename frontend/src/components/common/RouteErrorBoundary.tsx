import { useRouteError, isRouteErrorResponse, useNavigate } from 'react-router-dom';
import {
    Box,
    Button,
    Container,
    Typography,
    Paper,
    Stack,
    useTheme
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import RefreshIcon from '@mui/icons-material/Refresh';
import HomeIcon from '@mui/icons-material/Home';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

export function RouteErrorBoundary() {
    const error = useRouteError();
    const { t } = useTranslation();
    const navigate = useNavigate();
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    console.error('Route Error:', error);

    let errorMessage = t('common.errors.unexpected', 'An unexpected error occurred');
    let errorStatus = 500;

    if (isRouteErrorResponse(error)) {
        errorStatus = error.status;
        errorMessage = error.statusText || error.data?.message || errorMessage;
    } else if (error instanceof Error) {
        errorMessage = error.message;
    }

    // Handle dynamic import failures (ChunkLoadError)
    const isChunkError =
        errorMessage.includes('Failed to fetch dynamically imported module') ||
        errorMessage.includes('ChunkLoadError');

    const handleReload = () => {
        window.location.reload();
    };

    const handleGoHome = () => {
        navigate('/');
    };

    return (
        <Container maxWidth="sm" sx={{ py: 10 }}>
            <Paper
                elevation={0}
                sx={{
                    p: 6,
                    textAlign: 'center',
                    borderRadius: 4,
                    border: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                    boxShadow: isDark
                        ? '0 8px 32px rgba(0, 0, 0, 0.4)'
                        : '0 8px 32px rgba(0, 0, 0, 0.05)',
                }}
            >
                <Box
                    sx={{
                        mb: 4,
                        display: 'inline-flex',
                        p: 2,
                        borderRadius: '50%',
                        bgcolor: 'error.lighter',
                        color: 'error.main'
                    }}
                >
                    <ErrorOutlineIcon sx={{ fontSize: 64 }} />
                </Box>

                <Typography variant="h4" fontWeight={800} gutterBottom>
                    {isChunkError ? t('common.errors.updateTitle', 'App Update Required') : t('common.errors.errorOccurred', 'Oops! Something went wrong')}
                </Typography>

                <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                    {isChunkError
                        ? t('common.errors.updateMessage', 'A new version of the app is available or there was a network glitch. Please reload the page.')
                        : errorMessage
                    }
                </Typography>

                {isChunkError && (
                    <Typography variant="caption" display="block" sx={{ mb: 4, opacity: 0.7, fontStyle: 'italic' }}>
                        {errorMessage}
                    </Typography>
                )}

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
                    <Button
                        variant="contained"
                        size="large"
                        startIcon={<RefreshIcon />}
                        onClick={handleReload}
                        sx={{
                            px: 4,
                            py: 1.5,
                            borderRadius: 2,
                            fontWeight: 600,
                            textTransform: 'none',
                            boxShadow: theme.shadows[4]
                        }}
                    >
                        {t('common.reload', 'Reload Page')}
                    </Button>
                    <Button
                        variant="outlined"
                        size="large"
                        startIcon={<HomeIcon />}
                        onClick={handleGoHome}
                        sx={{
                            px: 4,
                            py: 1.5,
                            borderRadius: 2,
                            fontWeight: 600,
                            textTransform: 'none'
                        }}
                    >
                        {t('common.goHome', 'Back to Home')}
                    </Button>
                </Stack>
            </Paper>
        </Container>
    );
}
