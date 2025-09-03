import { PrismaClient } from '@prisma/client';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-key';
process.env.DATABASE_URL = 'file:./test.db';

beforeAll(async () => {
});

afterAll(async () => {
  const prisma = new PrismaClient();
  await prisma.$disconnect();
});

global.console = {
  ...console,
  log: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  info: jest.fn(),
};