#!/bin/sh
set -e

echo "🔄 Starting Docker entrypoint for $NODE_ENV environment..."

# Ждём готовности БД с таймаутом
echo "⏳ Waiting for database..."
max_attempts=30
attempt=0

until npx prisma db execute --stdin <<< "SELECT 1" > /dev/null 2>&1; do
  attempt=$((attempt + 1))
  if [ $attempt -ge $max_attempts ]; then
    echo "❌ Database connection timeout after ${max_attempts} attempts"
    exit 1
  fi
  echo "⏳ Database is unavailable - attempt $attempt/$max_attempts"
  sleep 2
done

echo "✅ Database is ready!"

# Синхронизация БД в зависимости от окружения
if [ "$NODE_ENV" = "production" ]; then
  echo "🔄 Running production database migrations..."
  npx prisma migrate deploy
  echo "✅ Database migrations applied!"
else
  echo "🔄 Pushing Prisma schema to database (development mode)..."
  npx prisma db push --accept-data-loss --skip-generate
  echo "✅ Database schema synchronized!"
fi

# Запускаем seed только для development
if [ "$NODE_ENV" = "development" ] && [ "$RUN_SEED" = "true" ]; then
  echo "🌱 Running database seed..."
  npm run seed || echo "⚠️ Seed failed or already run"
  echo "✅ Seed completed!"
fi

echo "🚀 Starting application in $NODE_ENV mode..."

# Запускаем приложение
exec "$@"
