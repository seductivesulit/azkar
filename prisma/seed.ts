import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/auth/password";

const prisma = new PrismaClient();

const DEMO_PASSWORD = "Demo!2026";

async function applyReconstructionSchema() {
  const sql = readFileSync(join(process.cwd(), "prisma", "reconstruction-auth.sql"), "utf8");
  const statements = sql
    .split("\n")
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n")
    .split(";")
    .map((statement) => statement.trim())
    .filter((statement) => statement.length > 0);

  for (const statement of statements) {
    await prisma.$executeRawUnsafe(statement);
  }
}

async function reset() {
  const ordered = [
    prisma.checklist_items.deleteMany,
    prisma.checklist_stats.deleteMany,
    prisma.audit_checklists.deleteMany,
    prisma.supplierSubmission.deleteMany,
    prisma.supplierPortalToken.deleteMany,
    prisma.supplierDocumentRequest.deleteMany,
    prisma.importBatch.deleteMany,
    prisma.auditReadinessReport.deleteMany,
    prisma.recallSimulation.deleteMany,
    prisma.receiptInspection.deleteMany,
    prisma.stockMovement.deleteMany,
    prisma.trainingPlanItem.deleteMany,
    prisma.trainingPlan.deleteMany,
    prisma.trainingRecord.deleteMany,
    prisma.personnel.deleteMany,
    prisma.halalTraining.deleteMany,
    prisma.committeeMeeting.deleteMany,
    prisma.halalCommitteeMember.deleteMany,
    prisma.hasReview.deleteMany,
    prisma.sertuRecord.deleteMany,
    prisma.hcpMonitoringLog.deleteMany,
    prisma.halalControlPoint.deleteMany,
    prisma.hasManual.deleteMany,
    prisma.ihcsManual.deleteMany,
    prisma.ihcsProcedure.deleteMany,
    prisma.halalPolicy.deleteMany,
    prisma.productionBatch.deleteMany,
    prisma.rawMaterial.deleteMany,
    prisma.suppliers.deleteMany,
    prisma.ncrs.deleteMany,
    prisma.audits.deleteMany,
    prisma.documents.deleteMany,
    prisma.certificates.deleteMany,
    prisma.product.deleteMany,
    prisma.complianceScoreSnapshot.deleteMany,
    prisma.user_onboardings.deleteMany,
    prisma.audit_logs.deleteMany,
    prisma.subscription.deleteMany,
    prisma.invitation.deleteMany,
    prisma.organizationInvitation.deleteMany,
    prisma.feedbacks.deleteMany,
    prisma.users.deleteMany,
    prisma.organizations.deleteMany,
    prisma.help_articles.deleteMany,
  ];

  for (const operation of ordered) {
    await (operation as () => Promise<unknown>)();
  }

  await prisma.$executeRawUnsafe(`DELETE FROM "TqyidCredential"`);
  await prisma.$executeRawUnsafe(`DELETE FROM "TqyidRefreshSession"`);
}

async function setCredential(userId: string, password: string) {
  const passwordHash = await hashPassword(password);
  await prisma.$executeRawUnsafe(
    `INSERT INTO "TqyidCredential" ("userId", "passwordHash", "updatedAt")
     VALUES (?, ?, ?)
     ON CONFLICT("userId") DO UPDATE SET "passwordHash" = excluded."passwordHash", "updatedAt" = excluded."updatedAt"`,
    userId,
    passwordHash,
    new Date().toISOString()
  );
}

const day = 24 * 60 * 60 * 1000;

