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
      icon: <EmailIcon sx={{ fontSize: 28 }} />,
      title: t('contact.email'),
      value: 'support@moldmasters.md',
      link: 'mailto:support@moldmasters.md',
      description: t('contact.emailDescription'),
    },
    {
      icon: <PhoneIcon sx={{ fontSize: 28 }} />,
      title: t('contact.phone'),
      value: '+373 22 123 456',
      link: 'tel:+37322123456',
      description: t('contact.phoneDescription'),
    },
    {
      icon: <TelegramIcon sx={{ fontSize: 28 }} />,
      title: t('contact.telegram'),
      value: '@moldmasters_support',
      link: 'https://t.me/moldmasters_support',
      description: t('contact.telegramDescription'),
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
            {t('contact.title')}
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
            {t('contact.subtitle')}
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
                    borderRadius: 2,
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                    flexShrink: 0,
                    '& .MuiSvgIcon-root': { color: 'inherit', fontSize: 28 },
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
                      borderColor: 'primary.main',
                      color: 'primary.main',
                      textTransform: 'none',
                      fontWeight: 500,
                      px: 3,
                      borderRadius: 2,
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        borderColor: 'primary.dark',
                        bgcolor: 'rgba(13, 148, 136, 0.06)',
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
              color: 'primary.main',
              lineHeight: 1.7,
              mb: 2,
              fontWeight: 600,
              fontSize: '1.1rem',
            }}
          >
            {t('contact.workingHours')}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: 'text.secondary',
            }}
          >
            {t('contact.responseTime')}
          </Typography>
        </Box>
      </Container>
      </Box>
    </Fade>
  );
}
