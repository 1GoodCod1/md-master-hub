import { Injectable } from '@nestjs/common';
import type { JwtUser } from '../../common/interfaces/jwt-user.interface';
import { ReviewsActionService } from './services/reviews-action.service';
import { ReviewsQueryService } from './services/reviews-query.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { ReviewStatus } from '@prisma/client';

/**
 * ReviewsService — координатор модуля отзывов.
 * Управляет процессами создания, выборки и модерации через специализированные сервисы.
 */
@Injectable()
export class ReviewsService {
  constructor(
    private readonly actionService: ReviewsActionService,
    private readonly queryService: ReviewsQueryService,
  ) {}

  /**
   * Оставить новый отзыв о мастере
   * @param createReviewDto Объект с данными отзыва
   * @param clientId ID клиента
   * @param authUser Данные авторизованного пользователя
   */
  async create(
    createReviewDto: CreateReviewDto,
    clientId: string,
    authUser?: JwtUser | null,
  ) {
    return this.actionService.create(createReviewDto, clientId, authUser);
  }

  /**
   * Получить список всех отзывов мастера
   * @param masterId ID мастера
   * @param status Необязательный фильтр по статусу
   */
  async findAllForMaster(masterId: string, status?: string) {
    return this.queryService.findAllForMaster(masterId, status);
  }

  /**
   * Обновить статус отзыва (подтвердить, скрыть и т.д.)
   * @param id ID отзыва
   * @param status Новый статус (ReviewStatus)
   * @param moderatedBy ID администратора
   */
  async updateReviewStatus(
    id: string,
    status: ReviewStatus,
    moderatedBy?: string,
  ) {
    return this.actionService.updateStatus(id, status, moderatedBy);
  }

  /**
   * Проверить, имеет ли право клиент оставить отзыв мастеру сейчас
   * @param masterId ID мастера
   * @param clientId ID клиента
   */
  async canCreateReview(masterId: string, clientId: string) {
    return this.queryService.canCreateReview(masterId, clientId);
  }

  /**
   * Получить общую статистику отзывов (количество, распределение по звездам)
   * @param masterId ID мастера
   */
  async getStats(masterId: string) {
    return this.queryService.getStats(masterId);
  }

  /**
   * Пересчитать рейтинг мастера
   */
  async updateMasterRating(masterId: string) {
    return this.actionService.updateMasterRating(masterId);
  }
}