async function seedDemoOrganisation() {
  const organization = await prisma.organizations.create({
    data: {
      name: "Demo Halal Foods Sdn Bhd",
      slug: "demo-halal-foods",
      country: "MY",
      industry: "Food manufacturing",
      industry_size: "SMALL_INDUSTRY_IHCS",
      industryCategory: "SEDERHANA",
      compliance_mode: "STANDARD",
      mhmsMode: "STANDARD",
      custom_permissions: "{}",
      ihcMeetingFrequency: 2,
      isHeadquarters: false,
      jakimScheme: null,
      brandEstablishmentCount: 3,
      siteCount: 2,
      kitchenCount: 1,
      hasRating: "C",
      pricingPlan: "PROFESSIONAL",
      maxUsers: 25,
      maxSites: 5,
      supplierPortalEnabled: true,
      isDemo: true,
      isEarlyAccess: false,
      registrationNumber: "DEMO-2026-0001",
    },
  });

  const halalExecutive = await prisma.users.create({
    data: {
      email: "demo-he@demo.taqyid.local",
      name: "Demo Halal Executive",
      firstName: "Halal",
      department: "Quality",
      organizationId: organization.id,
      role: "COMPANY_USER",
      isActive: true,
      isHalalExecutive: true,
      preferences: JSON.stringify({
        language: "en",
        timezone: "Asia/Kuala_Lumpur",
        dateFormat: "DD/MM/YYYY",
        theme: "light",
        disabledAlerts: [],
        jakimStrictMode: true,
        organizationSize: "SMALL_INDUSTRY_IHCS",
      }),
    },
  });

  await prisma.organizations.update({
    where: { id: organization.id },
    data: { halalExecutiveId: halalExecutive.id },
  });

  const admin = await prisma.users.create({
    data: {
      email: "demo-admin@demo.taqyid.local",
      name: "Demo Administrator",
      firstName: "Demo",
      department: "Compliance",
      organizationId: organization.id,
      role: "ADMIN",
      isActive: true,
      preferences: JSON.stringify({
        language: "en",
        timezone: "Asia/Kuala_Lumpur",
        dateFormat: "DD/MM/YYYY",
        theme: "light",
        disabledAlerts: [],
        jakimStrictMode: true,
        organizationSize: "SMALL_INDUSTRY_IHCS",
      }),
    },
  });

  const auditor = await prisma.users.create({
    data: {
      email: "demo-auditor@demo.taqyid.local",
      name: "Demo Internal Auditor",
      firstName: "Demo",
      department: "Quality",
      organizationId: organization.id,
      role: "AUDITOR",
      isActive: true,
    },
  });

  const certifier = await prisma.users.create({
    data: {
      email: "demo-certifier@demo.taqyid.local",
      name: "Demo Certifier",
      firstName: "Demo",
      organizationId: organization.id,
      role: "CERTIFIER",
      isActive: true,
    },
  });

  const companyUser = await prisma.users.create({
    data: {
      email: "demo-user@demo.taqyid.local",
      name: "Demo Operator",
      firstName: "Demo",
      department: "Operations",
      organizationId: organization.id,
      role: "COMPANY_USER",
      isActive: true,
    },
  });

  const superAdmin = await prisma.users.create({
    data: {
      email: "demo-superadmin@demo.taqyid.local",
      name: "Demo Platform Super Administrator",
      firstName: "Demo",
      department: "Platform",
      organizationId: organization.id,
      role: "SUPER_ADMIN",
      isActive: true,
    },
  });

  for (const user of [admin, auditor, certifier, companyUser, halalExecutive, superAdmin]) {
    await setCredential(user.id, DEMO_PASSWORD);
  }

  await prisma.subscription.create({
    data: {
      organizationId: organization.id,
      plan: "PROFESSIONAL",
      status: "TRIALING",
      billingMethod: "CARD",
      billingInterval: "MONTHLY",
      trialEndsAt: new Date(Date.now() + 14 * day),
      currentPeriodEnd: new Date(Date.now() + 14 * day).toISOString(),
    },
  });

  for (const user of [admin, auditor, certifier, companyUser, halalExecutive]) {
    await prisma.user_onboardings.create({
      data: { userId: user.id, organizationId: organization.id },
    });
  }

  await prisma.audit_logs.create({
    data: {
      action: "HE_DESIGNATED",
      severity: "INFO",
      entityType: "Users",
      entityId: halalExecutive.id,
      userId: admin.id,
      organizationId: organization.id,
      createdAt: new Date(Date.now() - 30 * day),
    },
  });

  await seedOrganisationRecords(organization.id, admin.id, halalExecutive.id);
  return { organization, admin };
}

