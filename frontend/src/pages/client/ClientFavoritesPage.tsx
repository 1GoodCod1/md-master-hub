import { Container, Grid } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { PageHeader } from '@/components/ui/PageHeader';
import { ErrorState } from '@/components/common/States';
import { CardsSkeleton } from '@/components/common/Skeletons';
import { useClientFavorites } from '@/hooks/client/favorites/useClientFavorites';
import FavoriteCard from '@/components/client/favorites/FavoriteCard';
import FavoritesEmptyState from '@/components/client/favorites/FavoritesEmptyState';

export default function ClientFavoritesPage() {
  const { t } = useTranslation();
  const { favoritesList, isLoading, isError, error, refetch, handleRemove } = useClientFavorites();

  if (isLoading) return <CardsSkeleton count={5} />;
  if (isError) return <ErrorState error={error as any} onRetry={refetch} />;

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <PageHeader
        title={t('clientDashboard.favorites')}
        subtitle={t('clientDashboard.favoritesSubtitle')}
      />

      {favoritesList.length === 0 ? (
        <FavoritesEmptyState />
      ) : (
        <Grid container spacing={3}>
          {favoritesList.map((fav: any) => (
            <Grid item xs={12} sm={6} md={4} key={fav.id}>
              <FavoriteCard favorite={fav} onRemove={handleRemove} />
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
}
