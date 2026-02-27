/**
 * API E2E: Masters endpoints
 */
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../../src/app.module';

describe('Masters API (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('GET /masters returns paginated list', () =>
    request(app.getHttpServer())
      .get('/masters')
      .query({ limit: 5, page: 1 })
      .expect(200)
      .expect((res) => {
        const body = res.body as unknown;
        const list: unknown = Array.isArray(body)
          ? body
          : ((body as Record<string, unknown>).items ??
            (body as Record<string, unknown>).data ??
            body);
        expect(Array.isArray(list)).toBe(true);
      }));

  it('GET /masters/filters returns filters', () =>
    request(app.getHttpServer()).get('/masters/filters').expect(200));

  it('GET /masters/landing-stats returns stats', () =>
    request(app.getHttpServer()).get('/masters/landing-stats').expect(200));
});
