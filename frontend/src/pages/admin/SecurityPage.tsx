import { useTranslation } from 'react-i18next';
import { Container } from '@mui/material';
import { PageHeader } from '@/components/ui/PageHeader';
import { SecurityManagement } from '@/components/security/SecurityManagement';

export default function SecurityPage() {
  const { t } = useTranslation();
  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <PageHeader
        title={t('admin.security.title')}
        subtitle={t('admin.security.subtitle')}
      />
      
      <SecurityManagement />
    </Container>
  );
}
