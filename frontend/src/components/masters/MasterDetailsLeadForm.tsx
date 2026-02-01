import { useTranslation } from 'react-i18next';
import { Box, Button, IconButton, List, ListItem, ListItemSecondaryAction, ListItemText, Stack, TextField, Typography, useTheme, Alert } from '@mui/material';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import DeleteIcon from '@mui/icons-material/Delete';
import FavoriteIcon from '@mui/icons-material/Favorite';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import { SectionCard } from '@/components/ui/SectionCard';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { useLeadsSubscribeToAvailabilityMutation } from '@/features/leads/leadsApi';
import { useState } from 'react';

interface MasterDetailsLeadFormProps {
    isAuthed: boolean;
    role: string | null;
    masterId: string;
    fullName: string;
    leadSubmission: any;
    isMasterAvailable: boolean;
    availabilityStatus: string;
    onShowPremium?: () => void; // PREMIUM LEAD: optional, commented out
}

export const MasterDetailsLeadForm = ({
    isAuthed,
    role,
    masterId,
    leadSubmission,
    isMasterAvailable,
    availabilityStatus,
}: MasterDetailsLeadFormProps) => {
    const { t } = useTranslation();
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';
    const navigate = useNavigate();
    const [subscribeToAvailability, { isLoading: isSubscribing }] = useLeadsSubscribeToAvailabilityMutation();
    const [subscribed, setSubscribed] = useState(false);
    // const isClient = isAuthed && role === 'CLIENT'; // PREMIUM LEAD: unused after premium comment-out

    const {
        attach,
        setAttach,
        // premiumSessionId, // PREMIUM LEAD: commented out
        handleSendLead,
        isLoading: isSubmitting,
    } = leadSubmission;

    const handleSubscribe = async () => {
        try {
            await subscribeToAvailability({ masterId }).unwrap();
            setSubscribed(true);
            toast.success(t('masterDetails.subscribedToNotifications', 'You will be notified when this master becomes available'));
        } catch (error: any) {
            toast.error(error?.data?.message || 'Failed to subscribe');
        }
    };

    if (!isAuthed || role !== 'CLIENT') {
        return (
            <SectionCard
                title={t('masterDetails.orderAMaster')}
                subtitle={t('masterDetails.becomeClientSubtitle')}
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
                        {t('masterDetails.becomeClientTitle')}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3, maxWidth: 400, mx: 'auto', lineHeight: 1.7 }}>
                        {t('masterDetails.becomeClientDesc')}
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
                        {t('masterDetails.registerAsClient')}
                    </Button>
                </Box>
            </SectionCard>
        );
    }

    return (
        <SectionCard
            title={t('masterDetails.sendLead')}
            subtitle={t('masterDetails.sendLeadSubtitle')}
        >
            <Stack spacing={2.5}>
                {!isMasterAvailable && (
                    <Alert 
                        severity="warning"
                        action={
                            !subscribed && (
                                <Button 
                                    color="inherit" 
                                    size="small" 
                                    onClick={handleSubscribe}
                                    disabled={isSubscribing}
                                    startIcon={<NotificationsActiveIcon />}
                                >
                                    {t('masterDetails.subscribeNotify', 'Notify me')}
                                </Button>
                            )
                        }
                    >
                        <Typography variant="body2" fontWeight={600}>
                            {availabilityStatus === 'BUSY' 
                                ? t('masterDetails.masterBusyAlert', 'Master is currently busy')
                                : availabilityStatus === 'OFFLINE'
                                ? t('masterDetails.masterOfflineAlert', 'Master is offline')
                                : t('masterDetails.masterFullAlert', 'Master has reached maximum leads')}
                        </Typography>
                        {subscribed && (
                            <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
                                ✓ {t('masterDetails.subscriptionConfirmed', 'You will be notified when available')}
                            </Typography>
                        )}
                    </Alert>
                )}

                <TextField
                    id="lead_name"
                    label={t('masterDetails.yourName')}
                    fullWidth
                    disabled={!isMasterAvailable}
                    sx={{ '& .MuiOutlinedInput-root': { '&:hover fieldset': { borderColor: isDark ? '#ff8a50' : '#4A90E2' }, '&.Mui-focused fieldset': { borderColor: isDark ? '#ff8a50' : '#4A90E2' } } }}
                />
                <TextField
                    id="lead_phone"
                    label={t('masterDetails.phone')}
                    fullWidth
                    disabled={!isMasterAvailable}
                    sx={{ '& .MuiOutlinedInput-root': { '&:hover fieldset': { borderColor: isDark ? '#ff8a50' : '#4A90E2' }, '&.Mui-focused fieldset': { borderColor: isDark ? '#ff8a50' : '#4A90E2' } } }}
                />
                <TextField
                    id="lead_message"
                    label={t('masterDetails.message')}
                    fullWidth
                    multiline
                    minRows={4}
                    disabled={!isMasterAvailable}
                    sx={{ '& .MuiOutlinedInput-root': { '&:hover fieldset': { borderColor: isDark ? '#ff8a50' : '#4A90E2' }, '&.Mui-focused fieldset': { borderColor: isDark ? '#ff8a50' : '#4A90E2' } } }}
                />
                <Button
                    variant="outlined"
                    component="label"
                    startIcon={<AttachFileIcon />}
                    disabled={!isMasterAvailable}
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

                {/* PREMIUM LEAD: commented out
                {isClient ? (
                    <Alert
                        severity="info"
                        icon={<StarIcon sx={{ color: 'warning.main' }} />}
                        action={<Button size="small" onClick={onShowPremium} sx={{ fontWeight: 600, color: 'warning.main' }}>💎 Premium</Button>}
                    >
                        <Typography variant="body2"><strong>{t('masterDetails.wantFastResponse')}</strong> {t('masterDetails.makePriorityLead')}</Typography>
                    </Alert>
                ) : !isAuthed && (
                    <Alert
                        severity="info"
                        icon={<StarIcon sx={{ color: 'warning.main' }} />}
                        action={<Button size="small" onClick={() => navigate('/register')} sx={{ fontWeight: 600, color: 'warning.main' }}>{t('masterDetails.register')}</Button>}
                    >
                        <Typography variant="body2"><strong>{t('masterDetails.wantFastResponse')}</strong> {t('masterDetails.registerToUsePremium')}</Typography>
                    </Alert>
                )}
                {premiumSessionId && (
                    <Chip label={`✅ ${t('masterDetails.premiumLeadPaid')}`} color="success" icon={<StarIcon />} sx={{ fontWeight: 'bold' }} />
                )}
                */}

                <Button
                    variant="contained"
                    onClick={handleSendLead}
                    disabled={isSubmitting || !isMasterAvailable}
                    sx={{
                        fontWeight: 600,
                        boxShadow: isDark ? '0 2px 8px rgba(255, 138, 80, 0.3)' : '0 2px 8px rgba(74, 144, 226, 0.3)',
                        transition: 'all 0.3s ease',
                        '&:hover': { transform: 'translateY(-2px)', boxShadow: isDark ? '0 4px 12px rgba(255, 138, 80, 0.4)' : '0 4px 12px rgba(74, 144, 226, 0.4)' },
                    }}
                >
                    {isSubmitting ? t('masterDetails.sendSending') : t('masterDetails.send')}
                </Button>
            </Stack>
        </SectionCard>
    );
};
