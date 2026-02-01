import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private pool: Pool;

  constructor() {
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000, // 10s for Docker/cold DB; was 2s
      allowExitOnIdle: true,
    });

    // TCP keepAlive so idle connections aren't dropped by network/load balancers
    pool.on('connect', (client: { connection?: { stream?: { setKeepAlive?: (enable: boolean, initialDelayMs: number) => void } } }) => {
      try {
        client.connection?.stream?.setKeepAlive?.(true, 60_000);
      } catch {
        // ignore if stream doesn't support keepAlive
      }
    });

    const adapter = new PrismaPg(pool);

    super({
      adapter,
      log: process.env.NODE_ENV === 'development'
        ? ['query', 'info', 'warn', 'error']
        : ['error'],
    });

    this.pool = pool;
  }

  async onModuleInit() {
    try {
      const connectPromise = this.$connect();
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Database connection timeout')), 5000)
      );
      
      await Promise.race([connectPromise, timeoutPromise]);
    } catch (error) {
      if (process.env.NODE_ENV === 'production') {
        throw error;
      }
      console.warn('⚠️ Continuing without database connection (development mode)');
    }
  }

  async onModuleDestroy() {
    try {
      await this.$disconnect();
    } catch (error) {

    }
    if (this.pool) {
      try {
        await this.pool.end();
      } catch (error) {

      }
    }
  }

  async cleanDatabase() {
    if (process.env.NODE_ENV === 'production') return;

    const models = Reflect.ownKeys(this).filter((key) => key[0] !== '_');

    return Promise.all(
      models.map((modelKey) => {
        try {
          return this[modelKey].deleteMany();
        } catch (error) {
          return Promise.resolve();
        }
      }),
    );
  }
}