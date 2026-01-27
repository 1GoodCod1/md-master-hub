import { Controller, Get } from '@nestjs/common';
import {
  HealthCheck,
  HealthCheckService,
  MemoryHealthIndicator,
  DiskHealthIndicator,
} from '@nestjs/terminus';
import { PrismaService } from '../shared/database/prisma.service';
import { RedisService } from '../shared/redis/redis.service';
import { MemoryMonitorService } from './services/memory-monitor.service';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

interface DatabaseConnection {
  connections: number;
}

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private memory: MemoryHealthIndicator,
    private disk: DiskHealthIndicator,
    private prisma: PrismaService,
    private redis: RedisService,
    private memoryMonitor: MemoryMonitorService,
  ) {}

  @Get()
  @HealthCheck()
  @ApiOperation({ summary: 'Health check endpoint' })
  check() {
    return this.health.check([
      () => this.memory.checkHeap('memory_heap', 150 * 1024 * 1024),
      () => this.memory.checkRSS('memory_rss', 150 * 1024 * 1024),
      () => this.disk.checkStorage('storage', { path: '/', thresholdPercent: 0.5 }),
      async () => {
        await this.prisma.$queryRaw`SELECT 1`;
        return { database: { status: 'up' } };
      },
      async () => {
        await this.redis.getClient().ping();
        return { redis: { status: 'up' } };
      },
    ]);
  }

  @Get('metrics')
  @ApiOperation({ summary: 'System metrics endpoint' })
  async metrics() {
  const redis = this.redis.getClient();
  
  const [
    dbConnections,
    redisInfoStr,
    systemMemory,
    queueStats,
  ] = await Promise.all([
    this.prisma.$queryRaw<{ connections: number }[]>`SELECT count(*) as connections FROM pg_stat_activity`,
    redis.info(),
    this.getSystemMetrics(),
    this.getQueueStats(redis),
  ]);

  // Парсим Redis info
  const redisInfo: Record<string, string> = {};
  if (typeof redisInfoStr === 'string') {
    redisInfoStr.split('\r\n').forEach(line => {
      const [key, value] = line.split(':');
      if (key && value) {
        redisInfo[key] = value;
      }
    });
  }

  // Получаем метрики памяти (если сервис включен)
  let memoryMetrics: any = null;
  try {
    memoryMetrics = this.memoryMonitor.getMemoryMetrics();
  } catch (error) {
    // Сервис может быть отключен
  }

  return {
    timestamp: new Date().toISOString(),
    database: {
      connections: dbConnections[0]?.connections || 0,
    },
    redis: {
      connected_clients: parseInt(redisInfo['connected_clients']) || 0,
      used_memory: redisInfo['used_memory_human'] || '0B',
      total_commands_processed: parseInt(redisInfo['total_commands_processed']) || 0,
    },
    system: systemMemory,
    queues: queueStats,
    memory: memoryMetrics,
    note: memoryMetrics ? null : 'Memory monitor disabled. Use Prometheus /metrics endpoint for memory metrics.',
  };
}

  @Get('memory')
  @ApiOperation({ summary: 'Detailed memory metrics endpoint' })
  getMemoryMetrics() {
    try {
      return this.memoryMonitor.getMemoryMetrics();
    } catch (error) {
      return {
        error: 'Memory monitor service is disabled',
        note: 'Set MEMORY_MONITOR_ENABLED=true to enable, or use Prometheus /metrics endpoint',
      };
    }
  }

  @Get('memory/health')
  @ApiOperation({ summary: 'Memory health check endpoint' })
  checkMemoryHealth() {
    try {
      return this.memoryMonitor.checkMemoryHealth();
    } catch (error) {
      return {
        status: 'unknown',
        error: 'Memory monitor service is disabled',
        note: 'Set MEMORY_MONITOR_ENABLED=true to enable',
      };
    }
  }

  private async getSystemMetrics() {
    const os = await import('os');
    
    return {
      memory: {
        total: os.totalmem(),
        free: os.freemem(),
        used: os.totalmem() - os.freemem(),
        usage: ((os.totalmem() - os.freemem()) / os.totalmem()) * 100,
      },
      cpu: {
        load: os.loadavg(),
        cores: os.cpus().length,
      },
      uptime: os.uptime(),
    };
  }

  private async getQueueStats(redis: any) {
    const queues = ['sms', 'telegram'];
    const stats: Record<string, any> = {};

    for (const queue of queues) {
      const [waiting, active, completed, failed] = await Promise.all([
        redis.llen(`bull:${queue}:wait`),
        redis.llen(`bull:${queue}:active`),
        redis.zcard(`bull:${queue}:completed`),
        redis.zcard(`bull:${queue}:failed`),
      ]);

      stats[queue] = { waiting, active, completed, failed };
    }

    return stats;
  }
}