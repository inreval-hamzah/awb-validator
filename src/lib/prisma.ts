import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not defined in your environment variables.");
}

// Pola Global Caching untuk mengamankan koneksi pooling database dari fitur Fast Refresh Next.js
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  prismaAdapter: PrismaPg | undefined;
};

// 1. Amankan instans driver adapter postgres
const adapter =
  globalForPrisma.prismaAdapter ??
  new PrismaPg({
    connectionString,
    // Opsional: Anda dapat menyematkan konfigurasi Pool di sini (misal: max, idleTimeoutMillis) jika diperlukan
  });

// 2. Amankan instans Prisma Client
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });

// 3. Simpan instans ke globalThis hanya pada mode development
if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
  globalForPrisma.prismaAdapter = adapter;
}
