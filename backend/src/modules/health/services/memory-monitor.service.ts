import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Counter, register } from 'prom-client';
import * as os from 'os';

/**
 * Сервис для мониторинга памяти приложения
 * 
 * ВАЖНО: Prometheus уже собирает метрики памяти через defaultMetrics.
 * Этот сервис добавляет:
 * - Автоматические алерты при критических уровнях памяти
 * - Автоматическую сборку мусора
 * - API endpoints для удобного доступа к метрикам
 * - Детальные рекомендации в логах
 * 
 * Для временного отключения установите переменную окружения:
 * MEMORY_MONITOR_ENABLED=false
 */
@Injectable()
export class MemoryMonitorService implements OnModuleInit {
  private readonly logger = new Logger(MemoryMonitorService.name);
  private readonly memoryCheckInterval = 30000; // 30 секунд
  private intervalId: NodeJS.Timeout | null = null;
  private readonly enabled: boolean;

  // Prometheus метрика только для счетчика алертов (не дублируем базовые метрики)
  private memoryLeakDetector: Counter | null = null;

  // Пороги для алертов
  private readonly WARNING_THRESHOLD = 0.75; // 75% использования
  private readonly CRITICAL_THRESHOLD = 0.90; // 90% использования
  private readonly MAX_HEAP_SIZE = 500 * 1024 * 1024; // 500MB

  constructor() {
    // Проверяем, включен ли мониторинг памяти (по умолчанию включен)
    // Можно отключить через переменную окружения: MEMORY_MONITOR_ENABLED=false
    this.enabled = process.env.MEMORY_MONITOR_ENABLED !== 'false';
    
    if (!this.enabled) {
      this.logger.log('Memory monitor service is DISABLED (set MEMORY_MONITOR_ENABLED=false)');
      return;
    }

    // Инициализируем только счетчик алертов (базовые метрики уже собирает Prometheus defaultMetrics)
    try {
      const existingMetrics = register.getMetricsAsArray();
      const metricNames = existingMetrics.map(m => m.name);

      if (!metricNames.includes('memory_leak_detections_total')) {
        this.memoryLeakDetector = new Counter({
          name: 'memory_leak_detections_total',
          help: 'Total number of potential memory leak detections',
          labelNames: ['severity'], // 'warning', 'critical'
        });
      } else {
        this.memoryLeakDetector = register.getSingleMetric('memory_leak_detections_total') as Counter;
      }
    } catch (error: any) {
      this.logger.warn(`Failed to initialize memory leak detector metric: ${error?.message || 'Unknown error'}`);
    }
  }

  onModuleInit() {
    if (!this.enabled) {
      this.logger.log('Memory monitor service skipped (disabled)');
      return;
    }

    this.logger.log('Memory monitor service initializing (alerts and GC only, metrics via Prometheus)...');
    try {
      this.startMonitoring();
      this.logger.log('Memory monitor service initialized successfully');
    } catch (error: any) {
      this.logger.error(`Failed to initialize memory monitor: ${error?.message || 'Unknown error'}`);
    }
  }

  /**
   * Запуск периодического мониторинга памяти
   * Проверяет пороги и выполняет автоматические действия
   * Метрики собираются Prometheus defaultMetrics
   */
  private startMonitoring() {
    // Проверяем пороги сразу
    this.checkMemoryThresholds();

    // Затем каждые 30 секунд проверяем пороги (метрики собирает Prometheus)
    this.intervalId = setInterval(() => {
      this.checkMemoryThresholds();
    }, this.memoryCheckInterval);
  }

  /**
   * Проверка порогов использования памяти
   */
  private checkMemoryThresholds() {
    const memUsage = process.memoryUsage();
    const heapUsagePercent = memUsage.heapUsed / memUsage.heapTotal;
    const rssUsagePercent = memUsage.rss / os.totalmem();

    // Проверка heap
    if (heapUsagePercent >= this.CRITICAL_THRESHOLD) {
      const usagePercent = (heapUsagePercent * 100).toFixed(2);
      this.logger.error(
        `CRITICAL: Heap memory usage is ${usagePercent}% (${this.formatBytes(memUsage.heapUsed)}/${this.formatBytes(memUsage.heapTotal)})`,
      );
      this.memoryLeakDetector?.inc({ severity: 'critical' });
      
      // Автоматические действия при критическом уровне
      this.handleCriticalMemoryLevel(memUsage, heapUsagePercent);
    } else if (heapUsagePercent >= this.WARNING_THRESHOLD) {
      this.logger.warn(
        `WARNING: Heap memory usage is ${(heapUsagePercent * 100).toFixed(2)}% (${this.formatBytes(memUsage.heapUsed)}/${this.formatBytes(memUsage.heapTotal)})`,
      );
      this.memoryLeakDetector?.inc({ severity: 'warning' });
    }

    // Проверка RSS
    if (rssUsagePercent >= this.CRITICAL_THRESHOLD) {
      this.logger.error(
        `CRITICAL: RSS memory usage is ${(rssUsagePercent * 100).toFixed(2)}% (${this.formatBytes(memUsage.rss)})`,
      );
    } else if (rssUsagePercent >= this.WARNING_THRESHOLD) {
      this.logger.warn(
        `WARNING: RSS memory usage is ${(rssUsagePercent * 100).toFixed(2)}% (${this.formatBytes(memUsage.rss)})`,
      );
    }

    // Проверка максимального размера heap
    if (memUsage.heapUsed > this.MAX_HEAP_SIZE) {
      this.logger.error(
        `CRITICAL: Heap memory exceeded maximum threshold: ${this.formatBytes(memUsage.heapUsed)} > ${this.formatBytes(this.MAX_HEAP_SIZE)}`,
      );
    }
  }

