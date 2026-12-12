import crypto from "crypto";
import bcrypt from "bcryptjs";
import { PrismaClient, ProductCategory, RepairStatus, UserRole } from "@prisma/client";

const prisma = new PrismaClient();

function makeToken() {
  return crypto.randomBytes(24).toString("base64url");
}

async function main() {
  console.log("Seeding Repair Passport demo data...");

  const demoEmail = "demo@repairpassport.app";
  const existing = await prisma.user.findUnique({ where: { email: demoEmail } });
  if (existing) {
    console.log("Demo user already exists — skipping seed.");
    return;
  }

  const passwordHash = await bcrypt.hash("DemoPass123!", 12);

  const owner = await prisma.user.create({
    data: {
      email: demoEmail,
      name: "Alex Rivera",
      passwordHash,
      role: UserRole.OWNER,
    },
  });

  const repairerHash = await bcrypt.hash("RepairPass123!", 12);
  const repairer = await prisma.user.create({
    data: {
      email: "service@cityfixlab.example",
      name: "CityFix Service Lab",
      businessName: "CityFix Electronics Repair",
      passwordHash: repairerHash,
      role: UserRole.REPAIRER,
    },
  });

  const laptop = await prisma.product.create({
    data: {
      ownerId: owner.id,
      category: ProductCategory.LAPTOP,
      brand: "Apple",
      model: "MacBook Pro 14\" (M2)",
      nickname: "Work Laptop",
      serialNumber: "C02DEMO12345",
      purchaseDate: new Date("2023-06-15"),
      notes: "Primary development laptop with AppleCare expired in June 2024.",
      shareLinks: {
        create: {
          token: makeToken(),
          isActive: true,
          showCost: false,
          showShopName: true,
          showDocuments: true,
          showSerialNumber: false,
          showNotes: false,
        },
      },
      repairs: {
        create: [
          {
            repairDate: new Date("2024-02-10"),
            problem: "Sticky spacebar and unresponsive return key",
            workPerformed: "Cleaned internal debris and replaced top-case keyboard assembly.",
            partsReplaced: "OEM Keyboard Assembly (US ANSI)",
            technicianOrShop: "CityFix Electronics Repair",
            cost: 185.0,
            currency: "USD",
            status: RepairStatus.REPAIRER_CONFIRMED,
            confirmedById: repairer.id,
          },
          {
            repairDate: new Date("2025-01-22"),
            problem: "Battery draining rapidly under normal load (76% health)",
            workPerformed: "Replaced lithium-ion battery pack and recalibrated SMC power controller.",
            partsReplaced: "Replacement Battery Pack A2527",
            technicianOrShop: "LaptopCare Studio",
            cost: 149.5,
            currency: "USD",
            status: RepairStatus.OWNER_REPORTED,
          },
        ],
      },
    },
    include: { shareLinks: true },
  });

  await prisma.product.create({
    data: {
      ownerId: owner.id,
      category: ProductCategory.WASHING_MACHINE,
      brand: "LG",
      model: "WM3400CW Front Load",
      nickname: "Laundry Washer",
      purchaseDate: new Date("2022-03-04"),
      shareLinks: {
        create: {
          token: makeToken(),
          isActive: true,
          showCost: true,
          showShopName: true,
          showDocuments: true,
          showSerialNumber: false,
          showNotes: false,
        },
      },
      repairs: {
        create: [
          {
            repairDate: new Date("2024-08-14"),
            problem: "OE drain error code during spin cycle",
            workPerformed: "Cleared lint blockage and replaced failing drain pump motor.",
            partsReplaced: "Drain Pump Motor Assembly",
            technicianOrShop: "HomePro Appliance Service",
            cost: 120.0,
            currency: "USD",
            status: RepairStatus.OWNER_REPORTED,
          },
        ],
      },
    },
  });

  console.log("Seed complete!");
  console.log(`Demo owner login: ${demoEmail} / DemoPass123!`);
  console.log(`Laptop share token: ${laptop.shareLinks[0]?.token}`);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
