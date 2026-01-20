import { Container, Typography, Box, Stack, Button, useTheme, Fade } from '@mui/material';
import { useTranslation } from 'react-i18next';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import TelegramIcon from '@mui/icons-material/Telegram';
import { Link } from '@mui/material';

export default function ContactsPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const contacts = [
    {
      icon: <EmailIcon sx={{ fontSize: 32, color: isDark ? '#ff8a50' : '#4A90E2' }} />,
      title: t('contact.email', { defaultValue: 'Email' }),
      value: 'support@moldmasters.md',
      link: 'mailto:support@moldmasters.md',
      description: t('contact.emailDescription', { defaultValue: 'Send us an email anytime' }),
    },
    {
      icon: <PhoneIcon sx={{ fontSize: 32, color: isDark ? '#ff8a50' : '#4A90E2' }} />,
      title: t('contact.phone', { defaultValue: 'Phone' }),
      value: '+373 22 123 456',
      link: 'tel:+37322123456',
      description: t('contact.phoneDescription', { defaultValue: 'Call us during business hours' }),
    },
    {
      icon: <TelegramIcon sx={{ fontSize: 32, color: isDark ? '#ff8a50' : '#4A90E2' }} />,
      title: t('contact.telegram', { defaultValue: 'Telegram' }),
      value: '@moldmasters_support',
      link: 'https://t.me/moldmasters_support',
      description: t('contact.telegramDescription', { defaultValue: 'Chat with us on Telegram' }),
    },
  ];

  return (
    <Fade in timeout={400}>
      <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', py: { xs: 4, md: 8 } }}>
      <Container maxWidth="md">
        <Box sx={{ textAlign: 'center', mb: { xs: 4, md: 6 } }}>
          <Typography
            variant="h3"
            component="h1"
            sx={{
              fontWeight: 600,
              color: 'text.primary',
              mb: 2,
              fontSize: { xs: '2rem', md: '2.5rem' },
              lineHeight: 1.2,
            }}
          >
            {t('contact.title', { defaultValue: 'Contact Us' })}
          </Typography>
          <Typography
            variant="h6"
            sx={{
              color: 'text.secondary',
              fontWeight: 400,
              maxWidth: '600px',
              mx: 'auto',
              lineHeight: 1.6,
            }}
          >
            {t('contact.subtitle', { defaultValue: 'Get in touch with us. We are here to help.' })}
          </Typography>
        </Box>

        <Stack spacing={3}>
          {contacts.map((contact, index) => (
            <Box
              key={index}
              sx={{
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: 'background.paper',
                boxShadow: isDark ? '0 1px 3px rgba(0, 0, 0, 0.3)' : '0 1px 3px rgba(0, 0, 0, 0.05)',
                p: 3,
                transition: 'all 0.25s ease',
                '&:hover': {
                  boxShadow: isDark ? '0 4px 12px rgba(0, 0, 0, 0.5)' : '0 4px 12px rgba(0, 0, 0, 0.1)',
                  transform: 'translateY(-2px)',
                },
              }}
            >
              <Stack direction="row" spacing={3} alignItems="flex-start">
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 64,
                    height: 64,
                    borderRadius: '50%',
                    bgcolor: isDark ? 'rgba(255, 138, 80, 0.15)' : 'rgba(74, 144, 226, 0.1)',
                    flexShrink: 0,
                    boxShadow: isDark 
                      ? '0 2px 8px rgba(255, 138, 80, 0.2)' 
                      : '0 2px 8px rgba(74, 144, 226, 0.15)',
                  }}
                >
                  {contact.icon}
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 600,
                      color: 'text.primary',
                      mb: 1,
                      fontSize: '1.25rem',
                    }}
                  >
                    {contact.title}
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      color: 'text.secondary',
                      mb: 1.5,
                      fontSize: '1rem',
                    }}
                  >
                    {contact.description}
                  </Typography>
                  <Button
                    component={Link}
                    href={contact.link}
                    target={contact.link.startsWith('http') ? '_blank' : undefined}
                    rel={contact.link.startsWith('http') ? 'noopener noreferrer' : undefined}
                    variant="outlined"
                    sx={{
                      borderColor: isDark ? '#ff8a50' : '#4A90E2',
                      color: isDark ? '#ff8a50' : '#4A90E2',
                      textTransform: 'none',
                      fontWeight: 500,
                      px: 3,
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        borderColor: isDark ? '#ff9d6b' : '#357ABD',
                        bgcolor: isDark ? 'rgba(255, 138, 80, 0.05)' : 'rgba(74, 144, 226, 0.05)',
                      },
                    }}
                  >
                    {contact.value}
                  </Button>
                </Box>
              </Stack>
            </Box>
          ))}
        </Stack>

        <Box
          sx={{
            mt: 6,
            textAlign: 'center',
            p: 4,
            borderRadius: 3,
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: isDark ? '0 1px 3px rgba(0, 0, 0, 0.3)' : '0 1px 3px rgba(0, 0, 0, 0.05)',
          }}
        >
          <Typography
            variant="body1"
            sx={{
              color: isDark ? '#ff8a50' : '#4A90E2',
              lineHeight: 1.7,
              mb: 2,
              fontWeight: 600,
              fontSize: '1.1rem',
            }}
          >
            {t('contact.workingHours', { defaultValue: 'Working Hours: Monday - Friday, 9:00 - 18:00' })}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: 'text.secondary',
            }}
          >
            {t('contact.responseTime', { defaultValue: 'We typically respond within 24 hours' })}
          </Typography>
        </Box>
      </Container>
      </Box>
    </Fade>
  );
}
