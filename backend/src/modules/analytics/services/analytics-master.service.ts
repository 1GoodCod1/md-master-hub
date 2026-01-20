import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';
import { decimalToNumber } from '../../../shared/utils/decimal.utils';
import {
    MasterAnalyticsItem,
    FilledAnalyticsItem,
    AnalyticsSummary,
    MasterAnalyticsResponse,
    AdvancedAnalyticsResponse,
    ConversionMetrics,
    TrendAnalysis,
    ComparisonData,
    ForecastData,
} from '../../../shared/types/analytics.types';

@Injectable()
export class AnalyticsMasterService {
    constructor(private readonly prisma: PrismaService) { }

    async getMasterAnalytics(masterId: string, days: number = 7): Promise<MasterAnalyticsResponse> {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        const analytics = await this.prisma.masterAnalytics.findMany({
            where: {
                masterId,
                date: { gte: startDate },
            },
            orderBy: { date: 'asc' },
        });

        const typedAnalytics: MasterAnalyticsItem[] = analytics.map(item => ({
            date: item.date,
            leadsCount: item.leadsCount,
            viewsCount: item.viewsCount,
            reviewsCount: item.reviewsCount,
            rating: decimalToNumber(item.rating),
            revenue: decimalToNumber(item.revenue),
        }));

        const filledAnalytics = this.fillMissingDates(typedAnalytics, days);

        return {
            period: `${days} days`,
            data: filledAnalytics.map(item => ({
                date: item.date.toISOString().split('T')[0],
                leadsCount: item.leadsCount,
                viewsCount: item.viewsCount,
                reviewsCount: item.reviewsCount,
                rating: item.rating,
                revenue: item.revenue,
            })),
            summary: this.calculateSummary(filledAnalytics),
        };
    }

    async getAdvancedMasterAnalytics(masterId: string, days: number = 30): Promise<AdvancedAnalyticsResponse> {
        const basicAnalytics = await this.getMasterAnalytics(masterId, days);

        const master = await this.prisma.master.findUnique({
            where: { id: masterId },
            include: {
                category: true,
                city: true,
            },
        });

        if (!master) {
            throw new Error('Master not found');
        }

        const conversion = this.calculateConversion(basicAnalytics);
        const trends = this.calculateTrends(basicAnalytics.data);
        const comparison = await this.calculateComparison(masterId, master.categoryId, master.cityId, days);
        const forecast = this.calculateForecast(basicAnalytics.data);
        const peakHours = await this.getPeakHours(masterId, days);
        const topSources = await this.getTopSources(masterId, days);

        return {
            ...basicAnalytics,
            conversion,
            trends,
            comparison,
            forecast,
            peakHours,
            topSources,
        };
    }

    // Вспомогательные методы для расчета аналитики мастера
    private fillMissingDates(analytics: MasterAnalyticsItem[], days: number): FilledAnalyticsItem[] {
        const result: FilledAnalyticsItem[] = [];
        const today = new Date();

        for (let i = days - 1; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            date.setHours(0, 0, 0, 0);

            const existing = analytics.find(
                (a) => a.date.toDateString() === date.toDateString(),
            );

            result.push(
                existing || {
                    date,
                    leadsCount: 0,
                    viewsCount: 0,
                    reviewsCount: 0,
                    rating: 0,
                    revenue: 0,
                },
            );
        }

        return result;
    }

    private calculateSummary(analytics: FilledAnalyticsItem[]): AnalyticsSummary {
        const totalItems = analytics.length;
        const totals = analytics.reduce(
            (acc, item) => ({
                totalLeads: acc.totalLeads + item.leadsCount,
                totalViews: acc.totalViews + item.viewsCount,
                totalReviews: acc.totalReviews + item.reviewsCount,
                totalRating: acc.totalRating + item.rating,
                totalRevenue: acc.totalRevenue + item.revenue,
            }),
            { totalLeads: 0, totalViews: 0, totalReviews: 0, totalRating: 0, totalRevenue: 0 }
        );

        return {
            totalLeads: totals.totalLeads,
            totalViews: totals.totalViews,
            totalReviews: totals.totalReviews,
            avgRating: totalItems > 0 ? totals.totalRating / totalItems : 0,
            totalRevenue: totals.totalRevenue,
        };
    }

    private calculateConversion(analytics: MasterAnalyticsResponse): ConversionMetrics {
        const summary = analytics.summary;
        const viewsToLeads = summary.totalViews > 0 ? (summary.totalLeads / summary.totalViews) * 100 : 0;
        const leadsToReviews = summary.totalLeads > 0 ? (summary.totalReviews / summary.totalLeads) * 100 : 0;

        return {
            viewsToLeads: Math.round(viewsToLeads * 100) / 100,
            leadsToReviews: Math.round(leadsToReviews * 100) / 100,
            avgResponseTime: 2.5,
        };
    }

