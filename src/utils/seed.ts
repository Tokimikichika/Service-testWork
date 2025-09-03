import { PrismaClient } from '@prisma/client';
import { AuthUtils } from '../utils/auth';
import { config } from 'dotenv';

config();

const prisma = new PrismaClient();

async function seed() {
  try {
    console.log('Starting database seeding...');

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
    const existingAdmin = await prisma.user.findUnique({
      where: { email: adminEmail }
    });

    if (existingAdmin) {
      console.log('Admin user already exists');
      return;
    }

    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
    const hashedPassword = await AuthUtils.hashPassword(adminPassword);

    const adminUser = await prisma.user.create({
      data: {
        fullName: 'System Administrator',
        dateOfBirth: new Date('1980-01-01'),
        email: adminEmail,
        password: hashedPassword,
        role: 'ADMIN',
        status: 'ACTIVE'
      }
    });

    console.log('Admin user created successfully:');
    console.log(`Email: ${adminUser.email}`);
    console.log(`Password: ${adminPassword}`);
    console.log('Role: ADMIN');
    
    const testUserPassword = 'user123';
    const testHashedPassword = await AuthUtils.hashPassword(testUserPassword);

    const testUser = await prisma.user.create({
      data: {
        fullName: 'Иван Иванов',
        dateOfBirth: new Date('1990-05-15'),
        email: 'user@example.com',
        password: testHashedPassword,
        role: 'USER',
        status: 'ACTIVE'
      }
    });

    console.log('Test user created successfully:');
    console.log(`Email: ${testUser.email}`);
    console.log(`Password: ${testUserPassword}`);
    console.log('Role: USER');

  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  seed()
    .then(() => {
      console.log(' Database seeding completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error(' Database seeding failed:', error);
      process.exit(1);
    });
}

export default seed;