  /**
   * Обработка критического уровня использования памяти
   */
  private handleCriticalMemoryLevel(memUsage: NodeJS.MemoryUsage, heapUsagePercent: number) {
    try {
      // Логируем детальную информацию
      this.logger.error(
        `Memory details: ` +
        `Heap: ${this.formatBytes(memUsage.heapUsed)}/${this.formatBytes(memUsage.heapTotal)} ` +
        `RSS: ${this.formatBytes(memUsage.rss)} ` +
        `External: ${this.formatBytes(memUsage.external)} ` +
        `ArrayBuffers: ${this.formatBytes(memUsage.arrayBuffers || 0)}`,
      );

      // Пытаемся принудительно запустить сборку мусора, если доступно
      if (global.gc) {
        this.logger.warn('Attempting forced garbage collection...');
        const before = memUsage.heapUsed;
        global.gc();
        const after = process.memoryUsage().heapUsed;
        const freed = before - after;
        
        if (freed > 0) {
          this.logger.log(`GC freed ${this.formatBytes(freed)} of memory`);
        } else {
          this.logger.warn('GC did not free significant memory');
        }
      } else {
        this.logger.warn(
          'GC not available. Consider running with --expose-gc flag for automatic memory cleanup.',
        );
      }

      // Рекомендации
      this.logger.error(
        `RECOMMENDATIONS: ` +
        `1. Check for memory leaks in recent code changes ` +
        `2. Review WebSocket connections and Redis subscriptions ` +
        `3. Check for unclosed database connections ` +
        `4. Monitor cache size and TTL settings ` +
        `5. Consider increasing Node.js heap size: node --max-old-space-size=512`,
      );
    } catch (error: any) {
      this.logger.error(`Error handling critical memory level: ${error?.message || 'Unknown error'}`);
    }
  }


  /**
   * Получить текущие метрики памяти
   */
  getMemoryMetrics() {
    const memUsage = process.memoryUsage();
    const systemMem = {
      total: os.totalmem(),
      free: os.freemem(),
      used: os.totalmem() - os.freemem(),
    };

    return {
      process: {
        heap: {
          used: memUsage.heapUsed,
          total: memUsage.heapTotal,
          usedFormatted: this.formatBytes(memUsage.heapUsed),
          totalFormatted: this.formatBytes(memUsage.heapTotal),
          usagePercent: ((memUsage.heapUsed / memUsage.heapTotal) * 100).toFixed(2),
        },
        rss: {
          value: memUsage.rss,
          formatted: this.formatBytes(memUsage.rss),
          usagePercent: ((memUsage.rss / systemMem.total) * 100).toFixed(2),
        },
        external: {
          value: memUsage.external,
          formatted: this.formatBytes(memUsage.external),
        },
        arrayBuffers: {
          value: memUsage.arrayBuffers || 0,
          formatted: this.formatBytes(memUsage.arrayBuffers || 0),
        },
      },
      system: {
        total: {
          value: systemMem.total,
          formatted: this.formatBytes(systemMem.total),
        },
        free: {
          value: systemMem.free,
          formatted: this.formatBytes(systemMem.free),
        },
        used: {
          value: systemMem.used,
          formatted: this.formatBytes(systemMem.used),
          usagePercent: ((systemMem.used / systemMem.total) * 100).toFixed(2),
        },
      },
      thresholds: {
        warning: (this.WARNING_THRESHOLD * 100).toFixed(0) + '%',
        critical: (this.CRITICAL_THRESHOLD * 100).toFixed(0) + '%',
        maxHeapSize: this.formatBytes(this.MAX_HEAP_SIZE),
      },
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Проверить состояние памяти (для health checks)
   */
  checkMemoryHealth() {
    const memUsage = process.memoryUsage();
    const heapUsagePercent = memUsage.heapUsed / memUsage.heapTotal;
    const rssUsagePercent = memUsage.rss / os.totalmem();

    const isHealthy =
      heapUsagePercent < this.CRITICAL_THRESHOLD &&
      rssUsagePercent < this.CRITICAL_THRESHOLD &&
      memUsage.heapUsed < this.MAX_HEAP_SIZE;

    return {
      status: isHealthy ? 'healthy' : 'unhealthy',
      heapUsagePercent: (heapUsagePercent * 100).toFixed(2),
      rssUsagePercent: (rssUsagePercent * 100).toFixed(2),
      metrics: this.getMemoryMetrics(),
    };
  }

  /**
   * Принудительная сборка мусора (только если запущено с --expose-gc)
   */
  forceGC() {
    if (global.gc) {
      const before = process.memoryUsage();
      global.gc();
      const after = process.memoryUsage();
      const freed = before.heapUsed - after.heapUsed;

      this.logger.log(
        `Forced GC: Freed ${this.formatBytes(freed)} (${before.heapUsed} -> ${after.heapUsed})`,
      );

      return {
        before: this.formatBytes(before.heapUsed),
        after: this.formatBytes(after.heapUsed),
        freed: this.formatBytes(freed),
      };
    } else {
      this.logger.warn('GC not available. Run with --expose-gc flag');
      return null;
    }
  }

  /**
   * Остановка мониторинга
   */
  stopMonitoring() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      this.logger.log('Memory monitoring stopped');
    }
  }

  /**
   * Форматирование байтов в читаемый формат
   */
  private formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  }
}
