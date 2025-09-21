// backend/prisma/seed.js
import dotenv from 'dotenv';
dotenv.config();
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding DB...');

  // Users
  const admin = await prisma.user.upsert({
    where: { email: 'admin@bob.com' },
    update: {},
    create: { name: 'Admin Bob', email: 'admin@bob.com', role: 'ADMIN' }
  });

  const jean = await prisma.user.upsert({
    where: { email: 'jean@bob.com' },
    update: {},
    create: { name: 'Jean Ruiz', email: 'jean@bob.com', role: 'USER' }
  });

  const paul = await prisma.user.upsert({
    where: { email: 'paul@bob.com' },
    update: {},
    create: { name: 'Paul Gomez', email: 'paul@bob.com', role: 'USER' }
  });

  // Accounts
  await prisma.account.upsert({
    where: { userId: admin.id },
    update: {},
    create: { userId: admin.id, balance: "0.00", locked: "0.00" }
  });

  await prisma.account.upsert({
    where: { userId: jean.id },
    update: {},
    create: { userId: jean.id, balance: "5000.00", locked: "1500.00" }
  });

  await prisma.account.upsert({
    where: { userId: paul.id },
    update: {},
    create: { userId: paul.id, balance: "2000.00", locked: "0.00" }
  });

  // Auctions sample
  const now = new Date();
  const auctions = [
    { title: 'Camión Volquete - Año 2012', startAt: new Date(now.getTime() - 48*3600*1000), endAt: new Date(now.getTime() - 24*3600*1000), status: 'ENDED' },
    { title: 'Plataforma Hidráulica', startAt: new Date(now.getTime() - 2*3600*1000), endAt: new Date(now.getTime() + 4*3600*1000), status: 'LIVE' },
    { title: 'Camioneta Toyota - Lote A', startAt: new Date(now.getTime() + 5*3600*1000), endAt: new Date(now.getTime() + 17*3600*1000), status: 'UPCOMING' },
    { title: 'Grúa Industrial - Sector 3', startAt: new Date(now.getTime() - 10*3600*1000), endAt: new Date(now.getTime() + 2*3600*1000), status: 'LIVE' }
  ];

  for (const a of auctions) {
    await prisma.auction.upsert({
      where: { title: a.title },
      update: {},
      create: {
        title: a.title,
        description: `${a.title} - demo`,
        startAt: a.startAt,
        endAt: a.endAt,
        status: a.status
      }
    });
  }

  // Example payment by Jean (pending validation)
  const auction = await prisma.auction.findFirst();
  const payment = await prisma.payment.create({
    data: {
      userId: jean.id,
      auctionId: auction.id,
      amount: "1500.00",
      currency: "USD",
      method: 'BANK_TRANSFER',
      status: 'PENDING_VALIDATION',
      reference: 'TF-123-JEAN'
    }
  });

  // Create a transaction audit entry (pending)
  await prisma.transaction.create({
    data: {
      userId: jean.id,
      paymentId: payment.id,
      auctionId: auction.id,
      accountId: (await prisma.account.findUnique({ where: { userId: jean.id } })).id,
      type: 'DEPOSIT_GUARANTEE',
      direction: 'DEBIT',
      amount: "1500.00",
      currency: "USD",
      note: 'Depósito pendiente de validación'
    }
  });

  console.log('Seed finished.');
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
