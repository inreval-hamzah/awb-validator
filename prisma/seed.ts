import * as bcrypt from "bcryptjs";
import "dotenv/config"; // Pastikan dotenv dipanggil paling atas
import { Pool } from "pg"; // Menggunakan driver bawaan pg pool
import { PrismaPg } from "@prisma/adapter-pg";
import {
  AwbStatus,
  PrismaClient,
  ScanActor,
  UserRole,
} from "../src/generated/prisma";

// 1. Ambil koneksi database dari env
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not defined in your environment variables.");
}

// 2. Buat instans adapter driver PostgreSQL
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);

// 3. Masukkan adapter ke dalam opsi PrismaClient
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Start seeding...");

  /*

  |--------------------------------------------------------------------------
  | CLEANUP (Menggunakan Transaksi untuk Mencegah Deadlock Kontrains)
  |--------------------------------------------------------------------------
  */
  // Dioptimasi: Eksekusi berurutan dalam satu transaksi agar tidak melanggar batasan Foreign Key (FK) database
  await prisma.$transaction([
    prisma.scanLog.deleteMany(),
    prisma.handoverItem.deleteMany(),
    prisma.handoverBatch.deleteMany(),
    prisma.refreshToken.deleteMany(),
    prisma.awb.deleteMany(),
    prisma.user.deleteMany(),
    prisma.vendor.deleteMany(),
    prisma.warehouse.deleteMany(),
  ]);

  /*

  |--------------------------------------------------------------------------
  | WAREHOUSES
  |--------------------------------------------------------------------------
  */

  const warehouseJakarta = await prisma.warehouse.create({
    data: {
      code: "WH-JKT-001",
      name: "Gudang Utama Jakarta",
      address: "Jakarta, Indonesia",
      timezone: "Asia/Jakarta",
    },
  });

  const warehouseBandung = await prisma.warehouse.create({
    data: {
      code: "WH-BDG-001",
      name: "Gudang Bandung",
      address: "Bandung, Indonesia",
      timezone: "Asia/Jakarta",
    },
  });

  /*

  |--------------------------------------------------------------------------
  | VENDORS
  |--------------------------------------------------------------------------
  */

  const vendorJne = await prisma.vendor.create({
    data: {
      name: "JNE Express",
    },
  });

  await prisma.vendor.create({
    data: {
      name: "J&T Express",
    },
  });

  await prisma.vendor.create({
    data: {
      name: "SiCepat Ekspres",
    },
  });

  /*

  |--------------------------------------------------------------------------
  | PASSWORD
  |--------------------------------------------------------------------------
  */

  const passwordHash = await bcrypt.hash("password123", 12);

  /*

  |--------------------------------------------------------------------------
  | USERS
  |--------------------------------------------------------------------------
  */

  await prisma.user.create({
    data: {
      name: "Amir Hamzah Harahap",
      email: "hamzah@inreval.com",
      passwordHash,
      role: UserRole.SUPER_ADMIN,
      warehouseId: warehouseJakarta.id,
    },
  });

  const adminJakarta = await prisma.user.create({
    data: {
      name: "Admin Jakarta",
      email: "admin.jakarta@inreval.com",
      passwordHash,
      role: UserRole.ADMIN,
      warehouseId: warehouseJakarta.id,
    },
  });

  const dispatcherJakarta = await prisma.user.create({
    data: {
      name: "Dispatcher Jakarta",
      email: "dispatcher.jakarta@inreval.com",
      passwordHash,
      role: UserRole.DISPATCHER,
      warehouseId: warehouseJakarta.id,
    },
  });

  const adminBandung = await prisma.user.create({
    data: {
      name: "Admin Bandung",
      email: "admin.bandung@inreval.com",
      passwordHash,
      role: UserRole.ADMIN,
      warehouseId: warehouseBandung.id,
    },
  });

  await prisma.user.create({
    data: {
      name: "Dispatcher Bandung",
      email: "dispatcher.bandung@inreval.com",
      passwordHash,
      role: UserRole.DISPATCHER,
      warehouseId: warehouseBandung.id,
    },
  });

  /*

  |--------------------------------------------------------------------------
  | AWBS
  |--------------------------------------------------------------------------
  */

  const awb1 = await prisma.awb.create({
    data: {
      awbNumber: "AWB-JKT-000001",
      status: AwbStatus.READY_TO_SHIP,
      warehouseId: warehouseJakarta.id,
      adminScannedAt: new Date(),
      adminScannerId: adminJakarta.id,
    },
  });

  const awb2 = await prisma.awb.create({
    data: {
      awbNumber: "AWB-JKT-000002",
      status: AwbStatus.DISPATCH_SCANNED,
      warehouseId: warehouseJakarta.id,
      adminScannedAt: new Date(),
      dispatcherScannedAt: new Date(),
      adminScannerId: adminJakarta.id,
      dispatcherScannerId: dispatcherJakarta.id,
    },
  });

  const awb3 = await prisma.awb.create({
    data: {
      awbNumber: "AWB-JKT-000003",
      status: AwbStatus.HANDED_OVER,
      warehouseId: warehouseJakarta.id,
      adminScannedAt: new Date(),
      dispatcherScannedAt: new Date(),
      handedOverAt: new Date(),
      adminScannerId: adminJakarta.id,
      dispatcherScannerId: dispatcherJakarta.id,
    },
  });

  const awb4 = await prisma.awb.create({
    data: {
      awbNumber: "AWB-BDG-000001",
      status: AwbStatus.READY_TO_SHIP,
      warehouseId: warehouseBandung.id,
      adminScannedAt: new Date(),
      adminScannerId: adminBandung.id,
    },
  });

  /*

  |--------------------------------------------------------------------------
  | HANDOVER BATCH
  |--------------------------------------------------------------------------
  */

  const handoverBatch = await prisma.handoverBatch.create({
    data: {
      handoverCode: "HND-20260513-0001",
      courierName: "Budi Santoso",
      vehiclePlate: "B 1234 XYZ",
      notes: "Handover shift pagi",
      vendorId: vendorJne.id,
      dispatcherId: dispatcherJakarta.id,
      warehouseId: warehouseJakarta.id,
    },
  });

  /*

  |--------------------------------------------------------------------------
  | HANDOVER ITEMS
  |--------------------------------------------------------------------------
  */

  await prisma.handoverItem.create({
    data: {
      handoverBatchId: handoverBatch.id,
      awbId: awb3.id,
    },
  });

  /*

  |--------------------------------------------------------------------------
  | SCAN LOGS
  |--------------------------------------------------------------------------
  */

  await prisma.scanLog.createMany({
    data: [
      {
        awbId: awb1.id,
        userId: adminJakarta.id,
        actor: ScanActor.ADMIN,
        previousStatus: null,
        newStatus: AwbStatus.READY_TO_SHIP,
        notes: "Initial admin scan",
        ipAddress: "127.0.0.1",
        userAgent: "Seeder Script",
      },
      {
        awbId: awb2.id,
        userId: adminJakarta.id,
        actor: ScanActor.ADMIN,
        previousStatus: null,
        newStatus: AwbStatus.READY_TO_SHIP,
        notes: "Admin validation scan",
        ipAddress: "127.0.0.1",
        userAgent: "Seeder Script",
      },
      {
        awbId: awb2.id,
        userId: dispatcherJakarta.id,
        actor: ScanActor.DISPATCHER,
        previousStatus: AwbStatus.READY_TO_SHIP,
        newStatus: AwbStatus.DISPATCH_SCANNED,
        notes: "Dispatcher scan completed",
        ipAddress: "127.0.0.1",
        userAgent: "Seeder Script",
      },
      {
        awbId: awb3.id,
        userId: dispatcherJakarta.id,
        actor: ScanActor.DISPATCHER,
        previousStatus: AwbStatus.DISPATCH_SCANNED,
        newStatus: AwbStatus.HANDED_OVER,
        notes: "AWB handed over to courier",
        ipAddress: "127.0.0.1",
        userAgent: "Seeder Script",
      },
    ],
  });

  console.log("✅ Seeding completed");
}

main()
  .catch((error) => {
    console.error("❌ Seeder error");
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
