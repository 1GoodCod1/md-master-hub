import {
  PrismaClient,
  TariffType,
  UserRole,
  LeadStatus,
  ReviewStatus,
  BookingStatus,
  ReportStatus,
  ReportAction,
  AvailabilityStatus,
} from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';

dotenv.config();

/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-return */
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// --- Demo data: names (Moldova/Romania style), comments, reasons ---
const FIRST_NAMES = [
  'Ion', 'Maria', 'Andrei', 'Elena', 'Vasile', 'Ana', 'Nicolae', 'Elena',
  'Alexandru', 'Natalia', 'Dumitru', 'Olga', 'Mihai', 'Tatiana', 'Gheorghe',
  'Viorica', 'Vlad', 'Irina', 'Sergei', 'Ecaterina', 'Pavel', 'Svetlana',
  'Constantin', 'Ludmila', 'Igor', 'Alina', 'Maxim', 'Diana', 'Victor',
  'Angela', 'Oleg', 'Marina', 'Denis', 'Nadejda', 'Roman', 'Valentina',
  'Artur', 'Kristina', 'Vadim', 'Inna', 'Ruslan', 'Yulia', 'Ivan', 'Olesea',
];
const LAST_NAMES = [
  'Rusu', 'Cojocari', 'Munteanu', 'Botnari', 'Stoian', 'Ciobanu', 'Grecu',
  'Popa', 'Mihalachi', 'Ceban', 'Rotari', 'Grosu', 'Stratan', 'Bodiu',
  'Turcan', 'Gutu', 'Balan', 'Covali', 'Sandu', 'Mardari', 'Gherman',
  'Bivol', 'Cazacu', 'Goncear', 'Cojocaru', 'Mocanu', 'Tataru', 'Ursu',
  'Bostan', 'Gavrilita', 'Cojoc', 'Botezatu', 'Croitor', 'Grigoras',
];
const REVIEW_COMMENTS = [
  'Profesionist, lucrarea a fost făcută la timp și calitativ.',
  'Recomand! Preț rezonabil, maestru atent la detalii.',
  'Mulțumesc pentru reparație rapidă. Totul funcționează perfect.',
  'Servicii de calitate, voi apela din nou.',
  'Foarte mulțumit de rezultat. Recomand cu încredere.',
  'Lucrare curată, respectă termenul stabilit.',
  'Bun raport calitate-preț. Comunicare plăcută.',
  'A rezolvat problema rapid. Profesional.',
  'Recomand tuturor. Experiență plăcută.',
  'Mulțumit de colaborare. Voi recomanda prietenilor.',
  'Serios și responsabil. Lucrarea la nivel.',
  'Preț corect, execuție rapidă. A+',
  'Am găsit ce căutam. Mulțumesc!',
  'Servicii la timp, calitate bună.',
  'Recomand cu căldură. Maestru de încredere.',
];
const REPORT_REASONS = [
  'Nu a răspuns la apeluri după ce am convenit lucrarea.',
  'Lucrarea nu corespunde cu ce am convenit.',
  'Comportament nepotrivit.',
  'A întârzia fără să anunțe.',
  'Prețul a fost schimbat fără acord.',
  'Calitate slabă a lucrării.',
  'Nu a terminat lucrarea la termen.',
];
const LEAD_MESSAGES = [
  'Bună ziua, am nevoie de reparație la frigider.',
  'Salut, cât costă montajul unei prize?',
  'Aș dori o ofertă pentru reparație TV.',
  'Când aveți timp pentru o estimare?',
  'Am o urgență, apă în baie. Puteți veni azi?',
  'Interesat de serviciile dumneavoastră.',
  'Bună, am nevoie de un specialist pentru instalație.',
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!;
}
function pickMany<T>(arr: T[], count: number): T[] {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, arr.length));
}
function randomPhone(): string {
  const prefix = pick(['60', '69', '78', '79', '76']);
  const rest = String(Math.floor(100000 + Math.random() * 900000));
  return `+373${prefix}${rest}`;
}
function addDays(d: Date, days: number): Date {
  const out = new Date(d);
  out.setDate(out.getDate() + days);
  return out;
}
function randomPastDays(maxDays: number): Date {
  const days = Math.floor(Math.random() * maxDays);
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
}
function slugFromName(first: string, last: string, suffix: number): string {
  const base = `${first}-${last}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);
  return suffix ? `${base}-${suffix}` : base;
}

async function main() {
  console.log('🌱 Seeding database...');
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
  const categoriesData = [
    { name: 'Ремонт техники', slug: 'remont-tehniki', icon: '🔧' },
    { name: 'Строительство', slug: 'stroitelstvo', icon: '🏗️' },
    { name: 'Отделочные работы', slug: 'otdelochnye-raboty', icon: '🎨' },
    { name: 'Сантехника', slug: 'santehnika', icon: '🚿' },
    { name: 'Электрика', slug: 'elektrika', icon: '⚡' },
    { name: 'Мебель', slug: 'mebel', icon: '🛋️' },
    { name: 'Уборка', slug: 'uborka', icon: '🧹' },
    { name: 'Курьерские услуги', slug: 'kurierskie-uslugi', icon: '🚚' },
  ];

  for (const category of categoriesData) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    });
  }

  // Create cities
  const citiesData = [
    { name: 'Кишинев', slug: 'chisinau' },
    { name: 'Бельцы', slug: 'balti' },
    { name: 'Кагул', slug: 'cahul' },
    { name: 'Унгены', slug: 'ungeni' },
    { name: 'Сороки', slug: 'soroca' },
    { name: 'Орхей', slug: 'orhei' },
    { name: 'Дубоссары', slug: 'dubasari' },
    { name: 'Тирасполь', slug: 'tiraspol' },
  ];

  for (const city of citiesData) {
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

  const categories = await prisma.category.findMany({ select: { id: true } });
  const cities = await prisma.city.findMany({ select: { id: true } });
  if (categories.length === 0 || cities.length === 0) {
    console.log('✅ Base seed done. No categories/cities, skipping demo.');
    return;
  }

  const clientPassword = await bcrypt.hash('client123', 10);
  const masterPassword = await bcrypt.hash('master123', 10);
  const usedPhones = new Set<string>();
  const usedEmails = new Set<string>();
  function uniquePhone(): string {
    let p: string;
    do {
      p = randomPhone();
    } while (usedPhones.has(p));
    usedPhones.add(p);
    return p;
  }
  function uniqueEmail(prefix: string, n: number, role: string): string {
    const email = `${prefix}.${n}@demo.moldmasters.md`;
    if (usedEmails.has(email))
      return `${prefix}.${n}.${role}@demo.moldmasters.md`;
    usedEmails.add(email);
    return email;
  }

  console.log('👥 Creating 100 clients...');
  const clientUsers: {
    id: string;
    phone: string;
    firstName: string;
    lastName: string;
  }[] = [];
  for (let i = 0; i < 100; i++) {
    const firstName = pick(FIRST_NAMES);
    const lastName = pick(LAST_NAMES);
    const phone = uniquePhone();
    const email = uniqueEmail('client', i, 'c');
    const u = await prisma.user.create({
      data: {
        email,
        phone,
        password: clientPassword,
        firstName,
        lastName,
        role: UserRole.CLIENT,
        isVerified: true,
      },
      select: { id: true, phone: true, firstName: true, lastName: true },
    });
    clientUsers.push({
      id: u.id,
      phone: u.phone,
      firstName: u.firstName ?? firstName,
      lastName: u.lastName ?? lastName,
    });
  }

  console.log(
    '👷 Creating 300 masters (first 100 get PREMIUM free 1 month)...',
  );
  const mastersMeta: { masterId: string; userId: string }[] = [];
  const masterSlugs = new Set<string>();
  const now = new Date();
  const premiumFreeEnd = addDays(now, 30);

  for (let i = 0; i < 300; i++) {
    const firstName = pick(FIRST_NAMES);
    const lastName = pick(LAST_NAMES);
    const phone = uniquePhone();
    const email = uniqueEmail('master', i, 'm');
    let slug = slugFromName(firstName, lastName, 0);
    let suffix = 0;
    while (masterSlugs.has(slug)) {
      suffix++;
      slug = slugFromName(firstName, lastName, suffix);
    }
    masterSlugs.add(slug);

    const isFirstHundred = i < 100;
    const tariffType = isFirstHundred
      ? TariffType.PREMIUM
      : pick([TariffType.BASIC, TariffType.VIP, TariffType.PREMIUM]);
    let tariffExpiresAt: Date | null = null;
    if (isFirstHundred) {
      tariffExpiresAt = premiumFreeEnd;
    } else if (tariffType !== TariffType.BASIC) {
      tariffExpiresAt =
        Math.random() > 0.5 ? addDays(now, 30) : randomPastDays(20);
    }

    const user = await prisma.user.create({
      data: {
        email,
        phone,
        password: masterPassword,
        firstName,
        lastName,
        role: UserRole.MASTER,
        isVerified: true,
      },
    });

    const master = await prisma.master.create({
      data: {
        userId: user.id,
        slug,
        description: `Maestru cu experiență în domeniu. Servicii de calitate.`,
        cityId: pick(cities).id,
        categoryId: pick(categories).id,
        tariffType,
        tariffExpiresAt,
        experienceYears: Math.floor(1 + Math.random() * 15),
        rating: 0,
        totalReviews: 0,
        availabilityStatus: pick([
          AvailabilityStatus.AVAILABLE,
          AvailabilityStatus.BUSY,
          AvailabilityStatus.OFFLINE,
        ]),
      },
      select: { id: true, userId: true },
    });
    mastersMeta.push({ masterId: master.id, userId: master.userId });
  }
  const masterIds = mastersMeta.map((m) => m.masterId);

  console.log('📁 Creating file placeholders (avatars, photos)...');
  const fileIds: string[] = [];
  const totalFileSlots = 300 + 300 * 3 + 400;
  for (let i = 0; i < totalFileSlots; i++) {
    const sub = i < 300 ? 'avatars' : i < 1200 ? 'masters' : 'reviews';
    const name = `${sub}-${i}.jpg`;
    const path = `uploads/seed/${sub}/${name}`;
    const file = await prisma.file.create({
      data: {
        filename: name,
        path,
        mimetype: 'image/jpeg',
        size: 50000 + Math.floor(Math.random() * 100000),
      },
      select: { id: true },
    });
    fileIds.push(file.id);
  }

  let fileIdx = 0;
  const nextFileId = () => fileIds[fileIdx++]!;
  for (let i = 0; i < 300; i++) {
    const fid = nextFileId();
    const { masterId, userId } = mastersMeta[i]!;
    await prisma.user.update({
      where: { id: userId },
      data: { avatarFileId: fid },
    });
    await prisma.master.update({
      where: { id: masterId },
      data: { avatarFileId: fid },
    });
  }
  for (const mid of masterIds) {
    const count = 1 + Math.floor(Math.random() * 4);
    for (let o = 0; o < count; o++) {
      await prisma.masterPhoto.create({
        data: {
          masterId: mid,
          fileId: nextFileId(),
          order: o,
        },
      });
    }
  }

  const mastersWithReviews = new Map<
    string,
    { rating: number; count: number }
  >();
  for (const id of masterIds) {
    mastersWithReviews.set(id, { rating: 0, count: 0 });
  }
  function updateMasterRating(masterId: string, newRating: number) {
    const r = mastersWithReviews.get(masterId)!;
    const total = r.rating * r.count + newRating;
    r.count += 1;
    r.rating = total / r.count;
  }

  console.log('⭐ Creating reviews (with photos for some)...');
  const reviewIds: string[] = [];
  const reviewKey = new Set<string>();
  let anonymousPhoneIdx = 0;
  const numReviews = 600 + Math.floor(Math.random() * 200);
  for (let i = 0; i < numReviews; i++) {
    const masterId = pick(masterIds);
    const rating = 1 + Math.floor(Math.random() * 5);
    const hasClient = Math.random() > 0.3;
    const client = hasClient ? pick(clientUsers) : null;
    const clientPhone =
      client?.phone ??
      `+3737000${String(anonymousPhoneIdx++).padStart(4, '0')}`;
    const key = `${masterId}:${clientPhone}`;
    if (reviewKey.has(key)) continue;
    reviewKey.add(key);
    const review = await prisma.review.create({
      data: {
        masterId,
        clientPhone,
        clientName: client
          ? undefined
          : `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
        clientId: client?.id ?? null,
        rating,
        comment: Math.random() > 0.2 ? pick(REVIEW_COMMENTS) : null,
        status: pick([
          ReviewStatus.VISIBLE,
          ReviewStatus.VISIBLE,
          ReviewStatus.PENDING,
        ]),
      },
      select: { id: true },
    });
    reviewIds.push(review.id);
    updateMasterRating(masterId, rating);
    if (Math.random() > 0.6 && fileIdx < fileIds.length) {
      await prisma.reviewFile.create({
        data: { reviewId: review.id, fileId: nextFileId() },
      });
    }
  }
  for (const [masterId, r] of mastersWithReviews) {
    if (r.count > 0) {
      await prisma.master.update({
        where: { id: masterId },
        data: {
          rating: Math.round(r.rating * 10) / 10,
          totalReviews: r.count,
        },
      });
    }
  }

  // Popular on homepage = isFeatured (same as backend getPopularMasters)
  const tariffOrder = [TariffType.PREMIUM, TariffType.VIP, TariffType.BASIC];
  const forFeatured = await prisma.master.findMany({
    where: { id: { in: masterIds } },
    select: { id: true, tariffType: true, rating: true, totalReviews: true },
  });
  const sorted = forFeatured.sort((a, b) => {
    const ti =
      tariffOrder.indexOf(a.tariffType) - tariffOrder.indexOf(b.tariffType);
    if (ti !== 0) return ti;
    return (b.rating ?? 0) - (a.rating ?? 0);
  });
  const featuredIds = sorted.slice(0, 50).map((m) => m.id);
  await prisma.master.updateMany({
    where: { id: { in: featuredIds } },
    data: { isFeatured: true },
  });
  console.log('🌟 Marked 50 masters as featured (popular on homepage)');

  console.log('📅 Creating bookings...');
  const statuses = [
    BookingStatus.PENDING,
    BookingStatus.CONFIRMED,
    BookingStatus.COMPLETED,
    BookingStatus.CANCELLED,
  ];
  for (let i = 0; i < 350; i++) {
    const masterId = pick(masterIds);
    const client = pick(clientUsers);
    const start = randomPastDays(60);
    const duration = 60 + Math.floor(Math.random() * 120);
    const end = new Date(start.getTime() + duration * 60 * 1000);
    await prisma.booking.create({
      data: {
        masterId,
        clientId: client.id,
        clientPhone: client.phone,
        clientName: `${client.firstName} ${client.lastName}`.trim() || 'Client',
        startTime: start,
        endTime: end,
        status: pick(statuses),
        notes: Math.random() > 0.7 ? 'Notă: prefer dimineața.' : null,
      },
    });
  }

  console.log('📩 Creating leads...');
  for (let i = 0; i < 500; i++) {
    const masterId = pick(masterIds);
    const client = Math.random() > 0.4 ? pick(clientUsers) : null;
    await prisma.lead.create({
      data: {
        masterId,
        clientPhone: client?.phone ?? randomPhone(),
        clientName: client ? undefined : pick(FIRST_NAMES),
        clientId: client?.id ?? null,
        message: pick(LEAD_MESSAGES),
        status: pick([
          LeadStatus.NEW,
          LeadStatus.IN_PROGRESS,
          LeadStatus.CLOSED,
          LeadStatus.SPAM,
        ]),
      },
    });
  }

  console.log('🚩 Creating reports...');
  for (let i = 0; i < 80; i++) {
    const client = pick(clientUsers);
    const masterId = pick(masterIds);
    await prisma.report.create({
      data: {
        clientId: client.id,
        masterId,
        reason: pick(REPORT_REASONS),
        description: 'Semnalare din seed. Motiv: ' + pick(REPORT_REASONS),
        status: pick([
          ReportStatus.PENDING,
          ReportStatus.REVIEWED,
          ReportStatus.RESOLVED,
          ReportStatus.REJECTED,
        ]),
        action:
          Math.random() > 0.5
            ? pick([ReportAction.NO_ACTION, ReportAction.WARNING_MASTER])
            : null,
      },
    });
  }

  console.log('❤️ Creating favorites...');
  for (let i = 0; i < 200; i++) {
    const user = pick(clientUsers);
    const masterId = pick(masterIds);
    try {
      await prisma.favorite.create({
        data: { userId: user.id, masterId },
      });
    } catch {
      // ignore duplicate
    }
  }

  console.log('✅ Seeding completed successfully!');
  console.log('👑 Admin: admin@moldmasters.md / admin123');
  console.log(
    '👥 Clients: client.0@demo.moldmasters.md ... client.99@demo.moldmasters.md / client123',
  );
  console.log(
    '👷 Masters: master.0@demo.moldmasters.md ... master.299@demo.moldmasters.md / master123',
  );
  console.log(
    '💎 First 100 masters: PREMIUM free until ' +
      premiumFreeEnd.toISOString().slice(0, 10),
  );
  console.log(
    '📁 Photos: paths under uploads/seed/ (add files to backend/uploads/seed/ if needed)',
  );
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
