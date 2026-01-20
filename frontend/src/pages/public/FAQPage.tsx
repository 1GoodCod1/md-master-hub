import { Container, Typography, Accordion, AccordionSummary, AccordionDetails, Paper, Link, Fade } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { PageHeader } from '@/components/ui/PageHeader';

export default function FAQPage() {
  const { t } = useTranslation();

  const faqs = [
    {
      question: t('faq.q1.question'),
      answer: t('faq.q1.answer'),
      hasLink: false,
    },
    {
      question: t('faq.q2.question'),
      answer: t('faq.q2.answer'),
      hasLink: false,
    },
    {
      question: t('faq.q3.question'),
      answer: t('faq.q3.answer'),
      hasLink: false,
    },
    {
      question: t('faq.q4.question'),
      answer: t('faq.q4.answer'),
      hasLink: false,
    },
    {
      question: t('faq.q5.question'),
      answer: t('faq.q5.answer'),
      hasLink: false,
    },
    {
      question: t('faq.q6.question'),
      answer: t('faq.q6.answer'),
      hasLink: false,
    },
    {
      question: t('faq.q7.question'),
      answer: t('faq.q7.answer'),
      hasLink: true,
    },
  ];

  return (
    <Fade in timeout={400}>
      <Container maxWidth="md" sx={{ py: { xs: 3, md: 4 } }}>
      <PageHeader
        title={t('faq.title')}
        subtitle={t('faq.subtitle')}
      />

      <Paper elevation={2} sx={{ borderRadius: 2, overflow: 'hidden' }}>
        {faqs.map((faq, index) => (
          <Accordion key={index} sx={{ '&:before': { display: 'none' } }}>
            <AccordionSummary
              expandIcon={<ExpandMoreIcon />}
              sx={{
                px: 3,
                py: 2,
                '&:hover': { bgcolor: 'action.hover' },
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {faq.question}
              </Typography>
            </AccordionSummary>
            <AccordionDetails sx={{ px: 3, pb: 3 }}>
              <Typography variant="body1" color="text.secondary" sx={{ whiteSpace: 'pre-line' }}>
                {faq.answer}
                {faq.hasLink && (
                  <>
                    {' '}
                    <Link
                      component={RouterLink}
                      to="/contact"
                      sx={{
                        color: 'primary.main',
                        textDecoration: 'none',
                        fontWeight: 500,
                        '&:hover': {
                          textDecoration: 'underline',
                        },
                      }}
                    >
                      {t('footer.contact')}
                    </Link>{' '}
                    {t('faq.q7.linkSuffix', { defaultValue: 'page for more details and working hours.' })}
                  </>
                )}
              </Typography>
            </AccordionDetails>
          </Accordion>
        ))}
      </Paper>
      </Container>
    </Fade>
  );
}