async function seedOrganisationRecords(
  organizationId: string,
  adminId: string,
  halalExecutiveId: string
) {
  const certificate = await prisma.certificates.create({
    data: {
      number: "DEMO-HAL-2026-0001",
      type: "HALAL_PRODUCTION",
      status: "ACTIVE",
      issuedAt: new Date(Date.now() - 300 * day),
      expiresAt: new Date(Date.now() + 65 * day),
      siteName: "Demo Plant 1",
      siteAddress: "Synthetic address, Shah Alam",
      issuingBody: "JAKIM (synthetic sample)",
      scope: "Chilled ready meals",
      organizationId,
      userId: adminId,
    },
  });

  await prisma.documents.createMany({
    data: [
      {
        name: "Demo HAS Manual v1.0",
        type: "HAS_MANUAL",
        category: "QUALITY_MANAGEMENT",
        approvalStatus: "APPROVED",
        status: "ACTIVE",
        organizationId,
        uploadedById: adminId,
        createdAt: new Date(Date.now() - 120 * day),
      },
      {
        name: "Demo Internal Audit Report",
        type: "AUDIT_REPORT",
        category: "AUDIT",
        approvalStatus: "APPROVED",
        status: "ACTIVE",
        organizationId,
        uploadedById: adminId,
        createdAt: new Date(Date.now() - 40 * day),
      },
      {
        name: "Demo Laboratory Analysis",
        type: "LABORATORY_ANALYSIS",
        category: "LABORATORY",
        approvalStatus: "PENDING_REVIEW",
        status: "ACTIVE",
        organizationId,
        uploadedById: adminId,
        createdAt: new Date(Date.now() - 12 * day),
      },
    ],
  });

  const audit = await prisma.audits.create({
    data: {
      auditNumber: "DEMO-AUD-2026-01",
      title: "Demo internal halal audit",
      type: "INTERNAL",
      status: "COMPLETED",
      scheduledDate: new Date(Date.now() - 45 * day),
      completedAt: new Date(Date.now() - 44 * day),
      actualStartDate: new Date(Date.now() - 45 * day),
      actualEndDate: new Date(Date.now() - 44 * day),
      location: "Demo Plant 1",
      scope: "Chilled ready meals line",
      auditorId: adminId,
      organizationId,
      auditCycleNumber: 1,
      auditYear: new Date().getFullYear(),
      userId: adminId,
    },
  });

  await prisma.ncrs.create({
    data: {
      ncrNumber: "DEMO-NCR-2026-01",
      auditId: audit.id,
      title: "Demo missing label verification",
      description: "Allergen label check missing on one batch during the demo audit.",
      severity: "MINOR",
      status: "OPEN",
      identifiedBy: adminId,
      identifiedAt: new Date(Date.now() - 44 * day),
      dueDate: new Date(Date.now() - 14 * day),
      assignedTo: adminId,
      organizationId,
      daysOverdue: 14,
    },
  });

  const supplier = await prisma.suppliers.create({
    data: {
      name: "Demo Ingredients Sdn Bhd",
      code: "SUP-DEMO-01",
      type: "INGREDIENT",
      approvalStatus: "APPROVED",
      country: "Malaysia",
      halalCertified: true,
      organizationId,
      risk_score: 12,
    },
  });

  await prisma.rawMaterial.create({
    data: {
      name: "Demo chicken ingredient",
      sku: "RM-DEMO-001",
      category: "INGREDIENT",
      unit: "KG",
      currentStock: 420,
      minStockThreshold: 100,
      halalStatus: "APPROVED",
      isHalalCompliant: true,
      source: "ANIMAL_DERIVED",
      supplierId: supplier.id,
      organizationId,
      createdById: adminId,
    },
  });

  await prisma.personnel.create({
    data: {
      employeeId: "DEMO-EMP-001",
      fullName: "Demo Worker One",
      department: "Production",
      position: "Line Operator",
      employmentType: "FULL_TIME",
      isMuslim: true,
      halalRole: "NONE",
      status: "ACTIVE",
      organizationId,
      createdById: adminId,
    },
  });

  await prisma.halalTraining.create({
    data: {
      title: "Demo halal awareness training",
      type: "AWARENESS",
      category: "INTERNAL",
      trainer: "Demo Internal Auditor",
      date: new Date(Date.now() - 60 * day).toISOString(),
      duration: 3,
      validityYears: 1,
      expiresAt: new Date(Date.now() + 305 * day),
      status: "COMPLETED",
      organizationId,
      createdById: adminId,
    },
  });

  await prisma.halalPolicy.create({
    data: {
      version: "1.0",
      title: "Demo Halal Policy",
      status: "PUBLISHED",
      content: "Synthetic demonstration policy text for the reconstruction seed.",
      effectiveDate: new Date(Date.now() - 100 * day),
      signedById: halalExecutiveId,
      signedAt: new Date(Date.now() - 100 * day),
      organizationId,
    },
  });

  await prisma.hasManual.create({
    data: {
      version: "1.0",
      title: "Demo HAS Manual",
      status: "APPROVED",
      companyProfile: "Synthetic demonstration profile.",
      objectiveAndScope: "Synthetic demonstration scope.",
      effectiveDate: new Date(Date.now() - 120 * day),
      reviewDate: new Date(Date.now() + 245 * day),
      approvedById: halalExecutiveId,
      approvedAt: new Date(Date.now() - 119 * day),
      organizationId,
    },
  });

  await prisma.committeeMeeting.create({
    data: {
      meetingNumber: "DEMO-JKHD-01",
      date: new Date(Date.now() - 20 * day).toISOString(),
      location: "Demo Plant 1 meeting room",
      agenda: "Synthetic demonstration agenda.",
      status: "COMPLETED",
      quorumMet: true,
      chairmanId: halalExecutiveId,
      organizationId,
    },
  });

  await prisma.halalControlPoint.create({
    data: {
      name: "Demo raw material segregation",
      code: "HCP-01",
      processStage: "RECEIVING",
      halalRisk: "Cross contamination",
      controlMechanism: "Physical segregation and signage",
      controlFrequency: "Daily",
      responsibleRole: "Warehouse Supervisor",
      monitoringStatus: "MONITORED",
      nextCheckDue: new Date(Date.now() + 7 * day).toISOString(),
      organizationId,
    },
  });

  await prisma.productionBatch.create({
    data: {
      batchNumber: "DEMO-BATCH-0001",
      productName: "Demo chilled ready meal",
      productSku: "SKU-DEMO-01",
      productionDate: new Date(Date.now() - 5 * day),
      expiryDate: new Date(Date.now() + 25 * day),
      quantity: 850,
      unit: "PACK",
      status: "RELEASED",
      organizationId,
      createdById: adminId,
    },
  });

  await prisma.product.create({
    data: {
      name: "Demo chilled ready meal",
      code: "SKU-DEMO-01",
      description: "Synthetic demonstration product.",
      halalRollup: "HALAL",
      organizationId,
      createdById: adminId,
    },
  });

  await prisma.complianceScoreSnapshot.create({
    data: {
      organizationId,
      capturedFor: "HAS",
      score: 29,
      rawScore: "29",
      grade: "D",
      pillars: JSON.stringify({
        certificates: 0,
        documents: 50,
        audits: 0,
        suppliers: 80,
        rawMaterials: 40,
        traceability: 0,
        has: 20,
        personnel: 80,
      }),
      snapshotSource: "SEED",
      createdAt: new Date(),
    },
  });

  return certificate;
}

