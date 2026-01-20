import { Container } from '@mui/material';
import { PageHeader } from '@/components/ui/PageHeader';
import { SecurityManagement } from '@/components/security/SecurityManagement';

export default function SecurityPage() {
  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <PageHeader
        title="Security Management"
        subtitle="Manage user bans, IP blacklists, and security settings"
      />
      
      <SecurityManagement />
    </Container>
  );
}
