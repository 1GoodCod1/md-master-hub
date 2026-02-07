import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Filter, User, MapPin, Star, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export const QuickFiltersSection = () => {
  const { t } = useTranslation();

  return (
    <div
      className={cn(
        'rounded-2xl p-6 md:p-8 border border-amber-200/50 dark:border-white/[0.08] bg-card',
        'shadow-lg shadow-amber-900/5 dark:shadow-black/20'
      )}
    >
      <div className="flex items-center gap-3 mb-2">
        <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-primary text-primary-foreground shrink-0">
          <Filter className="h-5 w-5" />
        </div>
        <h2 className="text-xl md:text-2xl font-semibold text-foreground">
          {t('home.quickFilters.title')}
        </h2>
      </div>
      <p className="text-muted-foreground font-normal mb-6 ml-0 sm:ml-14">
        {t('home.quickFilters.subtitle')}
      </p>
      <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
        <Button variant="outline" className="font-medium rounded-xl px-5 py-2.5 hover:bg-primary/10 hover:border-primary" asChild>
          <RouterLink to="/masters">
            <User className="mr-2 h-4 w-4 text-muted-foreground" />
            {t('home.quickFilters.filterByCategory')}
          </RouterLink>
        </Button>
        <Button variant="outline" className="font-medium rounded-xl px-5 py-2.5 hover:bg-primary/10 hover:border-primary" asChild>
          <RouterLink to="/masters">
            <MapPin className="mr-2 h-4 w-4 text-muted-foreground" />
            {t('home.quickFilters.filterByCity')}
          </RouterLink>
        </Button>
        <Button variant="outline" className="font-medium rounded-xl px-5 py-2.5 hover:bg-primary/10 hover:border-primary" asChild>
          <RouterLink to="/masters?sortBy=rating&sortOrder=desc">
            <Star className="mr-2 h-4 w-4 text-muted-foreground" />
            {t('home.quickFilters.sortByRating')}
          </RouterLink>
        </Button>
        <Button variant="outline" className="font-medium rounded-xl px-5 py-2.5 hover:bg-primary/10 hover:border-primary" asChild>
          <RouterLink to="/masters?sortBy=views&sortOrder=desc">
            <Eye className="mr-2 h-4 w-4 text-muted-foreground" />
            {t('home.quickFilters.sortByViews')}
          </RouterLink>
        </Button>
      </div>
    </div>
  );
};
