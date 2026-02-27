/**
 * API E2E: Tariffs endpoints
 */
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../../src/app.module';

describe('Tariffs API (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('GET /tariffs returns list', () =>
    request(app.getHttpServer()).get('/tariffs').expect(200));

  it('GET /tariffs/active returns active', () =>
    request(app.getHttpServer()).get('/tariffs/active').expect(200));
});
