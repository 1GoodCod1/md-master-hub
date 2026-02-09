import { useMemo } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Flame, ClipboardList, Users } from 'lucide-react';
import { useMastersLandingStatsQuery } from '@/features/masters/mastersApi';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface HeroSectionProps {
  isAuthed: boolean;
}

export const HeroSection = ({ isAuthed }: HeroSectionProps) => {
  const { t } = useTranslation();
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
          'inline-flex items-center justify-center gap-2 px-4 py-2 mb-6 rounded-full',
          'border-2 border-[#f5f4eb] dark:border-white/[0.08]',
          'bg-primary/10 text-sm font-semibold relative z-10',
          'text-slate-700 dark:text-slate-300'
        )}
      >
        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse shrink-0" />
        <Flame className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" strokeWidth={2} />
        {stats.statusText}
      </span>

      {/* Headline */}
      <h1
        className={cn(
          'relative z-10 font-bold mb-1 text-2xl sm:text-3xl md:text-4xl leading-tight tracking-tight',
          'text-slate-800 dark:text-slate-100'
        )}
      >
        {t('home.heroTitleLine1')}
      </h1>
      <p
        className={cn(
          'relative z-10 block font-extrabold text-3xl sm:text-4xl md:text-5xl leading-tight tracking-tight mb-4'
        )}
      >
        <span className="text-primary dark:text-amber-400">{t('home.heroTitleLine2Masters')} </span>
        <span className="text-slate-800 dark:text-slate-200">{t('home.heroTitleLine2From')}</span>
      </p>

      <p
        className={cn(
          'relative z-10 font-normal mb-8 max-w-[560px] mx-auto leading-relaxed text-[0.9375rem] md:text-[1.0625rem]',
          'text-slate-600 dark:text-slate-400'
        )}
      >
        {t('home.subtitle')}
      </p>

      {/* CTA buttons */}
      <div className="relative z-10 flex flex-col sm:flex-row gap-3 justify-center mb-10">
        <Button
          asChild
          size="lg"
          className={cn(
            'px-6 py-6 text-base font-semibold tracking-wide gap-2 transition-all hover:-translate-y-0.5',
            'bg-cta text-cta-foreground hover:bg-cta/90',
            'shadow-lg shadow-amber-900/15 hover:shadow-xl hover:shadow-amber-900/20',
            'border-2 border-transparent',
            'dark:bg-cta dark:text-cta-foreground dark:hover:bg-cta/90',
            'dark:shadow-lg dark:shadow-amber-500/15 dark:hover:shadow-amber-500/25',
            'dark:border-amber-500/20 dark:hover:border-amber-400/30'
          )}
        >
          <RouterLink to="/masters">
            <Users className="h-5 w-5 shrink-0" strokeWidth={2} />
            {t('home.findMasters')}
          </RouterLink>
        </Button>
        {!isAuthed && (
          <Button
            asChild
            variant="outline"
            size="lg"
            className={cn(
              'px-6 py-6 text-base font-semibold tracking-wide gap-2 transition-all hover:-translate-y-0.5',
              'border-2 border-cta text-cta hover:bg-cta/10 hover:border-cta/80',
              'dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-foreground',
              'dark:hover:bg-cta/15 dark:hover:border-amber-500/40 dark:hover:text-cta'
            )}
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
          {
            value: stats.verified,
            labelKey: 'statVerified',
            valueClass: 'text-primary dark:text-teal-400',
            labelClass: 'text-primary/80 dark:text-teal-400/90',
          },
          {
            value: stats.projects,
            labelKey: 'statProjects',
            valueClass: 'text-blue-700 dark:text-blue-400',
            labelClass: 'text-blue-600/90 dark:text-blue-400/80',
          },
          {
            value: stats.rating,
            labelKey: 'statRating',
            valueClass: 'text-amber-700 dark:text-amber-400',
            labelClass: 'text-amber-600/90 dark:text-amber-400/80',
          },
          {
            value: stats.support,
            labelKey: 'statSupport',
            valueClass: 'text-emerald-700 dark:text-emerald-400',
            labelClass: 'text-emerald-600/90 dark:text-emerald-400/80',
          },
        ].map(({ value, labelKey, valueClass, labelClass }) => (
          <div
            key={labelKey}
            className={cn(
              'px-6 py-4 min-w-[130px] max-w-[180px] rounded-xl',
              'border-2 border-[#f5f4eb] dark:border-white/[0.08]',
              'bg-card shadow-md shadow-black/5 dark:shadow-black/20',
              'transition-all duration-250 hover:border-[#e8e6dd] dark:hover:border-amber-500/40 hover:-translate-y-0.5'
            )}
          >
            <p className={cn('font-extrabold text-2xl tracking-tight', valueClass)}>
              {value}
            </p>
            <p className={cn('text-sm font-medium mt-0.5', labelClass)}>
              {t(`home.${labelKey}`)}
            </p>
          </div>
        ))}
      </div>

      {!isAuthed && (
        <div className="relative z-10 flex flex-row gap-6 justify-center mt-8">
          <RouterLink
            to="/login"
            className={cn(
              'text-sm font-semibold underline underline-offset-4 transition-colors',
              'text-cta decoration-cta/60 hover:decoration-cta',
              'dark:text-amber-400 dark:decoration-amber-400/60 dark:hover:decoration-amber-400'
            )}
          >
            {t('home.masterLogin')}
          </RouterLink>
          <RouterLink
            to="/register"
            className={cn(
              'text-sm font-semibold underline underline-offset-4 transition-colors',
              'text-cta decoration-cta/60 hover:decoration-cta',
              'dark:text-amber-400 dark:decoration-amber-400/60 dark:hover:decoration-amber-400'
            )}
          >
            {t('nav.register')}
          </RouterLink>
        </div>
      )}
    </div>
  );
};
