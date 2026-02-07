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
    clientName?: string,
    authUser?: { id?: string; role?: string; phoneVerified?: boolean } | null,
  ) {
    const { masterId, startTime, endTime, notes } = dto;

    const master = await this.prisma.master.findUnique({
      where: { id: masterId },
    });

    if (!master) {
      throw new NotFoundException('Master not found');
    }

    if (authUser?.role === 'CLIENT' && !authUser.phoneVerified) {
      throw new ForbiddenException(
        'Phone verification required to create bookings. Please verify your phone number first.',
      );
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

    // clientId — для авторизованного CLIENT (как в Lead); гости — null
    const clientId =
      authUser?.id && authUser?.role === 'CLIENT' ? authUser.id : null;

    const booking = await this.prisma.booking.create({
      data: {
        masterId,
        clientPhone,
        clientName,
        clientId,
        startTime: start,
        endTime: end,
        notes,
        status: 'PENDING',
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
}
