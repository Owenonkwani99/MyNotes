const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  // Create tiers if none exist
  const existingTiers = await prisma.tier.findMany();
  let tiers;

  if (existingTiers.length === 0) {
    tiers = await Promise.all([
      prisma.tier.create({
        data: {
          id: 'free',
          name: 'Free',
          description: 'Basic access to notes',
          price: 0,
        },
      }),
      prisma.tier.create({
        data: {
          id: 'b_student',
          name: 'B Student',
          description: 'Limited Access to Premium features',
          price: 135,
        },
      }),
      prisma.tier.create({
        data: {
          id: 'a_student',
          name: 'A Student',
          description: 'Full Access to Premium features',
          price: 165,
        },
      }),
    ]);
    console.log('✅ Created tiers:', tiers.map(t => t.name));
  } else {
    console.log('ℹ️ Tiers already exist, skipping creation');
    tiers = existingTiers;
  }

  // Create test users
  try {
    const users = await Promise.all([
      prisma.user.upsert({
        where: { email: 'free@mynotes.app' },
        update: {},
        create: {
          email: 'free@mynotes.app',
          username: 'freeuser',
          password: await bcrypt.hash('free@123', 10),
          userTier: 'Free',
          tier_id: 'free',
        },
      }),
      prisma.user.upsert({
        where: { email: 'bstudent@mynotes.app' },
        update: {},
        create: {
          email: 'bstudent@mynotes.app',
          username: 'bstudent',
          password: await bcrypt.hash('b@123', 10),
          userTier: 'B Student',
          tier_id: 'b_student',
        },
      }),
      prisma.user.upsert({
        where: { email: 'astudent@mynotes.app' },
        update: {},
        create: {
          email: 'astudent@mynotes.app',
          username: 'astudent',
          password: await bcrypt.hash('a@123', 10),
          userTier: 'A Student',
          tier_id: 'a_student',
        },
      }),
      prisma.user.upsert({
        where: { email: 'admin@mynotes.app' },
        update: { role: 'ADMIN' },
        create: {
          email: 'admin@mynotes.app',
          username: 'admin',
          password: await bcrypt.hash('admin@123', 10),
          userTier: 'A Student',
          tier_id: 'a_student',
          role: 'ADMIN',
          firstName: 'Admin',
          lastName: 'User',
          isActive: true,
        },
      }),
      prisma.user.upsert({
        where: { email: 'superadmin@mynotes.app' },
        update: { role: 'SUPER_ADMIN' },
        create: {
          email: 'superadmin@mynotes.app',
          username: 'superadmin',
          password: await bcrypt.hash('super@123', 10),
          userTier: 'A Student',
          tier_id: 'a_student',
          role: 'SUPER_ADMIN',
          firstName: 'Super',
          lastName: 'Admin',
          isActive: true,
        },
      }),
    ]);

    console.log('✅ Created/updated users:', users.map(u => u.username));
  } catch (error) {
    console.error('❌ Error creating users:', error);
  }
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    console.log('🌱 Seeding completed.');
  });