async function seedHelpArticles() {
  const articles = [
    {
      slug: "designate-your-halal-executive",
      title: "Désignez votre executive halal",
      titleEn: "Designate your Halal Executive",
      summary: "Le rôle de l'executive halal doit être pourvu par un musulman employé en permanence.",
      summaryEn: "The Halal Executive must be a permanently employed Muslim appointed by the company.",
      content:
        "MHMS 2020 §5(3). Une fois désigné, l'executive halal signe la politique halal et approuve l'audit halal interne. Le rôle lui est réservé.",
      contentEn:
        "MHMS 2020 §5(3). Once designated, the Halal Executive signs the Halal Policy and approves the internal halal audit, and the role is reserved to that person.",
      category: "COMPLIANCE",
      module: "HAS",
      mhmsReference: "MHMS 2020 §5(3)",
      sortOrder: 1,
      isPublished: true,
    },
    {
      slug: "internal-halal-audit-frequency",
      title: "Fréquence de l'audit halal interne",
      titleEn: "Internal halal audit frequency",
      summary: "L'audit halal interne doit être effectué au moins une fois par an et par local.",
      summaryEn: "The internal halal audit must be carried out at least once a year per premises.",
      content: "MHMS 2020 §5(5)(b). Pour les industries de grande taille (HAS), deux audits par an sont requis.",
      contentEn:
        "MHMS 2020 §5(5)(b). Large industry (HAS) operations require two internal audits per year.",
      category: "AUDIT",
      module: "Audits",
      mhmsReference: "MHMS 2020 §5(5)(b)",
      sortOrder: 2,
      isPublished: true,
    },
    {
      slug: "record-a-halal-certificate",
      title: "Enregistrer un certificat halal",
      titleEn: "Record a Halal certificate",
      summary: "Saisissez le numéro de certificat, la date d'émission et la date d'expiration.",
      summaryEn: "Enter the certificate number, the issue date and the expiry date.",
      content:
        "Le certificat halal conditionne le déblocage du score de conformité officiel. Vérifiez la certification JAKIM sur le portail officiel.",
      contentEn:
        "The Halal certificate gates the official compliance score. Verify JAKIM certification on the official portal.",
      category: "CERTIFICATION",
      module: "Certificates",
      mhmsReference: "MHMS 2020 §5(1)",
      sortOrder: 3,
      isPublished: true,
    },
  ];

  for (const article of articles) {
    await prisma.help_articles.create({ data: article });
  }
}