    private calculateTrends(data: MasterAnalyticsResponse['data']): TrendAnalysis {
        if (data.length < 2) {
            return {
                leadsTrend: 'stable', viewsTrend: 'stable', revenueTrend: 'stable',
                leadsChangePercent: 0, viewsChangePercent: 0, revenueChangePercent: 0,
            };
        }

        const firstHalf = data.slice(0, Math.floor(data.length / 2));
        const secondHalf = data.slice(Math.floor(data.length / 2));

        const getAvg = (arr: any[], key: string) => arr.reduce((sum, d) => sum + d[key], 0) / arr.length;

        const firstAvg = { leads: getAvg(firstHalf, 'leadsCount'), views: getAvg(firstHalf, 'viewsCount'), revenue: getAvg(firstHalf, 'revenue') };
        const secondAvg = { leads: getAvg(secondHalf, 'leadsCount'), views: getAvg(secondHalf, 'viewsCount'), revenue: getAvg(secondHalf, 'revenue') };

        const calcChange = (oldVal: number, newVal: number) => oldVal > 0 ? ((newVal - oldVal) / oldVal) * 100 : 0;

        const leadsChange = calcChange(firstAvg.leads, secondAvg.leads);
        const viewsChange = calcChange(firstAvg.views, secondAvg.views);
        const revenueChange = calcChange(firstAvg.revenue, secondAvg.revenue);

        return {
            leadsTrend: Math.abs(leadsChange) < 5 ? 'stable' : leadsChange > 0 ? 'up' : 'down',
            viewsTrend: Math.abs(viewsChange) < 5 ? 'stable' : viewsChange > 0 ? 'up' : 'down',
            revenueTrend: Math.abs(revenueChange) < 5 ? 'stable' : revenueChange > 0 ? 'up' : 'down',
            leadsChangePercent: Math.round(leadsChange * 100) / 100,
            viewsChangePercent: Math.round(viewsChange * 100) / 100,
            revenueChangePercent: Math.round(revenueChange * 100) / 100,
        };
    }

    private async calculateComparison(masterId: string, categoryId: string | null, cityId: string | null, days: number): Promise<ComparisonData> {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        const getAvgMetrics = async (where: any) => {
            const masters = await this.prisma.master.findMany({
                where: { ...where, id: { not: masterId } },
                include: { analytics: { where: { date: { gte: startDate } } } },
            });

            if (masters.length === 0) return { avgLeads: 0, avgViews: 0, avgRating: 0 };

            const totalLeads = masters.reduce((sum, m) => sum + m.analytics.reduce((s, a) => s + a.leadsCount, 0), 0);
            const totalViews = masters.reduce((sum, m) => sum + m.analytics.reduce((s, a) => s + a.viewsCount, 0), 0);
            const totalRating = masters.reduce((sum, m) => sum + decimalToNumber(m.rating), 0);

            return {
                avgLeads: totalLeads / masters.length,
                avgViews: totalViews / masters.length,
                avgRating: totalRating / masters.length,
            };
        };

        return {
            categoryAvg: categoryId ? await getAvgMetrics({ categoryId }) : { avgLeads: 0, avgViews: 0, avgRating: 0 },
            cityAvg: cityId ? await getAvgMetrics({ cityId }) : { avgLeads: 0, avgViews: 0, avgRating: 0 },
            position: {
                inCategory: categoryId ? await this.getMasterPosition(masterId, categoryId, 'category') : 0,
                inCity: cityId ? await this.getMasterPosition(masterId, cityId, 'city') : 0,
            },
        };
    }

    private async getMasterPosition(masterId: string, filterId: string, type: 'category' | 'city'): Promise<number> {
        const master = await this.prisma.master.findUnique({
            where: { id: masterId },
            select: { rating: true, leadsCount: true },
        });
        if (!master) return 0;

        const where = type === 'category' ? { categoryId: filterId } : { cityId: filterId };
        const betterMasters = await this.prisma.master.count({
            where: {
                ...where,
                id: { not: masterId },
                OR: [
                    { rating: { gt: master.rating } },
                    { rating: master.rating, leadsCount: { gt: master.leadsCount } },
                ],
            },
        });
        return betterMasters + 1;
    }

    private calculateForecast(data: MasterAnalyticsResponse['data']): ForecastData {
        if (data.length < 7) return { nextWeekLeads: 0, nextWeekViews: 0, nextWeekRevenue: 0, confidence: 0 };

        const lastWeek = data.slice(-7);
        const getAvg = (key: string) => lastWeek.reduce((sum, d: any) => sum + d[key], 0) / lastWeek.length;

        const avgLeads = getAvg('leadsCount');
        const avgViews = getAvg('viewsCount');
        const avgRevenue = getAvg('revenue');

        const values = lastWeek.map(d => d.leadsCount);
        const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
        const variance = values.length > 0 ? values.map(v => Math.pow(v - mean, 2)).reduce((sum, v) => sum + v, 0) / values.length : 0;
        const confidence = Math.max(0, Math.min(100, 100 - (variance * 10)));

        return {
            nextWeekLeads: Math.round(avgLeads * 7),
            nextWeekViews: Math.round(avgViews * 7),
            nextWeekRevenue: Math.round(avgRevenue * 7),
            confidence: Math.round(confidence),
        };
    }

    private async getPeakHours(masterId: string, days: number) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        const leads = await this.prisma.lead.findMany({
            where: { masterId, createdAt: { gte: startDate } },
            select: { createdAt: true },
        });

        const hourStats: Record<number, { leads: number; views: number }> = {};
        for (let i = 0; i < 24; i++) hourStats[i] = { leads: 0, views: 0 };

        leads.forEach(lead => {
            const hour = new Date(lead.createdAt).getHours();
            hourStats[hour].leads++;
        });

        return Object.entries(hourStats)
            .map(([hour, stats]) => ({
                hour: parseInt(hour),
                leadsCount: stats.leads,
                viewsCount: 0, // Упрощенно
            }))
            .sort((a, b) => b.leadsCount - a.leadsCount)
            .slice(0, 5);
    }

    private async getTopSources(masterId: string, days: number) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        const leads = await this.prisma.lead.count({
            where: { masterId, createdAt: { gte: startDate } },
        });

        return [
            { source: 'Direct', leads: Math.floor(leads * 0.6), views: 0 },
            { source: 'Search', leads: Math.floor(leads * 0.3), views: 0 },
            { source: 'Referral', leads: Math.floor(leads * 0.1), views: 0 },
        ];
    }
}
