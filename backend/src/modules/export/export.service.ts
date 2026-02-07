import {
  Injectable,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../shared/database/prisma.service';
import { getEffectiveTariff } from '../../common/helpers/plans';
import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import { Response } from 'express';

/** User shape from JWT (req.user) for export access checks */
interface ExportRequestUser {
  id: string;
  role: string;
  sub?: string;
}

@Injectable()
export class ExportService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Проверка прав доступа и наличия тарифа PREMIUM
   */
  async validateExportAccess(
    masterId: string,
    user: ExportRequestUser,
  ): Promise<void> {
    const master = await this.prisma.master.findUnique({
      where: { id: masterId },
      include: { user: true },
    });

    if (!master) {
      throw new BadRequestException('Master not found');
    }

    // Проверка прав (только админ или владелец)
    if (
      user.role !== 'ADMIN' &&
      master.userId !== user.sub &&
      master.userId !== user.id
    ) {
      throw new ForbiddenException('You can only export your own data');
    }

    const effectiveTariff = getEffectiveTariff(master);
    if (effectiveTariff !== 'PREMIUM') {
      throw new ForbiddenException(
        'Export is only available for PREMIUM tariff',
      );
    }
  }

  /**
   * Экспорт лидов в CSV
   */
  async exportLeadsToCSV(
    masterId: string,
    user: ExportRequestUser,
    res: Response,
  ): Promise<void> {
    await this.validateExportAccess(masterId, user);

    const leads = await this.prisma.lead.findMany({
      where: { masterId },
      orderBy: { createdAt: 'desc' },
      include: {
        files: {
          include: {
            file: true,
          },
        },
      },
    });

    const filename = `leads_${masterId}_${new Date().toISOString().split('T')[0]}.csv`;
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    // CSV Header
    const headers = [
      'ID',
      'Client Phone',
      'Client Name',
      'Message',
      'Status',
      'Is Premium',
      'Spam Score',
      'Created At',
      'Files Count',
    ];
    res.write('\uFEFF'); // BOM for UTF-8
    res.write(headers.join(',') + '\n');

    // CSV Rows
    leads.forEach((lead) => {
      const row = [
        lead.id,
        `"${lead.clientPhone}"`,
        `"${lead.clientName || ''}"`,
        `"${lead.message.replace(/"/g, '""')}"`,
        lead.status,
        lead.isPremium ? 'Yes' : 'No',
        lead.spamScore.toString(),
        lead.createdAt.toISOString(),
        lead.files.length.toString(),
      ];
      res.write(row.join(',') + '\n');
    });

    res.end();
  }

  /**
   * Экспорт лидов в Excel
   */
  async exportLeadsToExcel(
    masterId: string,
    user: ExportRequestUser,
    res: Response,
  ): Promise<void> {
    await this.validateExportAccess(masterId, user);

    const leads = await this.prisma.lead.findMany({
      where: { masterId },
      orderBy: { createdAt: 'desc' },
      include: {
        files: {
          include: {
            file: true,
          },
        },
      },
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Leads');

    // Headers
    worksheet.columns = [
      { header: 'ID', key: 'id', width: 36 },
      { header: 'Client Phone', key: 'clientPhone', width: 15 },
      { header: 'Client Name', key: 'clientName', width: 20 },
      { header: 'Message', key: 'message', width: 50 },
      { header: 'Status', key: 'status', width: 15 },
      { header: 'Is Premium', key: 'isPremium', width: 12 },
      { header: 'Spam Score', key: 'spamScore', width: 12 },
      { header: 'Created At', key: 'createdAt', width: 20 },
      { header: 'Files Count', key: 'filesCount', width: 12 },
    ];

    // Style header
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' },
    };

    // Data rows
    leads.forEach((lead) => {
      worksheet.addRow({
        id: lead.id,
        clientPhone: lead.clientPhone,
        clientName: lead.clientName || '',
        message: lead.message,
        status: lead.status,
        isPremium: lead.isPremium ? 'Yes' : 'No',
        spamScore: lead.spamScore,
        createdAt: lead.createdAt.toISOString(),
        filesCount: lead.files.length,
      });
    });

    const filename = `leads_${masterId}_${new Date().toISOString().split('T')[0]}.xlsx`;
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    await workbook.xlsx.write(res);
    res.end();
  }

  /**
   * Экспорт аналитики в PDF
   */
  async exportAnalyticsToPDF(
    masterId: string,
    user: ExportRequestUser,
    res: Response,
  ): Promise<void> {
    await this.validateExportAccess(masterId, user);

    const master = await this.prisma.master.findUnique({
      where: { id: masterId },
      include: {
        user: true,
        category: true,
        city: true,
      },
    });

    if (!master) {
      throw new BadRequestException('Master not found');
    }

    // Получаем статистику
    const [leadsStats, reviewsStats, bookingsStats, analytics] =
      await Promise.all([
        this.prisma.lead.groupBy({
          by: ['status'],
          where: { masterId },
          _count: true,
        }),
        this.prisma.review.groupBy({
          by: ['status'],
          where: { masterId },
          _count: true,
        }),
        this.prisma.booking.groupBy({
          by: ['status'],
          where: { masterId },
          _count: true,
        }),
        this.prisma.masterAnalytics.findMany({
          where: { masterId },
          orderBy: { date: 'desc' },
          take: 30,
        }),
      ]);

    const filename = `analytics_${masterId}_${new Date().toISOString().split('T')[0]}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    const doc = new PDFDocument({ margin: 50 });
    doc.pipe(res);

    // Header
    doc.fontSize(20).text('Analytics Report', { align: 'center' });
    doc.moveDown();
    doc
      .fontSize(12)
      .text(
        `Master: ${master.user.firstName ?? ''} ${master.user.lastName ?? ''}`.trim(),
        {
          align: 'center',
        },
      );
    doc.text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });
    doc.moveDown(2);

    // Profile Info
    doc.fontSize(16).text('Profile Information', { underline: true });
    doc.moveDown();
    doc.fontSize(12);
    doc.text(`Category: ${master.category?.name || 'N/A'}`);
    doc.text(`City: ${master.city?.name || 'N/A'}`);
    doc.text(`Rating: ${master.rating?.toFixed(2) || 'N/A'}`);
    doc.text(`Total Reviews: ${master.totalReviews || 0}`);
    doc.text(`Total Leads: ${master.leadsCount || 0}`);
    doc.moveDown();

    // Leads Statistics
    doc.fontSize(16).text('Leads Statistics', { underline: true });
    doc.moveDown();
    leadsStats.forEach((stat) => {
      doc.text(`${stat.status}: ${stat._count}`);
    });
    doc.moveDown();

    // Reviews Statistics
    doc.fontSize(16).text('Reviews Statistics', { underline: true });
    doc.moveDown();
    reviewsStats.forEach((stat) => {
      doc.text(`${stat.status}: ${stat._count}`);
    });
    doc.moveDown();

    // Bookings Statistics
    doc.fontSize(16).text('Bookings Statistics', { underline: true });
    doc.moveDown();
    bookingsStats.forEach((stat) => {
      doc.text(`${stat.status}: ${stat._count}`);
    });
    doc.moveDown();

    // Recent Analytics
    if (analytics.length > 0) {
      doc
        .fontSize(16)
        .text('Recent Analytics (Last 30 Days)', { underline: true });
      doc.moveDown();
      doc.fontSize(10);
      analytics.forEach((day) => {
        doc.text(
          `${day.date.toLocaleDateString()}: ${day.leadsCount || 0} leads, ${day.viewsCount || 0} views`,
        );
      });
    }

    doc.end();
  }
}
