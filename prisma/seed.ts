import { PrismaClient, ProjectType } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Create or get a seed tenant
  const tenant = await prisma.tenant.upsert({
    where: { slug: "escritorio-modelo" },
    update: {},
    create: {
      name: "Escritório Modelo",
      slug: "escritorio-modelo",
    },
  });

  // Create a seed internal user
  const user = await prisma.user.upsert({
    where: { email: "admin@escritorio.com" },
    update: {},
    create: {
      name: "Admin Modelo",
      email: "admin@escritorio.com",
      emailVerified: true,
    },
  });

  // Ensure membership exists
  await prisma.membership.upsert({
    where: { userId_tenantId: { userId: user.id, tenantId: tenant.id } },
    update: {},
    create: {
      userId: user.id,
      tenantId: tenant.id,
      role: "ADMIN",
    },
  });

  // Create a seed address
  const address = await prisma.address.create({
    data: {
      street: "Rua Augusta",
      number: "1500",
      complement: "Sala 42",
      neighborhood: "Consolação",
      city: "São Paulo",
      state: "SP",
      country: "BR",
      postalCode: "01304-001",
      formattedAddress: "Rua Augusta, 1500 — Consolação, São Paulo/SP",
      latitude: -23.561,
      longitude: -46.656,
      tenantId: tenant.id,
    },
  });

  // Create a seed project with enriched fields
  await prisma.project.create({
    data: {
      name: "Edifício Comercial Augusta",
      description: "Projeto de retrofit de edifício comercial na Rua Augusta.",
      status: "IN_PROGRESS",
      code: "PROJ-2026-001",
      projectType: ProjectType.COMMERCIAL,
      estimatedBudget: 1500000.0,
      actualCost: null,
      currency: "BRL",
      areaM2: 2500.0,
      latitude: -23.561,
      longitude: -46.656,
      startDate: new Date("2026-01-15"),
      expectedEndDate: new Date("2026-12-20"),
      actualEndDate: null,
      tenantId: tenant.id,
      createdBy: user.id,
      addressId: address.id,
    },
  });

  // Create a simpler seed project without address
  await prisma.project.create({
    data: {
      name: "Residência Particular Jardins",
      description: "Projeto residencial de alto padrão.",
      status: "IN_PROGRESS",
      code: "PROJ-2026-002",
      projectType: ProjectType.RESIDENTIAL,
      estimatedBudget: 850000.0,
      currency: "BRL",
      areaM2: 450.0,
      startDate: new Date("2026-03-01"),
      expectedEndDate: new Date("2027-06-30"),
      tenantId: tenant.id,
      createdBy: user.id,
    },
  });

  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
