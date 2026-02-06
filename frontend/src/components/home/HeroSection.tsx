import { useState, FormEvent, useMemo } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search, MapPin, Flame, ClipboardList, ArrowRight } from 'lucide-react';
import { useMastersLandingStatsQuery } from '@/features/masters/mastersApi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface HeroSectionProps {
  isAuthed: boolean;
}

export const HeroSection = ({ isAuthed }: HeroSectionProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const { data: landingStats } = useMastersLandingStatsQuery();

  const stats = useMemo(() => {
    if (!landingStats) {
      return {
        verified: '0+',
        projects: '0+',
        rating: '4.9',
        support: '24/7',
        statusText: t('home.heroStatus'),
      };
    }
    const {
      verifiedMastersCount,
      verifiedOnlineMastersCount,
      completedProjectsCount,
      averageRating,
    } = landingStats;
    const projectsStr =
      completedProjectsCount != null && completedProjectsCount >= 1000
        ? `${(completedProjectsCount / 1000).toFixed(completedProjectsCount >= 10000 ? 0 : 1)}K+`
        : `${completedProjectsCount ?? 0}+`;
    const ratingStr =
      averageRating != null &&
      typeof averageRating === 'number' &&
      !Number.isNaN(averageRating)
        ? averageRating.toFixed(1)
        : '4.9';
    return {
      verified: `${verifiedMastersCount ?? 0}+`,
      projects: projectsStr,
      rating: ratingStr,
      support: '24/7',
      statusText: t('home.heroStatusWithCount', {
        count: verifiedOnlineMastersCount ?? 0,
      }),
    };
  }, [landingStats, t]);

  const handleSearch = (e?: FormEvent) => {
    e?.preventDefault();
    const q = [searchQuery.trim(), locationQuery.trim()].filter(Boolean).join(' ');
    if (q) {
      navigate(`/masters?q=${encodeURIComponent(q)}`);
    } else {
      navigate('/masters');
    }
  };

  return (
    <div className="relative overflow-hidden py-12 sm:py-14 md:py-16 px-4 sm:px-6 text-center">
      {/* Gradient mesh background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse 80% 50% at 50% -20%, hsl(var(--primary) / 0.12) 0%, transparent 50%),
            radial-gradient(ellipse 60% 40% at 90% 50%, hsl(var(--primary) / 0.08) 0%, transparent 50%),
            radial-gradient(ellipse 50% 30% at 10% 80%, hsl(var(--primary) / 0.06) 0%, transparent 50%)
          `,
        }}
      />

      {/* Status pill */}
      <span
        className={cn(
          'inline-flex items-center justify-center gap-2 px-4 py-2 mb-6 rounded-full border',
          'bg-primary/10 border-primary/20 text-muted-foreground text-sm font-semibold relative z-10'
        )}
      >
        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse shrink-0" />
        <Flame className="w-4 h-4 text-primary shrink-0" strokeWidth={2} />
        {stats.statusText}
      </span>

      {/* Headline */}
      <h1 className="relative z-10 font-bold text-foreground mb-1 text-2xl sm:text-3xl md:text-4xl leading-tight tracking-tight">
        {t('home.heroTitleLine1')}
      </h1>
      <p className="relative z-10 block font-extrabold text-3xl sm:text-4xl md:text-5xl leading-tight tracking-tight mb-4">
        <span className="text-primary">{t('home.heroTitleLine2Masters')} </span>
        <span className="text-foreground">{t('home.heroTitleLine2From')}</span>
      </p>

      <p className="relative z-10 text-muted-foreground font-normal mb-8 max-w-[560px] mx-auto leading-relaxed text-[0.9375rem] md:text-[1.0625rem]">
        {t('home.subtitle')}
      </p>

      {/* Search bar - glass style */}
      <form
        onSubmit={handleSearch}
        className={cn(
          'relative z-10 flex flex-col sm:flex-row items-stretch max-w-[680px] mx-auto mb-6 rounded-2xl overflow-hidden',
          'border border-border bg-card/90 dark:bg-card/80 backdrop-blur-xl',
          'shadow-lg dark:shadow-black/30'
        )}
      >
        <div className="flex flex-1 items-center border-b sm:border-b-0 sm:border-r border-border">
          <Search className="ml-3 h-5 w-5 text-primary/70 shrink-0" strokeWidth={2} />
          <Input
            placeholder={t('home.searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="border-0 rounded-none focus-visible:ring-0 bg-transparent h-12"
          />
        </div>
        <div className="flex flex-1 items-center border-b sm:border-b-0 sm:border-r border-border">
          <MapPin className="ml-3 h-5 w-5 text-primary/70 shrink-0" strokeWidth={2} />
          <Input
            placeholder={t('home.locationPlaceholder')}
            value={locationQuery}
            onChange={(e) => setLocationQuery(e.target.value)}
            className="border-0 rounded-none focus-visible:ring-0 bg-transparent h-12"
          />
        </div>
        <Button
          type="submit"
          size="lg"
          className="rounded-none min-h-12 min-w-full sm:min-w-[140px] text-base font-semibold tracking-wide gap-2 shadow-md hover:shadow-lg transition-all bg-cta text-cta-foreground hover:bg-cta/90 dark:bg-cta dark:text-cta-foreground dark:hover:bg-cta/90"
        >
          {t('home.searchButton')}
          <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.5} />
        </Button>
      </form>

      {/* CTA buttons */}
      <div className="relative z-10 flex flex-col sm:flex-row gap-3 justify-center mb-10">
        <Button
          asChild
          size="lg"
          className="px-6 py-6 text-base font-semibold tracking-wide shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all gap-2 bg-cta text-cta-foreground hover:bg-cta/90 dark:bg-cta dark:text-cta-foreground dark:hover:bg-cta/90"
        >
          <RouterLink to="/masters">
            <Search className="h-5 w-5 shrink-0" strokeWidth={2} />
            {t('home.findMasters')}
          </RouterLink>
        </Button>
        {!isAuthed && (
          <Button
            asChild
            variant="outline"
            size="lg"
            className="px-6 py-6 text-base font-semibold tracking-wide gap-2 border-2 border-cta text-cta hover:bg-cta/10 hover:text-cta dark:border-cta dark:text-cta dark:hover:bg-cta/15 dark:hover:text-cta"
          >
            <RouterLink to="/plans">
              <ClipboardList className="h-5 w-5 shrink-0" strokeWidth={2} />
              {t('home.viewPlans')}
            </RouterLink>
          </Button>
        )}
      </div>

      {/* Stats cards */}
      <div className="relative z-10 flex flex-col sm:flex-row flex-wrap justify-center gap-3">
        {[
          { value: stats.verified, labelKey: 'statVerified' },
          { value: stats.projects, labelKey: 'statProjects' },
          { value: stats.rating, labelKey: 'statRating' },
          { value: stats.support, labelKey: 'statSupport' },
        ].map(({ value, labelKey }) => (
          <div
            key={labelKey}
            className={cn(
              'px-6 py-4 min-w-[130px] max-w-[180px] rounded-xl border border-border/80',
              'bg-card/80 dark:bg-card/60 backdrop-blur-sm',
              'transition-all duration-250 hover:border-primary/30 hover:-translate-y-0.5'
            )}
          >
            <p className="font-extrabold text-2xl text-primary tracking-tight">{value}</p>
            <p className="text-sm text-muted-foreground font-medium mt-0.5">
              {t(`home.${labelKey}`)}
            </p>
          </div>
        ))}
      </div>

      {!isAuthed && (
        <div className="relative z-10 flex flex-row gap-6 justify-center mt-8">
          <RouterLink
            to="/login"
            className="text-sm font-semibold text-cta underline underline-offset-4 decoration-cta/60 hover:decoration-cta dark:text-cta dark:decoration-cta/60 dark:hover:decoration-cta transition-colors"
          >
            {t('home.masterLogin')}
          </RouterLink>
          <RouterLink
            to="/register"
            className="text-sm font-semibold text-cta underline underline-offset-4 decoration-cta/60 hover:decoration-cta dark:text-cta dark:decoration-cta/60 dark:hover:decoration-cta transition-colors"
          >
            {t('nav.register')}
          </RouterLink>
        </div>
      )}
    </div>
  );
};
