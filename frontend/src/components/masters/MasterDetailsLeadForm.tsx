import { Alert, Box, Button, Chip, IconButton, List, ListItem, ListItemSecondaryAction, ListItemText, Stack, TextField, Typography, useTheme } from '@mui/material';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import DeleteIcon from '@mui/icons-material/Delete';
import StarIcon from '@mui/icons-material/Star';
import FavoriteIcon from '@mui/icons-material/Favorite';
import { SectionCard } from '@/components/ui/SectionCard';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

interface MasterDetailsLeadFormProps {
    isAuthed: boolean;
    role: string | null;
    masterId: string;
    fullName: string;
    leadSubmission: any;
    onShowPremium: () => void;
}

export const MasterDetailsLeadForm = ({
    isAuthed,
    role,
    leadSubmission,
    onShowPremium,
}: MasterDetailsLeadFormProps) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';
    const navigate = useNavigate();
    const isClient = isAuthed && role === 'CLIENT';

    const {
        attach,
        setAttach,
        premiumSessionId,
        handleSendLead,
        isLoading: isSubmitting,
    } = leadSubmission;

    if (isAuthed && role !== 'CLIENT') {
        return (
            <SectionCard
                title="Order a Master"
                subtitle="Become a client and order a master for your needs"
            >
                <Box sx={{ textAlign: 'center', py: 4, px: 2 }}>
                    <Box
                        sx={{
                            width: 80,
                            height: 80,
                            borderRadius: '50%',
                            bgcolor: isDark ? 'rgba(74, 144, 226, 0.15)' : 'rgba(74, 144, 226, 0.1)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            mx: 'auto',
                            mb: 3,
                            border: '2px solid',
                            borderColor: isDark ? 'rgba(74, 144, 226, 0.3)' : 'rgba(74, 144, 226, 0.2)',
                        }}
                    >
                        <FavoriteIcon sx={{ fontSize: 40, color: isDark ? '#4A90E2' : '#1976d2' }} />
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5, color: 'text.primary' }}>
                        Become a Client to Order Masters
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3, maxWidth: 400, mx: 'auto', lineHeight: 1.7 }}>
                        To order masters and send leads, you need to register as a client. Join our community and find the perfect master for your needs!
                    </Typography>
                    <Button
                        variant="contained"
                        size="large"
                        fullWidth
                        onClick={() => navigate('/register')}
                        sx={{
                            fontWeight: 600,
                            py: 1.5,
                            background: isDark
                                ? 'linear-gradient(135deg, #4A90E2 0%, #357ABD 100%)'
                                : 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
                            boxShadow: isDark
                                ? '0 4px 12px rgba(74, 144, 226, 0.4)'
                                : '0 4px 12px rgba(25, 118, 210, 0.3)',
                            transition: 'all 0.3s ease',
                            '&:hover': {
                                transform: 'translateY(-2px)',
                                boxShadow: isDark
                                    ? '0 6px 16px rgba(74, 144, 226, 0.5)'
                                    : '0 6px 16px rgba(25, 118, 210, 0.4)',
                            },
                        }}
                    >
                        Register as Client
                    </Button>
                </Box>
            </SectionCard>
        );
    }

    return (
        <SectionCard
            title="Send a lead"
            subtitle={isAuthed ? "Contact the master in 30 seconds" : "Contact the master in 30 seconds (registration not required)"}
        >
            {!isAuthed && (
                <Alert
                    severity="info"
                    sx={{ mb: 2 }}
                    action={
                        <Button size="small" onClick={() => navigate('/register')} sx={{ fontWeight: 600 }}>
                            Register
                        </Button>
                    }
                >
                    <Typography variant="body2">
                        <strong>Tip:</strong> Register as a client for a better experience and faster responses!
                    </Typography>
                </Alert>
            )}
            <Stack spacing={2.5}>
                <TextField
                    id="lead_name"
                    label="Your name"
                    fullWidth
                    sx={{ '& .MuiOutlinedInput-root': { '&:hover fieldset': { borderColor: isDark ? '#ff8a50' : '#4A90E2' }, '&.Mui-focused fieldset': { borderColor: isDark ? '#ff8a50' : '#4A90E2' } } }}
                />
                <TextField
                    id="lead_phone"
                    label="Phone"
                    fullWidth
                    sx={{ '& .MuiOutlinedInput-root': { '&:hover fieldset': { borderColor: isDark ? '#ff8a50' : '#4A90E2' }, '&.Mui-focused fieldset': { borderColor: isDark ? '#ff8a50' : '#4A90E2' } } }}
                />
                <TextField
                    id="lead_message"
                    label="Message"
                    fullWidth
                    multiline
                    minRows={4}
                    sx={{ '& .MuiOutlinedInput-root': { '&:hover fieldset': { borderColor: isDark ? '#ff8a50' : '#4A90E2' }, '&.Mui-focused fieldset': { borderColor: isDark ? '#ff8a50' : '#4A90E2' } } }}
                />
                <Button
                    variant="outlined"
                    component="label"
                    startIcon={<AttachFileIcon />}
                    sx={{
                        borderColor: 'divider',
                        color: 'text.primary',
                        '&:hover': {
                            borderColor: isDark ? '#ff8a50' : '#4A90E2',
                            bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
                        },
                    }}
                >
                    Attach files (max 10)
                    <input
                        hidden
                        type="file"
                        multiple
                        onChange={(e) => {
                            const list = Array.from(e.target.files ?? []);
                            const currentCount = attach.length;
                            const remaining = 10 - currentCount;
                            if (remaining <= 0) {
                                toast.error('Maximum 10 files allowed');
                                return;
                            }
                            if (list.length > remaining) {
                                toast(`Only ${remaining} more file(s) can be added. ${list.length - remaining} file(s) were ignored.`, { icon: '⚠️', duration: 4000 });
                            }
                            const next = list.slice(0, remaining);
                            setAttach([...attach, ...next]);
                            e.target.value = '';
                        }}
                    />
                </Button>

                {attach.length > 0 && (
                    <Box
                        sx={{
                            mt: 1, p: 2, borderRadius: 1.5,
                            bgcolor: isDark ? 'rgba(255, 138, 80, 0.08)' : 'rgba(74, 144, 226, 0.08)',
                            border: '1px solid', borderColor: isDark ? 'rgba(255, 138, 80, 0.2)' : 'rgba(74, 144, 226, 0.2)',
                        }}
                    >
                        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
                            <AttachFileIcon sx={{ fontSize: 18, color: isDark ? '#ff8a50' : '#4A90E2' }} />
                            <Typography variant="body2" sx={{ fontWeight: 600, color: isDark ? '#ff8a50' : '#4A90E2' }}>
                                Selected files: {attach.length}/10
                            </Typography>
                        </Stack>
                        <List dense sx={{ p: 0 }}>
                            {attach.map((file: any, index: number) => (
                                <ListItem
                                    key={index}
                                    sx={{
                                        bgcolor: 'background.paper', borderRadius: 1, mb: 1,
                                        border: '1px solid', borderColor: 'divider',
                                    }}
                                >
                                    <ListItemText
                                        primary={<Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</Typography>}
                                        secondary={<Typography variant="caption" color="text.secondary">{(file.size / 1024).toFixed(2)} KB</Typography>}
                                    />
                                    <ListItemSecondaryAction>
                                        <IconButton
                                            edge="end" size="small"
                                            onClick={() => setAttach(attach.filter((_: any, i: number) => i !== index))}
                                            sx={{ color: isDark ? '#ff8a50' : '#4A90E2' }}
                                        >
                                            <DeleteIcon fontSize="small" />
                                        </IconButton>
                                    </ListItemSecondaryAction>
                                </ListItem>
                            ))}
                        </List>
                    </Box>
                )}

                {isClient ? (
                    <Alert
                        severity="info"
                        icon={<StarIcon sx={{ color: 'warning.main' }} />}
                        action={<Button size="small" onClick={onShowPremium} sx={{ fontWeight: 600, color: 'warning.main' }}>💎 Premium</Button>}
                    >
                        <Typography variant="body2"><strong>Want fast response?</strong> Make it a priority lead!</Typography>
                    </Alert>
                ) : !isAuthed && (
                    <Alert
                        severity="info"
                        icon={<StarIcon sx={{ color: 'warning.main' }} />}
                        action={<Button size="small" onClick={() => navigate('/register')} sx={{ fontWeight: 600, color: 'warning.main' }}>Register</Button>}
                    >
                        <Typography variant="body2"><strong>Want fast response?</strong> Register as a client to use Premium priority leads!</Typography>
                    </Alert>
                )}

                {premiumSessionId && (
                    <Chip label="✅ Premium lead paid" color="success" icon={<StarIcon />} sx={{ fontWeight: 'bold' }} />
                )}

                <Button
                    variant="contained"
                    onClick={handleSendLead}
                    disabled={isSubmitting}
                    sx={{
                        fontWeight: 600,
                        background: premiumSessionId ? 'linear-gradient(45deg, #FE6B8B 30%, #FF8E53 90%)' : undefined,
                        boxShadow: isDark ? '0 2px 8px rgba(255, 138, 80, 0.3)' : '0 2px 8px rgba(74, 144, 226, 0.3)',
                        transition: 'all 0.3s ease',
                        '&:hover': { transform: 'translateY(-2px)', boxShadow: isDark ? '0 4px 12px rgba(255, 138, 80, 0.4)' : '0 4px 12px rgba(74, 144, 226, 0.4)' },
                    }}
                >
                    {isSubmitting ? 'Sending...' : premiumSessionId ? '💎 Send Premium Lead' : 'Send'}
                </Button>
            </Stack>
        </SectionCard>
    );
};
