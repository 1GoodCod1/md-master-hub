import { Accordion, AccordionDetails, AccordionSummary, Box, Link, Stack, Typography, useTheme } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

export const FAQSection = () => {
    const { t } = useTranslation();
    const isDark = useTheme().palette.mode === 'dark';

    const faqs = [
        { q: 'faq.q1.question', a: 'faq.q1.answer' },
        { q: 'faq.q2.question', a: 'faq.q2.answer' },
        { q: 'faq.q3.question', a: 'faq.q3.answer' },
        { q: 'faq.q4.question', a: 'faq.q4.answer' },
        { q: 'faq.q5.question', a: 'faq.q5.answer' },
        { q: 'faq.q6.question', a: 'faq.q6.answer' },
    ];

    const accordionSx = {
        '&:before': { display: 'none' },
        borderBottom: '1px solid',
        borderColor: 'divider',
        boxShadow: 'none',
    };
    const summarySx = {
        px: { xs: 2.5, sm: 3 },
        py: 2.25,
        minHeight: 56,
        '& .MuiAccordionSummary-content': { my: 2 },
        '&:hover': { bgcolor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)' },
    };
    const detailsSx = { px: { xs: 2.5, sm: 3 }, pb: 3, pt: 0.5 };

    return (
        <Box sx={{ mt: { xs: 6, md: 10 }, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Box sx={{ mb: 5, textAlign: 'center', maxWidth: 600 }}>
                <Stack direction="row" alignItems="center" justifyContent="center" spacing={1.5} sx={{ mb: 1.5 }}>
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: 40,
                            height: 40,
                            borderRadius: '50%',
                            bgcolor: isDark ? 'rgba(255, 138, 80, 0.15)' : 'rgba(74, 144, 226, 0.12)',
                            color: isDark ? '#ff8a50' : '#4A90E2',
                        }}
                    >
                        <HelpOutlineIcon sx={{ fontSize: 24 }} />
                    </Box>
                    <Typography
                        variant="h4"
                        sx={{
                            fontWeight: 600,
                            color: 'text.primary',
                            fontSize: { xs: '1.5rem', md: '1.75rem' },
                        }}
                    >
                        {t('faq.title')}
                    </Typography>
                </Stack>
                <Typography
                    variant="body1"
                    sx={{
                        color: 'text.secondary',
                        fontWeight: 400,
                        fontSize: '1rem',
                    }}
                >
                    {t('faq.subtitle')}
                </Typography>
            </Box>
            <Box
                sx={{
                    width: '100%',
                    maxWidth: 720,
                    bgcolor: 'background.paper',
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: 'divider',
                    overflow: 'hidden',
                    boxShadow: isDark ? '0 1px 3px rgba(0, 0, 0, 0.2)' : '0 2px 8px rgba(0, 0, 0, 0.06)',
                }}
            >
                {faqs.map((f, idx) => (
                    <Accordion key={idx} sx={accordionSx}>
                        <AccordionSummary
                            expandIcon={<ExpandMoreIcon sx={{ color: isDark ? '#ff8a50' : '#4A90E2', fontSize: 22 }} />}
                            sx={summarySx}
                        >
                            <Typography variant="body1" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '1.0625rem' }}>
                                {t(f.q)}
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails sx={detailsSx}>
                            <Typography variant="body1" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
                                {t(f.a)}
                            </Typography>
                        </AccordionDetails>
                    </Accordion>
                ))}
                <Accordion sx={{ ...accordionSx, borderBottom: 'none' }}>
                    <AccordionSummary
                        expandIcon={<ExpandMoreIcon sx={{ color: isDark ? '#ff8a50' : '#4A90E2', fontSize: 22 }} />}
                        sx={summarySx}
                    >
                        <Typography variant="body1" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '1.0625rem' }}>
                            {t('faq.q7.question')}
                        </Typography>
                    </AccordionSummary>
                    <AccordionDetails sx={detailsSx}>
                        <Typography variant="body1" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
                            {t('faq.q7.answer')}{' '}
                            <Link
                                component={RouterLink}
                                to="/contact"
                                sx={{
                                    color: '#4A90E2',
                                    textDecoration: 'none',
                                    fontWeight: 500,
                                    '&:hover': { textDecoration: 'underline' },
                                }}
                            >
                                {t('footer.contact')}
                            </Link>{' '}
                            {t('faq.q7.linkSuffix')}
                        </Typography>
                    </AccordionDetails>
                </Accordion>
            </Box>
        </Box>
    );
};
