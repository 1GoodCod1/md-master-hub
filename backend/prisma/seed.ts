import { PrismaClient, TariffType, UserRole } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';

// Загружаем переменные окружения
dotenv.config();

// Создаем пул соединений для PostgreSQL
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Создаем адаптер для Prisma
const adapter = new PrismaPg(pool);

// Создаем PrismaClient с адаптером
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Seeding database...');
  console.log(
    '📦 Creating only essential data: Admin, Categories, Cities, Tariffs',
  );
  console.log(
    '✨ No Masters, Clients, Leads - perfect for testing Early Bird!',
  );
  console.log(
    'DATABASE_URL:',
    process.env.DATABASE_URL?.substring(0, 30) + '...',
  );

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  await prisma.user.upsert({
    where: { email: 'admin@moldmasters.md' },
    update: {},
    create: {
      email: 'admin@moldmasters.md',
      phone: '+37360000000',
      password: adminPassword,
      role: UserRole.ADMIN,
      isVerified: true,
    },
  });

  // Create categories
  const categories = [
    { name: 'Ремонт техники', slug: 'remont-tehniki', icon: '🔧' },
    { name: 'Строительство', slug: 'stroitelstvo', icon: '🏗️' },
    { name: 'Отделочные работы', slug: 'otdelochnye-raboty', icon: '🎨' },
    { name: 'Сантехника', slug: 'santehnika', icon: '🚿' },
    { name: 'Электрика', slug: 'elektrika', icon: '⚡' },
    { name: 'Мебель', slug: 'mebel', icon: '🛋️' },
    { name: 'Уборка', slug: 'uborka', icon: '🧹' },
    { name: 'Курьерские услуги', slug: 'kurierskie-uslugi', icon: '🚚' },
  ];

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    });
  }

  // Create cities
  const cities = [
    { name: 'Кишинев', slug: 'chisinau' },
    { name: 'Бельцы', slug: 'balti' },
    { name: 'Кагул', slug: 'cahul' },
    { name: 'Унгены', slug: 'ungeni' },
    { name: 'Сороки', slug: 'soroca' },
    { name: 'Орхей', slug: 'orhei' },
    { name: 'Дубоссары', slug: 'dubasari' },
    { name: 'Тирасполь', slug: 'tiraspol' },
  ];

  for (const city of cities) {
    await prisma.city.upsert({
      where: { slug: city.slug },
      update: {},
      create: city,
    });
  }

  // Create tariffs from plans.tsx
  const tariffs = [
    {
      name: 'BASIC Plan',
      type: TariffType.BASIC,
      price: '0 MDL',
      amount: 0,
      days: 0,
      description: 'Start and receive first leads',
      features: [
        'Public profile',
        'Up to 5 photos',
        'Receive leads',
        'Reviews',
      ],
      isActive: true,
      sortOrder: 1,
    },
    {
      name: 'VIP Plan',
      type: TariffType.VIP,
      price: '199 MDL / month',
      amount: 199,
      days: 30,
      description: 'More visibility, more clients',
      features: [
        'VIP badge',
        'Higher in search results',
        'Up to 10 photos',
        'Phone visible immediately',
        'Basic analytics',
      ],
      isActive: true,
      sortOrder: 2,
    },
    {
      name: 'PREMIUM Plan',
      type: TariffType.PREMIUM,
      price: '399 MDL / month',
      amount: 399,
      days: 30,
      description: 'Maximum exposure & leads',
      features: [
        'Top positions in catalog',
        'Featured on homepage',
        'Up to 15 photos',
        'Auto-boost profile',
        'Advanced analytics',
        'Telegram / WhatsApp button',
      ],
      isActive: true,
      sortOrder: 3,
    },
  ];

  for (const tariff of tariffs) {
    await prisma.tariff.upsert({
      where: { type: tariff.type },
      update: {
        name: tariff.name,
        price: tariff.price,
        amount: tariff.amount,
        days: tariff.days,
        description: tariff.description,
        features: tariff.features,
        isActive: tariff.isActive,
        sortOrder: tariff.sortOrder,
      },
      create: tariff,
    });
  }

  console.log('✅ Seeding completed successfully!');
  console.log('👑 Admin user: admin@moldmasters.md / admin123');
  console.log('💎 Tariffs: BASIC, VIP, PREMIUM plans created');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
