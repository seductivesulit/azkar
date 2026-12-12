import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const organization = await prisma.organizations.findFirst({ where: { isDemo: true } });
const certificate = await prisma.certificates.findFirst({
  where: { organizationId: organization.id },
});
const audit = await prisma.audits.findFirst({ where: { organizationId: organization.id } });
const checklist = await prisma.audit_checklists.findFirst({
  where: { organizationId: organization.id },
});

console.log(
  JSON.stringify({
    certificate: certificate.id,
    certificateNumber: certificate.number,
    audit: audit.id,
    checklist: checklist.id,
  }),
);

await prisma.$disconnect();
