import {
  Container,
  Typography,
  Paper,
  Box,
  Fade,
  Link,
  Divider,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { PageHeader } from '@/components/ui/PageHeader';

const LAST_UPDATED = '2025-01-29';

export default function PrivacyPolicyPage() {
  const { t } = useTranslation();

  const sections = [
    { title: t('privacy.section1Title'), p: [t('privacy.section1P1'), t('privacy.section1P2'), t('privacy.section1P3')] },
    { title: t('privacy.section2Title'), p: [t('privacy.section2P1')] },
    { title: t('privacy.section3Title'), p: [t('privacy.section3P1')] },
    { title: t('privacy.section4Title'), p: [t('privacy.section4P1')] },
    { title: t('privacy.section5Title'), p: [t('privacy.section5P1')] },
    { title: t('privacy.section6Title'), p: [t('privacy.section6P1')] },
    { title: t('privacy.section7Title'), p: [t('privacy.section7P1')] },
    { title: t('privacy.section8Title'), p: [t('privacy.section8P1')] },
  ];

  return (
    <Fade in timeout={400}>
      <Container maxWidth="md" sx={{ py: { xs: 3, md: 4 } }}>
        <PageHeader
          title={t('privacy.title')}
          subtitle={t('privacy.subtitle')}
          crumbs={[
            { label: t('nav.home'), to: '/' },
            { label: t('footer.privacy') },
          ]}
        />

        <Paper
          elevation={2}
          sx={{
            borderRadius: 2,
            overflow: 'hidden',
            p: { xs: 2, sm: 3, md: 4 },
          }}
        >
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mb: 2, fontWeight: 500 }}
          >
            {t('privacy.lastUpdated')}: {LAST_UPDATED}
          </Typography>

          <Typography variant="body1" sx={{ mb: 3, lineHeight: 1.75 }}>
            {t('privacy.intro')}
          </Typography>

          {sections.map((section, index) => (
            <Box key={index} sx={{ mb: 3 }}>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  color: 'primary.main',
                  mb: 1.5,
                  fontSize: '1.1rem',
                }}
              >
                {section.title}
              </Typography>
              {section.p.map((paragraph, pIndex) => (
                <Typography
                  key={pIndex}
                  variant="body1"
                  color="text.secondary"
                  sx={{ mb: 1.5, lineHeight: 1.75 }}
                >
                  {paragraph}
                </Typography>
              ))}
            </Box>
          ))}

          <Divider sx={{ my: 3 }} />

          <Typography
            variant="h6"
            sx={{ fontWeight: 700, mb: 1.5, fontSize: '1.1rem' }}
          >
            {t('privacy.contactTitle')}
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 1.5, lineHeight: 1.75 }}>
            {t('privacy.contactP1')}
          </Typography>
          <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
            <Typography component="li" variant="body1" color="text.secondary" sx={{ mb: 0.5 }}>
              {t('privacy.contactEmail')}:{' '}
              <Link
                href="mailto:support@moldmasters.md"
                sx={{ color: 'primary.main', fontWeight: 500 }}
              >
                support@moldmasters.md
              </Link>
            </Typography>
            <Typography component="li" variant="body1" color="text.secondary">
              {t('privacy.contactAddress')}:{' '}
              <Link
                component={RouterLink}
                to="/contact"
                sx={{ color: 'primary.main', fontWeight: 500 }}
              >
                /contact
              </Link>
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Fade>
  );
}
