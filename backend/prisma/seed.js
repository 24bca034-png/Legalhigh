const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const adminHash = await bcrypt.hash('Admin@1234', 10);
  const customerHash = await bcrypt.hash('Client@1234', 10);

  await prisma.user.upsert({
    where: { email: 'admin@legalhigh.in' },
    update: {},
    create: {
      email: 'admin@legalhigh.in',
      passwordHash: adminHash,
      fullName: 'Legalhigh Managing Partner',
      phone: '+91-9820000001',
      role: 'ADMIN',
    },
  });

  const c1 = await prisma.user.upsert({
    where: { email: 'client1@acmecorp.in' },
    update: {},
    create: {
      email: 'client1@acmecorp.in',
      passwordHash: customerHash,
      fullName: 'Aarav Mehta',
      phone: '+91-9820011223',
      role: 'CUSTOMER',
    },
  });

  const c1Addr = await prisma.address.findFirst({ where: { userId: c1.id } });
  if (!c1Addr) {
    await prisma.address.create({
      data: {
        userId: c1.id,
        label: 'Head Office',
        addressLine: '501, Acme Towers, BKC',
        city: 'Mumbai',
        stateCode: '27',
        stateName: 'Maharashtra',
        postalCode: '400051',
        gstin: '27AABCA1234E1Z5',
        isDefault: true,
      },
    });
  }

  const c2 = await prisma.user.upsert({
    where: { email: 'client2@techventures.in' },
    update: {},
    create: {
      email: 'client2@techventures.in',
      passwordHash: customerHash,
      fullName: 'Priya Nair',
      phone: '+91-9845099887',
      role: 'CUSTOMER',
    },
  });

  const c2Addr = await prisma.address.findFirst({ where: { userId: c2.id } });
  if (!c2Addr) {
    await prisma.address.create({
      data: {
        userId: c2.id,
        label: 'Registered Office',
        addressLine: '88, Indiranagar 100ft Road',
        city: 'Bengaluru',
        stateCode: '29',
        stateName: 'Karnataka',
        postalCode: '560038',
        gstin: '29AABCT5678F1Z2',
        isDefault: true,
      },
    });
  }

  const products = [
    {
      name: 'Corporate Retainer – Monthly Advisory',
      description: 'Ongoing corporate legal advisory, board resolutions, and compliance review.',
      category: 'Corporate Advisory',
      hsnSacCode: '998211',
      price: 50000.0,
      gstRate: 18.0,
      stock: 500,
    },
    {
      name: 'M&A Due Diligence Package',
      description: 'Comprehensive legal due diligence for mergers and acquisitions.',
      category: 'Mergers & Acquisitions',
      hsnSacCode: '998212',
      price: 150000.0,
      gstRate: 18.0,
      stock: 100,
    },
    {
      name: 'Commercial Contract Drafting & Review',
      description: 'Drafting and redlining of SaaS, MSA, NDA, and vendor agreements.',
      category: 'Contract Law',
      hsnSacCode: '998213',
      price: 15000.0,
      gstRate: 18.0,
      stock: 1000,
    },
    {
      name: 'Trademark Registration & Filing',
      description: 'End-to-end trademark search, application filing, and examination response.',
      category: 'Intellectual Property',
      hsnSacCode: '998214',
      price: 12000.0,
      gstRate: 18.0,
      stock: 500,
    },
    {
      name: 'Employment & POSH Policy Compliance',
      description: 'Drafting employment agreements, ESOP policies, and POSH compliance setup.',
      category: 'Employment Law',
      hsnSacCode: '998211',
      price: 25000.0,
      gstRate: 18.0,
      stock: 300,
    },
    {
      name: 'Startup Incorporation & ROC Filing',
      description: 'Private Limited / LLP incorporation with MCA and statutory filings.',
      category: 'Corporate Advisory',
      hsnSacCode: '998221',
      price: 18000.0,
      gstRate: 18.0,
      stock: 400,
    },
  ];

  for (const prod of products) {
    const existing = await prisma.product.findFirst({ where: { name: prod.name } });
    if (!existing) {
      await prisma.product.create({ data: prod });
    }
  }

  // eslint-disable-next-line no-console
  console.log('Seed data inserted successfully.');
}

main()
  .catch((e) => {
    // eslint-disable-next-line no-console
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