/**
 * Records backing the dynamic routes recovered from the deployed route
 * manifest: audit checklists, HAS registers, IHCS documents, traceability
 * artefacts and the public token links. Every value is synthetic.
 */
async function seedExtendedRecords(organizationId: string, adminId: string) {
  const audit = await prisma.audits.findFirst({ where: { organizationId } });
  const supplier = await prisma.suppliers.findFirst({ where: { organizationId } });
  const rawMaterial = await prisma.rawMaterial.findFirst({ where: { organizationId } });
  const certificate = await prisma.certificates.findFirst({ where: { organizationId } });

  if (audit) {
    const checklist = await prisma.audit_checklists.create({
      data: {
        auditId: audit.id,
        categoryName: "Raw material control",
        mhmsClause: "MHMS 2020 §7(2)(a)",
        mhmsRequirement:
          "Raw materials are accepted only when covered by a valid halal certificate issued by a body recognised by JAKIM.",
        checkCategory: "SUPPLY_CHAIN",
        severity: "CRITICAL",
        evidenceRequired: "Halal certificate copy",
        evidenceDescription: "Copy of the supplier halal certificate with its validity dates.",
        autoGenerateNcr: true,
        checkOrder: 1,
        organizationId,
      },
    });

    await prisma.checklist_items.createMany({
      data: [
        {
          checklistId: checklist.id,
          question: "Does every raw material have a valid halal certificate?",
          requirement: "MHMS 2020 §7(2)(a)",
          category: "SUPPLY_CHAIN",
          status: "COMPLIANT",
          severity: "CRITICAL",
          isCritical: true,
          isCompliant: true,
          evidence: "Certificate copies stored with the supplier records.",
        },
        {
          checklistId: checklist.id,
          question: "Are incoming batches inspected against the certificate scope?",
          requirement: "MHMS 2020 §7(3)",
          category: "SUPPLY_CHAIN",
          status: "NON_COMPLIANT",
          severity: "WARNING",
          isCritical: false,
          isCompliant: false,
          comment: "One delivery note was missing during the demo inspection.",
        },
      ],
    });

    await prisma.checklist_stats.create({
      data: {
        checklistId: checklist.id,
        totalItems: 2,
        compliantItems: 1,
        nonCompliantItems: 1,
        observationItems: 0,
        notApplicableItems: 0,
        criticalNc: 0,
        majorNc: 1,
        minorNc: 0,
        score: 50,
      },
    });
  }

  await prisma.halalCommitteeMember.create({
    data: {
      userId: adminId,
      role: "CHAIRPERSON",
      designation: "Halal Committee Chair",
      department: "Quality Assurance",
      appointmentDate: new Date(Date.now() - 200 * day),
      isMuslim: true,
      isPermanentEmployee: true,
      competencyLevel: "ADVANCED",
      status: "ACTIVE",
      organizationId,
    },
  });

  await prisma.hasReview.create({
    data: {
      reviewNumber: "DEMO-HAS-REV-2026-01",
      reviewDate: new Date(Date.now() - 90 * day),
      conductedById: adminId,
      hasEffectiveness: true,
      ihcEffectiveness: "PARTIAL",
      findings: "The internal audit programme is in place; improvement tracking is manual.",
      recommendations: "Digitise the improvement log and review it at every committee meeting.",
      status: "APPROVED",
      organizationId,
    },
  });

  await prisma.sertuRecord.create({
    data: {
      incidentDate: new Date(Date.now() - 70 * day),
      contaminationType: "DISSIMILAR_MATERIAL",
      affectedArea: "Demo Plant 1 — slaughter line",
      sertuDate: new Date(Date.now() - 69 * day),
      washCount: "1",
      soilUsedOnWash: "Food-grade soil",
      performedById: adminId,
      witnessedById: adminId,
      verifiedById: adminId,
      verifiedAt: new Date(Date.now() - 69 * day),
      status: "VERIFIED",
      notes: "Synthetic demonstration record.",
      organizationId,
    },
  });

  await prisma.hcpMonitoringLog.create({
    data: {
      checkedAt: new Date(Date.now() - 30 * day),
      checkedById: adminId,
      result: "COMPLIANT",
      findings: "HCP control chart complete for the period.",
      organizationId,
    },
  });

  await prisma.ihcsManual.create({
    data: {
      version: "1.0",
      status: "APPROVED",
      title: "Demo internal Halal control system manual",
      companyProfile: "Synthetic demonstration profile for a small industry operation.",
      objectiveAndScope: "Covers the receipt, storage, processing and dispatch of raw materials.",
      effectiveDate: new Date(Date.now() - 180 * day),
      reviewDate: new Date(Date.now() + 185 * day),
      preparedById: adminId,
      approvedById: adminId,
      approvedAt: new Date(Date.now() - 178 * day),
      organizationId,
    },
  });

  await prisma.ihcsProcedure.create({
    data: {
      kind: "RECEIPT_INSPECTION",
      version: "1.0",
      status: "APPROVED",
      title: "Demo incoming material inspection procedure",
      content:
        "Every incoming batch is checked against the supplier halal certificate before release to production.",
      effectiveDate: new Date(Date.now() - 170 * day),
      preparedById: adminId,
      approvedById: adminId,
      organizationId,
    },
  });

  const trainingPlan = await prisma.trainingPlan.create({
    data: {
      year: new Date().getFullYear(),
      title: "Demo annual halal training plan",
      status: "APPROVED",
      approvedBy: adminId,
      approvedAt: new Date(Date.now() - 60 * day),
      version: "1.0",
      organizationId,
      createdById: adminId,
    },
  });

  await prisma.trainingPlanItem.create({
    data: {
      trainingPlanId: trainingPlan.id,
      targetRole: "PRODUCTION_STAFF",
      targetDepartment: "Production",
      scheduledMonth: "03",
      frequency: "ANNUAL",
      targetParticipantCount: 25,
      completedCount: 18,
      isCompleted: false,
      notes: "Synthetic demonstration plan item.",
      organizationId,
    },
  });

  if (rawMaterial) {
    await prisma.stockMovement.create({
      data: {
        type: "IN",
        quantity: 250,
        unitPrice: 4.5,
        totalValue: 1125,
        batchNumber: "RM-DEMO-RECEIPT-01",
        reason: "Goods receipt",
        reference: "PO-DEMO-001",
        rawMaterialId: rawMaterial.id,
        supplierId: supplier?.id ?? null,
        organizationId,
        performedById: adminId,
        currency: "MYR",
      },
    });
  }

  if (supplier && rawMaterial) {
    await prisma.receiptInspection.create({
      data: {
        supplierId: supplier.id,
        organizationId,
        inspectionDate: new Date(Date.now() - 20 * day),
        inspectedById: adminId,
        batchReference: "RM-DEMO-RECEIPT-01",
        deliveryNoteRef: "DN-DEMO-001",
        productName: "Demo chicken ingredient",
        quantityReceived: 250,
        unit: "KG",
        result: "ACCEPTED",
        halalCertValid: "true",
        documentationOk: "true",
        physicalConditionOk: "true",
        labelingOk: "true",
        sealIntact: "true",
        notes: "Synthetic demonstration inspection.",
        rawMaterialId: rawMaterial.id,
      },
    });
  }

  await prisma.recallSimulation.create({
    data: {
      simulationNumber: "DEMO-RECALL-2026-01",
      triggerType: "QUALITY_DEFECT",
      triggerEntityType: "BATCH",
      reason: "Synthetic recall simulation used to rehearse the traceability procedure.",
      simulatedAt: new Date(Date.now() - 55 * day),
      simulatedById: adminId,
      executionTimeMs: 4200,
      affectedBatchesCount: "1",
      affectedClientsCount: "2",
      totalQuantityAffected: "250",
      results: "One production batch and two customers identified within the target window.",
      organizationId,
    },
  });

  await prisma.importBatch.create({
    data: {
      organizationId,
      source: "OTHER",
      status: "COMPLETED",
      createdById: adminId,
      label: "Demo supplier certificate import",
      completedAt: new Date(Date.now() - 15 * day),
    },
  });

  const readinessReport = await prisma.auditReadinessReport.create({
    data: {
      organizationId,
      generatedBy: adminId,
      auditType: "INTERNAL",
      language: "en",
      companyScheme: "IHCS",
      companySize: "SMALL_INDUSTRY_IHCS",
      overallScore: 62,
      scopeScores: JSON.stringify({
        certificates: 80,
        documents: 70,
        audits: 60,
        suppliers: 50,
        rawMaterials: 40,
        traceability: 55,
        has: 65,
        personnel: 60,
      }),
      criticalGaps: JSON.stringify(["Supplier certificates missing for two raw materials"]),
      openNcrCount: "1",
      actionItems: JSON.stringify([
        "Collect the missing supplier certificates",
        "Close the open NCR from the internal audit",
      ]),
      reportContent:
        "Synthetic readiness report generated for the reconstruction demonstration.",
      reportUrl: "/readiness/r/demo-readiness-token",
      validationScore: 61,
      metadata: JSON.stringify({ source: "SEED", synthetic: true }),
    },
  });

  await prisma.feedbacks.create({
    data: {
      userId: adminId,
      type: "OTHER",
      module: "DASHBOARD",
      mood: "POSITIVE",
      message: "Synthetic feedback entry used to exercise the feedback module.",
      rating: "4",
      pageUrl: "/dashboard",
      status: "NEW",
    },
  });

  const invitation = await prisma.invitation.create({
    data: {
      email: "demo-member@demo.taqyid.local",
      role: "COMPANY_USER",
      status: "PENDING",
      token: "demo-invitation-token",
      expiresAt: new Date(Date.now() + 14 * day),
      invitedById: adminId,
      organizationId,
    },
  });

  await prisma.organizationInvitation.create({
    data: {
      email: "demo-new-org@demo.taqyid.local",
      organizationName: "Demo New Organisation",
      plan: "PROFESSIONAL",
      token: "demo-org-invitation-token",
      status: "PENDING",
      expiresAt: new Date(Date.now() + 14 * day),
      createdByEmail: "demo-admin@demo.taqyid.local",
    },
  });

  const supplierRequest = await prisma.supplierDocumentRequest.create({
    data: {
      organizationId,
      supplierId: supplier?.id ?? null,
      requestedById: adminId,
      type: "HALAL_CERTIFICATE",
      status: "SENT",
      recipientEmail: "demo-supplier@demo.taqyid.local",
      recipientName: "Demo Ingredients Sdn Bhd",
      message: "Please provide your renewed halal certificate.",
      dueDate: new Date(Date.now() + 10 * day),
      expiresAt: new Date(Date.now() + 30 * day),
      sentAt: new Date(Date.now() - 5 * day),
    },
  });

  await prisma.supplierPortalToken.create({
    data: {
      requestId: supplierRequest.id,
      tokenHash: "demo-supplier-portal-token",
      expiresAt: new Date(Date.now() + 30 * day),
      createdAt: new Date(Date.now() - 5 * day),
    },
  });

  await prisma.supplierSubmission.create({
    data: {
      organizationId,
      requestId: supplierRequest.id,
      kind: "HALAL_CERTIFICATE",
      status: "PENDING",
      certificateNumber: certificate?.number ?? null,
      issuedAt: certificate?.issuedAt ?? null,
      expiresAt: certificate?.expiresAt ?? null,
      submitterName: "Demo Supplier",
      submitterEmail: "demo-supplier@demo.taqyid.local",
      declarationAcceptedAt: new Date(Date.now() - 2 * day),
    },
  });

  return { invitation, readinessReport };
}

async function main() {
  if (process.env.AZKAR_ALLOW_DEMO_RESET !== "1") throw new Error("Demo seed is destructive. Set AZKAR_ALLOW_DEMO_RESET=1 only for a disposable database.");
  await applyReconstructionSchema();
  await reset();
  await seedHelpArticles();
  const { organization, admin } = await seedDemoOrganisation();
  await seedExtendedRecords(organization.id, admin.id);

  console.log("Seed complete.");
  console.log(`Organisation: ${organization.name} (${organization.id})`);
  console.log(`Admin: ${admin.email}`);
  console.log(`Password for every seeded account: ${DEMO_PASSWORD}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
