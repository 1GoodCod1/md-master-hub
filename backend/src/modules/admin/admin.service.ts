import { Injectable, Logger } from '@nestjs/common';
import { AdminUsersService } from './services/admin-users.service';
import { AdminMastersService } from './services/admin-masters.service';
import { AdminContentService } from './services/admin-content.service';
import { AdminAnalyticsService } from './services/admin-analytics.service';
import { AdminSystemService, SystemStats } from './services/admin-system.service';

/**
 * Главный сервис админки - координатор для специализированных сервисов
 * Делегирует вызовы соответствующим сервисам
 */
@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);

  constructor(
    private readonly usersService: AdminUsersService,
    private readonly mastersService: AdminMastersService,
    private readonly contentService: AdminContentService,
    private readonly analyticsService: AdminAnalyticsService,
    private readonly systemService: AdminSystemService,
  ) { }

  // ==================== DASHBOARD ====================

  async getDashboardData() {
    try {
      const [
        systemStats,
        recentUsers,
        recentMasters,
        recentLeads,
        recentPayments,
        activityLogs,
      ] = await Promise.all([
        this.systemService.getSystemStats(),
        this.usersService.getRecentUsers(),
        this.mastersService.getRecentMasters(),
        this.contentService.getRecentLeads(),
        this.contentService.getRecentPayments(),
        this.contentService.getRecentActivity(),
      ]);

      return {
        timestamp: new Date().toISOString(),
        stats: systemStats,
        recent: {
          users: recentUsers,
          masters: recentMasters,
          leads: recentLeads,
          payments: recentPayments,
        },
        activity: activityLogs,
      };
    } catch (error) {
      this.logger.error('Failed to get dashboard data:', error);
      throw error;
    }
  }

  async getSystemStats(): Promise<SystemStats> {
    return this.systemService.getSystemStats();
  }

  // ==================== ПОЛЬЗОВАТЕЛИ ====================

  async getUsers(filters?: {
    role?: string;
    verified?: string | boolean;
    banned?: string | boolean;
    page?: number;
    limit?: number;
  }) {
    return this.usersService.getUsers(filters);
  }

  async updateUser(userId: string, data: {
    isVerified?: boolean;
    isBanned?: boolean;
    role?: string;
  }) {
    return this.usersService.updateUser(userId, data);
  }

  // ==================== МАСТЕРА ====================

  async getMasters(filters?: {
    verified?: boolean;
    featured?: boolean;
    tariff?: string;
    page?: number;
    limit?: number;
  }) {
    return this.mastersService.getMasters(filters);
  }

  async updateMaster(masterId: string, data: {
    isFeatured?: boolean;
    tariffType?: string;
  }) {
    return this.mastersService.updateMaster(masterId, data);
  }

  // ==================== КОНТЕНТ ====================

  async getLeads(filters?: {
    status?: string;
    dateFrom?: Date;
    dateTo?: Date;
    page?: number;
    limit?: number;
  }) {
    return this.contentService.getLeads(filters);
  }

  async getReviews(filters?: {
    status?: string;
    page?: number;
    limit?: number;
  }) {
    return this.contentService.getReviews(filters);
  }

  async moderateReview(reviewId: string, status: string, reason?: string) {
    return this.contentService.moderateReview(reviewId, status, reason);
  }

  async getPayments(filters?: {
    status?: string;
    page?: number;
    limit?: number;
  }) {
    return this.contentService.getPayments(filters);
  }

  // ==================== АНАЛИТИКА ====================

  async getAnalytics(timeframe: 'day' | 'week' | 'month' = 'day') {
    return this.analyticsService.getAnalytics(timeframe);
  }

  // ==================== СИСТЕМА И БЭКАПЫ ====================

  async createBackup() {
    return this.systemService.createBackup();
  }

  async listBackups() {
    return this.systemService.listBackups();
  }

  async getBackupPath(filename: string) {
    return this.systemService.getBackupPath(filename);
  }
}