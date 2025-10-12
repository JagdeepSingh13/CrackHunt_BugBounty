import { PrismaClient } from "@prisma/client";

// Create a single instance of PrismaClient
export const db = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'info', 'warn', 'error'] : ['error'],
});

// Graceful shutdown
process.on('beforeExit', async () => {
  await db.$disconnect();
});

export default db;
