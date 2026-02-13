import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { BookingStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../shared/database/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingStatusDto } from './dto/update-booking-status.dto';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    dto: CreateBookingDto,
    clientPhone: string,
    clientName: string | undefined,
    authUser: {
      id: string;
      role: string;
      phoneVerified?: boolean;
      masterProfile?: { id: string } | null;
    },
  ) {
    if (!authUser) {
      throw new ForbiddenException(
        'Only authorized users can create bookings. Please log in.',
      );
    }
    if (authUser.role !== 'CLIENT' && authUser.role !== 'MASTER') {
      throw new ForbiddenException(
        'Only clients or masters can create bookings.',
      );
    }

    const { masterId, startTime, endTime, notes, leadId } = dto;

    const master = await this.prisma.master.findUnique({
      where: { id: masterId },
    });

    if (!master) {
      throw new NotFoundException('Master not found');
    }

    let resolvedPhone = clientPhone;
    let resolvedName = clientName;
    let resolvedClientId: string | null = null;
    const resolvedLeadId: string | null = leadId ?? null;

    if (authUser.role === 'MASTER') {
      if (!leadId) {
        throw new BadRequestException(
          'Master can only create bookings from a lead (leadId required).',
        );
      }
      const masterProfileId = authUser.masterProfile?.id;
      if (!masterProfileId || masterProfileId !== masterId) {
        throw new ForbiddenException(
          'You can only create bookings for your own profile.',
        );
      }
      const lead = await this.prisma.lead.findUnique({
        where: { id: leadId },
        select: {
          id: true,
          masterId: true,
          clientPhone: true,
          clientName: true,
          clientId: true,
        },
      });
      if (!lead || lead.masterId !== masterId) {
        throw new BadRequestException(
          'Lead not found or does not belong to this master.',
        );
      }
      resolvedPhone = lead.clientPhone;
      resolvedName = lead.clientName ?? undefined;
      resolvedClientId = lead.clientId;
    } else {
      // CLIENT
      if (authUser.phoneVerified === false) {
        throw new ForbiddenException(
          'Phone verification required to create bookings. Please verify your phone number first.',
        );
      }
      resolvedClientId = authUser.id;
      if (leadId) {
        const lead = await this.prisma.lead.findUnique({
          where: { id: leadId },
          select: { id: true, masterId: true, clientId: true },
        });
        if (!lead || lead.masterId !== masterId) {
          throw new BadRequestException(
            'Lead not found or does not belong to this master.',
          );
        }
        if (lead.clientId !== authUser.id) {
          throw new ForbiddenException(
            'You can only create a booking for your own lead.',
          );
        }
      }
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (start >= end) {
      throw new BadRequestException('Start time must be before end time');
    }

    if (start < new Date()) {
      throw new BadRequestException('Start time cannot be in the past');
    }

    const conflictingBooking = await this.prisma.booking.findFirst({
      where: {
        masterId,
        status: {
          in: ['PENDING', 'CONFIRMED'],
        },
        OR: [
          {
            AND: [{ startTime: { lte: start } }, { endTime: { gt: start } }],
          },
          {
            AND: [{ startTime: { lt: end } }, { endTime: { gte: end } }],
          },
          {
            AND: [{ startTime: { gte: start } }, { endTime: { lte: end } }],
          },
        ],
      },
    });

    if (conflictingBooking) {
      throw new BadRequestException('This time slot is already booked');
    }

    // New booking is CONFIRMED: client/master chose a slot — no extra "confirm" step.
    // Lead = request; Booking = fixed appointment linked to that lead (leadId).
    const booking = await this.prisma.booking.create({
      data: {
        masterId,
        leadId: resolvedLeadId,
        clientPhone: resolvedPhone,
        clientName: resolvedName,
        clientId: resolvedClientId,
        startTime: start,
        endTime: end,
        notes,
        status: 'CONFIRMED',
      },
      include: {
        master: {
          include: {
            user: {
              select: {
                id: true,
                isVerified: true,
              },
            },
            city: true,
            category: true,
          },
        },
        lead: true,
      },
    });

    return booking;
  }

  async findAllForMaster(masterId: string, status?: string) {
    const where: Prisma.BookingWhereInput = { masterId };
    if (status && status in BookingStatus) {
      where.status = status as BookingStatus;
    }

    const bookings = await this.prisma.booking.findMany({
      where,
      orderBy: { startTime: 'asc' },
      include: {
        master: {
          include: {
            user: {
              select: {
                id: true,
                isVerified: true,
              },
            },
            city: true,
            category: true,
          },
        },
        lead: true,
      },
    });

    return bookings;
  }

  /**
   * Получить все бронирования клиента.
   * По clientId (авторизованный) или clientPhone (обратная совместимость, смена телефона).
   */
  async findAllForClient(userId: string, clientPhone: string) {
    const where: Prisma.BookingWhereInput = {
      OR: [{ clientId: userId }, { clientPhone }],
    };
    const bookings = await this.prisma.booking.findMany({
      where,
      orderBy: { startTime: 'desc' },
      include: {
        master: {
          include: {
            user: {
              select: {
                id: true,
                isVerified: true,
              },
            },
            city: true,
            category: true,
          },
        },
      },
    });

    return bookings;
  }

  async updateStatus(
    bookingId: string,
    masterId: string,
    dto: UpdateBookingStatusDto,
  ) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.masterId !== masterId) {
      throw new BadRequestException('You can only update your own bookings');
    }

    const updated = await this.prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: dto.status,
      },
      include: {
        master: {
          include: {
            user: {
              select: {
                id: true,
                isVerified: true,
              },
            },
            city: true,
            category: true,
          },
        },
      },
    });

    return updated;
  }

  async getAvailableSlots(masterId: string, date: string) {
    const targetDate = new Date(date);
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    // Получаем все бронирования на этот день
    const bookings = await this.prisma.booking.findMany({
      where: {
        masterId,
        startTime: {
          gte: startOfDay,
          lte: endOfDay,
        },
        status: {
          in: ['PENDING', 'CONFIRMED'],
        },
      },
      orderBy: { startTime: 'asc' },
    });

    // Генерируем доступные слоты (каждый час с 9:00 до 18:00)
    const availableSlots: { start: Date; end: Date; available: boolean }[] = [];
    for (let hour = 9; hour < 18; hour++) {
      const slotStart = new Date(startOfDay);
      slotStart.setHours(hour, 0, 0, 0);
      const slotEnd = new Date(startOfDay);
      slotEnd.setHours(hour + 1, 0, 0, 0);

      // Проверяем, не пересекается ли слот с существующими бронированиями
      const isBooked = bookings.some((booking) => {
        return (
          (slotStart >= booking.startTime && slotStart < booking.endTime) ||
          (slotEnd > booking.startTime && slotEnd <= booking.endTime) ||
          (slotStart <= booking.startTime && slotEnd >= booking.endTime)
        );
      });

      availableSlots.push({
        start: slotStart,
        end: slotEnd,
        available: !isBooked && slotStart > new Date(),
      });
    }

    return {
      date: targetDate.toISOString().split('T')[0],
      slots: availableSlots,
      bookings,
    };
  }

  /**
   * Calendar view for master: bookings + leads without any booking (for "Лиды без записи" column).
   */
  async getCalendar(masterId: string, status?: string) {
    const where: Prisma.BookingWhereInput = { masterId };
    if (status && status in BookingStatus) {
      where.status = status as BookingStatus;
    }

    const [bookings, leadsWithoutBooking] = await Promise.all([
      this.prisma.booking.findMany({
        where,
        orderBy: { startTime: 'asc' },
        include: {
          master: {
            include: {
              user: { select: { id: true, isVerified: true } },
              city: true,
              category: true,
            },
          },
          lead: true,
        },
      }),
      this.prisma.lead.findMany({
        where: {
          masterId,
          status: { in: ['NEW', 'IN_PROGRESS'] },
          bookings: { none: {} },
        },
        orderBy: { createdAt: 'desc' },
        include: {
          master: {
            select: {
              id: true,
              slug: true,
              user: { select: { firstName: true, lastName: true } },
              category: { select: { id: true, name: true } },
              city: { select: { id: true, name: true } },
            },
          },
        },
      }),
    ]);

    return { bookings, leadsWithoutBooking };
  }
}
