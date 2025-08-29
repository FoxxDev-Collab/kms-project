/* eslint-disable no-console */
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new PrismaClient();

async function main() {
  // Roles
  const roles = [
    "ADMIN",
    "ISSM",
    "ISSO",
    "ISSE",
    "SYSADMIN",
    "READER",
  ];
  for (const name of roles) {
    await prisma.role.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  // Admin user (password: from env SEED_ADMIN_PASSWORD or default "admin123")
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "admin123";
  const passwordHash = bcrypt.hashSync(adminPassword, 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: { hash: passwordHash, name: "Administrator" },
    create: {
      email: "admin@example.com",
      name: "Administrator",
      hash: passwordHash,
    },
  });

  // Link ADMIN role
  const adminRole = await prisma.role.findUnique({ where: { name: "ADMIN" } });
  if (adminRole) {
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: admin.id, roleId: adminRole.id } },
      update: {},
      create: { userId: admin.id, roleId: adminRole.id },
    });
  }

  // Spaces
  const sop = await prisma.space.upsert({
    where: { key: "SOP" },
    update: {},
    create: { key: "SOP", name: "SOPs", description: "Standard Operating Procedures" },
  });
  const inc = await prisma.space.upsert({
    where: { key: "INC" },
    update: {},
    create: { key: "INC", name: "Incidents", description: "Incident handling and IR notes" },
  });

  // Example pages
  await prisma.page.upsert({
    where: { spaceId_slug: { spaceId: sop.id, slug: "getting-started" } },
    update: {},
    create: {
      spaceId: sop.id,
      title: "Getting Started",
      slug: "getting-started",
      content: "# SOP Space\n\nThis space stores Standard Operating Procedures.",
      authorId: admin.id,
    },
  });

  await prisma.page.upsert({
    where: { spaceId_slug: { spaceId: inc.id, slug: "incident-template" } },
    update: {},
    create: {
      spaceId: inc.id,
      title: "Incident Report Template",
      slug: "incident-template",
      content: "# Incident Report\n\nUse this template to capture incident details.",
      authorId: admin.id,
    },
  });

  console.log("Seeded roles, admin user, spaces, and sample pages.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
