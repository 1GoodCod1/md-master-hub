import { PrismaClient, Prisma, TariffType, UserRole, ReviewStatus, ReportStatus, BookingStatus, User, VerificationStatus } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';
import { generateUniqueSlug } from '../src/modules/shared/utils/slug';

// Загружаем переменные окружения
dotenv.config();

// Создаем пул соединений для PostgreSQL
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
  console.log('Seeding database...');
  console.log('DATABASE_URL:', process.env.DATABASE_URL?.substring(0, 30) + '...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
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

  // Get created categories and cities
  const categoriesData = await prisma.category.findMany();
  const citiesData = await prisma.city.findMany();

  // Create sample masters
  for (let i = 1; i <= 20; i++) {
    const password = await bcrypt.hash(`master${i}`, 10);
    
    const user = await prisma.user.create({
      data: {
        email: `master${i}@example.com`,
        phone: `+373600000${i.toString().padStart(2, '0')}`,
        password,
        role: UserRole.MASTER,
        isVerified: false, // Мастера по умолчанию не верифицированы
        phoneVerified: false,
      },
    });

    // Randomly select tariff type with proper typing
    const tariffTypes: TariffType[] = [TariffType.BASIC, TariffType.VIP, TariffType.PREMIUM];
    const randomTariffType = tariffTypes[Math.floor(Math.random() * tariffTypes.length)];
    const now = new Date();
    const tariffExpiresAt =
      randomTariffType === TariffType.VIP || randomTariffType === TariffType.PREMIUM
        ? new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000) // +30 дней
        : null;

    // Генерируем slug из имени
    const firstName = `Master${i}`;
    const lastName = `Lastname${i}`;
    const fullName = `${firstName} ${lastName}`.trim();
    
    // Получаем все существующие slug для генерации уникального
    const existingSlugs = await prisma.master.findMany({
      select: { slug: true },
    }).then(masters => masters.map(m => m.slug).filter(Boolean) as string[]);
    
    const slug = generateUniqueSlug(fullName, existingSlugs);

    const master = await prisma.master.create({
      data: {
        userId: user.id,
        firstName,
        lastName,
        slug,
        description: `Опытный мастер с ${i} годами опыта. Выполняю работу качественно и в срок. Гарантия на все виды работ.`,
        rating: Math.random() * 2 + 3, // 3-5 stars
        totalReviews: Math.floor(Math.random() * 50),
        experienceYears: i % 5 + 1,
        cityId: citiesData[Math.floor(Math.random() * citiesData.length)].id,
        categoryId: categoriesData[Math.floor(Math.random() * categoriesData.length)].id,
        tariffType: randomTariffType,
        tariffExpiresAt: tariffExpiresAt,
        isFeatured: i <= 6 ? true : Math.random() > 0.7,
        views: Math.floor(Math.random() * 1000),
        leadsCount: Math.floor(Math.random() * 100),
        pendingVerification: false,
      },
    });

    // Для первых 5 мастеров создаем примеры верификаций с разными статусами
    if (i <= 5) {
      let verificationStatus: VerificationStatus;
      let isVerified = false;
      let pendingVerification = false;
      let verificationSubmittedAt: Date | null = null;

      if (i === 1) {
        // Мастер 1 - верифицирован (APPROVED)
        verificationStatus = VerificationStatus.APPROVED;
        isVerified = true;
        verificationSubmittedAt = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000); // 5 дней назад
      } else if (i === 2) {
        // Мастер 2 - в ожидании (PENDING)
        verificationStatus = VerificationStatus.PENDING;
        pendingVerification = true;
        verificationSubmittedAt = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000); // 2 дня назад
      } else if (i === 3) {
        // Мастер 3 - отклонен (REJECTED)
        verificationStatus = VerificationStatus.REJECTED;
        verificationSubmittedAt = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000); // 10 дней назад
      } else {
        // Мастеры 4-5 - без верификации (не создаем MasterVerification)
        continue;
      }

      // Обновляем пользователя и мастера
      await prisma.user.update({
        where: { id: user.id },
        data: { isVerified, phoneVerified: isVerified },
      });

      await prisma.master.update({
        where: { id: master.id },
        data: { pendingVerification, verificationSubmittedAt },
      });

      // Создаем запись верификации
      await prisma.masterVerification.create({
        data: {
          masterId: master.id,
          status: verificationStatus,
          documentType: 'Паспорт',
          documentNumber: `ABC${i}123456`,
          phone: user.phone,
          phoneVerified: isVerified,
          notes: i === 3 ? 'Недостаточно четкое фото документа' : null,
          reviewedBy: i <= 3 ? admin.id : null,
          reviewedAt: i <= 3 ? new Date(Date.now() - (i === 1 ? 4 : i === 2 ? 0 : 9) * 24 * 60 * 60 * 1000) : null,
          submittedAt: verificationSubmittedAt || new Date(),
        },
      });
    }
  }

  // Create some leads for testing
  const masters = await prisma.master.findMany();
  const leads: any[] = [];
  
  for (const master of masters) {
    for (let i = 1; i <= 3; i++) {
      const lead = await prisma.lead.create({
        data: {
          masterId: master.id,
          clientPhone: `+37361111${i.toString().padStart(3, '0')}`,
          clientName: `Client ${i}`,
          message: `Нужна помощь с ${categoriesData[Math.floor(Math.random() * categoriesData.length)].name}. Срочно!`,
          status: i === 1 ? 'NEW' : i === 2 ? 'IN_PROGRESS' : 'CLOSED',
        },
      });
      leads.push(lead);
    }
  }

  // Create client users
  const clientPassword = await bcrypt.hash('client123', 10);
  const clients: User[] = [];
  for (let i = 1; i <= 10; i++) {
    // Первые 3 клиента верифицированы (с верифицированным телефоном)
    const isVerified = i <= 3;
    const client = await prisma.user.create({
      data: {
        email: `client${i}@example.com`,
        phone: `+37370000${i.toString().padStart(3, '0')}`,
        password: clientPassword,
        role: UserRole.CLIENT,
        isVerified,
        phoneVerified: isVerified,
        phoneVerifiedAt: isVerified ? new Date(Date.now() - (i * 24 * 60 * 60 * 1000)) : null,
      },
    });
    clients.push(client);
  }

  // Create some reviews for testing (some from authenticated clients, some anonymous)
  const reviewComments = [
    'Отличный мастер, всё сделал быстро и качественно!',
    'Работа выполнена хорошо, рекомендую.',
    'Профессионал своего дела, очень доволен результатом.',
    'Качественная работа, всё в срок.',
    'Мастер с большим опытом, рекомендую!',
  ];

  const criteriaTypes = ['quality', 'speed', 'price', 'politeness'];
  
  // Track which clients have already reviewed which masters to avoid unique constraint violations
  const reviewedMasters = new Map<string, Set<string>>(); // clientPhone -> Set<masterId>
  let anonymousReviewCounter = 1000; // Counter for anonymous reviews to ensure uniqueness
  const reviews: any[] = []; // Array to collect created reviews
  
  for (let masterIndex = 0; masterIndex < Math.min(5, masters.length); masterIndex++) {
    const master = masters[masterIndex];
    for (let i = 1; i <= 5; i++) {
      const isAuthenticated = Math.random() > 0.5; // 50% от авторизованных клиентов
      let client = isAuthenticated ? clients[Math.floor(Math.random() * clients.length)] : null;
      
      // Ensure unique clientPhone for this master (avoid unique constraint violation)
      let clientPhone: string;
      if (client) {
        // Check if this client already reviewed this master
        const clientReviews = reviewedMasters.get(client.phone) || new Set<string>();
        if (clientReviews.has(master.id)) {
          // This client already reviewed this master, use anonymous phone instead
          client = null;
          clientPhone = `+37362222${anonymousReviewCounter++}`;
        } else {
          clientPhone = client.phone;
          clientReviews.add(master.id);
          reviewedMasters.set(client.phone, clientReviews);
        }
      } else {
        // Anonymous review - use unique phone per master
        clientPhone = `+37362222${anonymousReviewCounter++}`;
      }
      
      const rating = Math.floor(Math.random() * 3) + 3; // 3-5 stars
      
      const review = await prisma.review.create({
        data: {
          masterId: master.id,
          clientPhone,
          clientName: client ? `${client.email.split('@')[0]}` : `Reviewer ${i}`,
          clientId: client?.id || null,
          rating,
          comment: reviewComments[Math.floor(Math.random() * reviewComments.length)],
          status: ReviewStatus.VISIBLE,
        },
      });
      
      reviews.push(review); // Collect review for later use

      // Add review criteria
      for (const criteria of criteriaTypes) {
        await prisma.reviewCriteria.create({
          data: {
            reviewId: review.id,
            criteria,
            rating: Math.floor(Math.random() * 2) + rating - 1, // rating ± 1
          },
        });
      }
    }
  }

  // Create bookings from clients
  for (let i = 0; i < 15; i++) {
    const client = clients[Math.floor(Math.random() * clients.length)];
    const master = masters[Math.floor(Math.random() * masters.length)];
    const startTime = new Date();
    startTime.setDate(startTime.getDate() + Math.floor(Math.random() * 30)); // В ближайшие 30 дней
    startTime.setHours(9 + Math.floor(Math.random() * 8), 0, 0, 0); // 9:00 - 17:00
    const endTime = new Date(startTime);
    endTime.setHours(endTime.getHours() + 1);

    await prisma.booking.create({
      data: {
        masterId: master.id,
        clientPhone: client.phone,
        clientName: client.email.split('@')[0],
        clientId: client.id,
        startTime,
        endTime,
        status: ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'][Math.floor(Math.random() * 4)] as BookingStatus,
        notes: Math.random() > 0.7 ? 'Предварительная консультация' : null,
      },
    });
  }

  // Create favorites (clients favoriting masters)
  for (const client of clients.slice(0, 5)) {
    const favoriteMasters = masters.slice(0, Math.floor(Math.random() * 5) + 1);
    for (const master of favoriteMasters) {
      await prisma.favorite.upsert({
        where: {
          userId_masterId: {
            userId: client.id,
            masterId: master.id,
          },
        },
        update: {},
        create: {
          userId: client.id,
          masterId: master.id,
        },
      });
    }
  }

  // Create reports (clients reporting masters - only if they sent a lead)
  const allLeads = await prisma.lead.findMany();
  const clientLeadsMap = new Map<string, any[]>();
  
  // Group leads by client phone
  for (const lead of allLeads) {
    if (!clientLeadsMap.has(lead.clientPhone)) {
      clientLeadsMap.set(lead.clientPhone, []);
    }
    clientLeadsMap.get(lead.clientPhone)!.push(lead);
  }

  const reportReasons = [
    'Некорректное поведение',
    'Некачественная работа',
    'Нарушение сроков',
    'Мошенничество',
    'Грубость',
  ];

  // Create reports only for clients who sent leads
  for (const client of clients.slice(0, 3)) {
    const clientLeads = clientLeadsMap.get(client.phone) || [];
    if (clientLeads.length > 0) {
      // Create 1-2 reports per client
      const reportsCount = Math.floor(Math.random() * 2) + 1;
      const selectedLeads = clientLeads.slice(0, reportsCount);
      
      for (const lead of selectedLeads) {
        await prisma.report.create({
          data: {
            clientId: client.id,
            masterId: lead.masterId,
            leadId: lead.id,
            reason: reportReasons[Math.floor(Math.random() * reportReasons.length)],
            description: `Подробное описание проблемы с мастером. Lead был отправлен ${new Date(lead.createdAt).toLocaleDateString()}.`,
            status: ['PENDING', 'REVIEWED', 'RESOLVED', 'REJECTED'][Math.floor(Math.random() * 4)] as ReportStatus,
            evidence: Math.random() > 0.5 ? JSON.stringify({ photos: ['photo1.jpg', 'photo2.jpg'] }) : null,
          },
        });
      }
    }
  }

  // Create sample payment
  const masterForPayment = masters[0];
  const payment = await prisma.payment.create({
    data: {
      masterId: masterForPayment.id,
      userId: masterForPayment.userId,
      amount: 999,
      currency: 'MDL',
      tariffType: TariffType.VIP,
      status: 'SUCCESS',
      paidAt: new Date(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 дней
    },
  });

  // Создаем audit logs для демонстрации
  console.log('🔐 Creating audit logs...');
  
  const auditActions = [
    { action: 'USER_LOGIN', entityType: 'User', entityId: admin.id },
    { action: 'PROFILE_UPDATE', entityType: 'Master', entityId: masters[0].id },
    { action: 'LEAD_CREATED', entityType: 'Lead', entityId: leads[0].id },
    { action: 'REVIEW_CREATED', entityType: 'Review', entityId: reviews[0].id },
    { action: 'PAYMENT_COMPLETED', entityType: 'Payment', entityId: payment.id },
    { action: 'USER_VERIFIED', entityType: 'User', entityId: masters[0].userId },
    { action: 'MASTER_VIEWED', entityType: 'Master', entityId: masters[1].id },
    { action: 'FAVORITE_ADDED', entityType: 'Favorite', entityId: null },
    { action: 'PASSWORD_CHANGED', entityType: 'User', entityId: clients[0].id },
    { action: 'USER_LOGOUT', entityType: 'User', entityId: admin.id },
  ];

  for (let i = 0; i < auditActions.length; i++) {
    const auditAction = auditActions[i];
    await prisma.auditLog.create({
      data: {
        userId: i % 3 === 0 ? admin.id : i % 2 === 0 ? clients[0].id : masters[0].userId,
        action: auditAction.action,
        entityType: auditAction.entityType,
        entityId: auditAction.entityId,
        ipAddress: `192.168.1.${100 + i}`,
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        oldData: Prisma.JsonNull,
        newData: { timestamp: new Date().toISOString() },
        createdAt: new Date(Date.now() - i * 60 * 60 * 1000), // Разные времена
      },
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
  console.log('👷 Sample masters: master1@example.com / master1 ... master20@example.com / master20');
  console.log('   - Master 1: Verified (APPROVED)');
  console.log('   - Master 2: Pending verification (PENDING)');
  console.log('   - Master 3: Rejected verification (REJECTED)');
  console.log('   - Masters 4-20: Not verified (default)');
  console.log('👤 Sample clients: client1@example.com / client123 ... client10@example.com / client123');
  console.log('   - Clients 1-3: Verified (phone verified)');
  console.log('   - Clients 4-10: Not verified (default)');
  console.log('🔐 Audit logs: 10 sample logs created');
  console.log('💎 Tariffs: BASIC, VIP, PREMIUM plans created');
  console.log('✅ Verification system: Sample verification records created');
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