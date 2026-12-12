-- CreateTable
CREATE TABLE "Invitation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT,
    "role" TEXT,
    "status" TEXT,
    "token" TEXT,
    "expiresAt" DATETIME,
    "invitedById" TEXT,
    "organizationId" TEXT,
    "acceptedAt" DATETIME,
    "acceptedById" TEXT,
    "personnelId" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "OrganizationInvitation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT,
    "organizationName" TEXT,
    "plan" TEXT,
    "token" TEXT,
    "status" TEXT,
    "expiresAt" DATETIME,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "usedAt" DATETIME,
    "createdByEmail" TEXT
);

-- CreateTable
CREATE TABLE "Audit_checklists" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "auditId" TEXT,
    "templateId" TEXT,
    "categoryName" TEXT,
    "completedAt" DATETIME,
    "organizationId" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME,
    "archivedAt" DATETIME,
    "mhmsClause" TEXT,
    "mhmsRequirement" TEXT,
    "checkCategory" TEXT,
    "severity" TEXT,
    "evidenceRequired" TEXT,
    "evidenceDescription" TEXT,
    "autoGenerateNcr" BOOLEAN,
    "checkOrder" INTEGER
);

-- CreateTable
CREATE TABLE "Checklist_items" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "checklistId" TEXT,
    "question" TEXT,
    "requirement" TEXT,
    "category" TEXT,
    "status" TEXT,
    "severity" TEXT,
    "isCritical" BOOLEAN,
    "isCompliant" BOOLEAN,
    "evidence" TEXT,
    "comment" TEXT,
    "mediaUrls" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Checklist_stats" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "checklistId" TEXT,
    "totalItems" INTEGER,
    "compliantItems" INTEGER,
    "nonCompliantItems" INTEGER,
    "observationItems" INTEGER,
    "notApplicableItems" INTEGER,
    "criticalNc" INTEGER,
    "majorNc" INTEGER,
    "minorNc" INTEGER,
    "score" REAL
);

-- CreateTable
CREATE TABLE "Audit_logs" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "action" TEXT,
    "severity" TEXT,
    "entityType" TEXT,
    "entityId" TEXT,
    "userId" TEXT,
    "organizationId" TEXT,
    "metadata" TEXT,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Audits" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "auditNumber" TEXT,
    "title" TEXT,
    "type" TEXT,
    "status" TEXT,
    "scheduledDate" DATETIME,
    "completedDate" DATETIME,
    "auditorId" TEXT,
    "location" TEXT,
    "scope" TEXT,
    "findings" TEXT,
    "recommendations" TEXT,
    "organizationId" TEXT,
    "supplierId" TEXT,
    "archivedAt" DATETIME,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME,
    "completedAt" DATETIME,
    "documentUrl" TEXT,
    "userId" TEXT,
    "audited_departments" TEXT,
    "auditSubType" TEXT,
    "mhmsClausesAudited" TEXT,
    "auditorCertNumber" TEXT,
    "auditorQualification" TEXT,
    "plannedDate" DATETIME,
    "actualStartDate" DATETIME,
    "actualEndDate" DATETIME,
    "departments" TEXT,
    "productsCovered" TEXT,
    "auditCycleNumber" INTEGER,
    "auditYear" INTEGER,
    "reportGeneratedAt" DATETIME,
    "reportUrl" TEXT,
    "reportSignedById" TEXT,
    "reportSignedAt" DATETIME,
    "followUpRequired" TEXT,
    "followUpDueDate" DATETIME,
    "followUpAuditId" TEXT,
    "parentAuditId" TEXT,
    "overallScore" REAL,
    "conformityRate" REAL,
    "objectives" TEXT,
    "auditResult" TEXT
);

-- CreateTable
CREATE TABLE "AuditReadinessReport" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "organizationId" TEXT,
    "auditId" TEXT,
    "generatedBy" TEXT,
    "auditType" TEXT,
    "language" TEXT,
    "companyScheme" TEXT,
    "companySize" TEXT,
    "overallScore" REAL,
    "scopeScores" TEXT,
    "criticalGaps" TEXT,
    "openNcrCount" TEXT,
    "actionItems" TEXT,
    "reportContent" TEXT,
    "reportUrl" TEXT,
    "validationScore" REAL,
    "metadata" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "archivedAt" DATETIME
);

-- CreateTable
CREATE TABLE "Certificates" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "number" TEXT,
    "issuedAt" DATETIME,
    "expiresAt" DATETIME,
    "organizationId" TEXT,
    "documentUrl" TEXT,
    "notes" TEXT,
    "revokedAt" DATETIME,
    "revokedReason" TEXT,
    "revoked_by" TEXT,
    "siteAddress" TEXT,
    "siteName" TEXT,
    "suspendedAt" DATETIME,
    "suspendedReason" TEXT,
    "suspendedUntil" TEXT,
    "alertSent30Days" TEXT,
    "alertSent7Days" TEXT,
    "alertSent90Days" TEXT,
    "archivedAt" DATETIME,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "qrCodeUrl" TEXT,
    "renewalOfId" TEXT,
    "scope" TEXT,
    "updatedAt" DATETIME,
    "userId" TEXT,
    "validityPeriod" INTEGER,
    "validityDays" INTEGER,
    "type" TEXT,
    "status" TEXT,
    "issuingBody" TEXT,
    "revisedAt" DATETIME,
    "revisedBy" TEXT,
    "revisionReason" TEXT,
    "reactivated_at" TEXT,
    "reactivated_by" TEXT,
    "suspended_by" TEXT,
    "suspension_reason" TEXT,
    "activated_at" TEXT,
    "activated_by_id" TEXT,
    "spmNumber" TEXT,
    "issuingBodyName" TEXT,
    "issuingBodyRef" TEXT,
    "issuingBodyId" TEXT,
    "issuingOfficerName" TEXT,
    "certifiedProducts" TEXT,
    "certifiedSites" TEXT,
    "jakimProductCategory" TEXT,
    "specialConditions" TEXT,
    "restrictions" TEXT,
    "jakimPortalVerified" BOOLEAN,
    "jakimPortalVerifiedAt" DATETIME,
    "renewalFiledAt" DATETIME,
    "renewalFilingReference" TEXT,
    "jakimRefNo" TEXT,
    "sphmSerialNumbers" TEXT,
    "manufacturerName" TEXT,
    "lastVerifiedAt" DATETIME,
    "verificationSource" TEXT
);

-- CreateTable
CREATE TABLE "Certificate_documents" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "certificateId" TEXT,
    "documentId" TEXT,
    "linkedAt" DATETIME,
    "note" TEXT,
    "linkedBy" TEXT
);

-- CreateTable
CREATE TABLE "CertificateRevision" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "certificateId" TEXT,
    "revision_number" TEXT,
    "revisionReason" TEXT,
    "revisedAt" DATETIME,
    "revised_by" TEXT,
    "previous_data" TEXT,
    "changedFields" TEXT
);

-- CreateTable
CREATE TABLE "Documents" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT,
    "description" TEXT,
    "fileUrl" TEXT,
    "fileName" TEXT,
    "fileSize" INTEGER,
    "mimeType" TEXT,
    "uploadedById" TEXT,
    "organizationId" TEXT,
    "expiresAt" DATETIME,
    "archivedAt" DATETIME,
    "tags" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME,
    "filePath" TEXT,
    "deletedAt" DATETIME,
    "status" TEXT,
    "lifecycleAnchorAt" DATETIME,
    "type" TEXT,
    "category" TEXT,
    "previewUrl" TEXT,
    "version" TEXT,
    "versionNote" TEXT,
    "language" TEXT,
    "confidentialityLevel" TEXT,
    "retentionUntil" TEXT,
    "approvedById" TEXT,
    "approvedAt" DATETIME,
    "approvalStatus" TEXT,
    "linkedNcrId" TEXT,
    "linkedAuditId" TEXT,
    "jakimDocumentClass" TEXT,
    "isTemplate" BOOLEAN
);

-- CreateTable
CREATE TABLE "DocumentVersion" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "documentId" TEXT,
    "versionNumber" TEXT,
    "fileUrl" TEXT,
    "filePath" TEXT,
    "fileSize" INTEGER,
    "mimeType" TEXT,
    "uploadedById" TEXT,
    "uploadedAt" DATETIME,
    "versionNote" TEXT,
    "previousFileUrl" TEXT
);

-- CreateTable
CREATE TABLE "Feedbacks" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT,
    "type" TEXT,
    "module" TEXT,
    "mood" TEXT,
    "message" TEXT,
    "rating" TEXT,
    "pageUrl" TEXT,
    "browserInfo" TEXT,
    "screenshotUrl" TEXT,
    "status" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "Ncrs" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "ncrNumber" TEXT,
    "auditId" TEXT,
    "title" TEXT,
    "description" TEXT,
    "severity" TEXT,
    "status" TEXT,
    "identifiedBy" TEXT,
    "identifiedAt" DATETIME,
    "rootCause" TEXT,
    "correctiveAction" TEXT,
    "preventiveAction" TEXT,
    "assignedTo" TEXT,
    "assignedAt" DATETIME,
    "assignedById" TEXT,
    "assignmentNote" TEXT,
    "dueDate" DATETIME,
    "resolvedAt" DATETIME,
    "verifiedBy" TEXT,
    "verifiedAt" DATETIME,
    "closedAt" DATETIME,
    "evidenceUrl" TEXT,
    "organizationId" TEXT,
    "archivedAt" DATETIME,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME,
    "escalatedAt" DATETIME,
    "escalatedReason" TEXT,
    "supplierId" TEXT,
    "verification_photos" TEXT,
    "is_recurrence" TEXT,
    "recurrence_reason" TEXT,
    "jakimReference" TEXT,
    "rootCauseCategory" TEXT,
    "rootCauseAnalysis" TEXT,
    "correctiveActionDetail" TEXT,
    "preventiveActionDetail" TEXT,
    "verificationMethod" TEXT,
    "evidenceUrls" TEXT,
    "escalationHistory" TEXT,
    "daysOverdue" INTEGER,
    "reminderSentAt" DATETIME,
    "sertuRecordId" TEXT,
    "titleKey" TEXT,
    "descriptionKey" TEXT,
    "i18nParams" TEXT
);

-- CreateTable
CREATE TABLE "Organizations" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT,
    "slug" TEXT,
    "address" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME,
    "email" TEXT,
    "phone" TEXT,
    "logoUrl" TEXT,
    "country" TEXT,
    "halalExecutiveId" TEXT,
    "industry" TEXT,
    "siteCount" INTEGER,
    "industry_size" TEXT,
    "industryCategory" TEXT,
    "compliance_mode" TEXT,
    "custom_permissions" TEXT,
    "mhmsMode" TEXT,
    "hasRating" TEXT,
    "lastHasReviewDate" DATETIME,
    "ihcMeetingFrequency" INTEGER,
    "jakimScheme" TEXT,
    "brandEstablishmentCount" INTEGER,
    "kitchenCount" INTEGER,
    "annualRevenue" REAL,
    "slaughterPoultryCount" INTEGER,
    "slaughterSmallRuminantCount" INTEGER,
    "slaughterLargeRuminantCount" INTEGER,
    "parentOrganizationId" TEXT,
    "isHeadquarters" BOOLEAN,
    "supplierPortalEnabled" BOOLEAN,
    "supplierPortalSettings" TEXT,
    "active_certificate_count" INTEGER,
    "pricingPlan" TEXT,
    "planStartedAt" DATETIME,
    "planExpiresAt" DATETIME,
    "isEarlyAccess" BOOLEAN,
    "isDemo" BOOLEAN,
    "maxUsers" INTEGER,
    "maxSites" INTEGER,
    "planConfirmedAt" DATETIME,
    "billingEmail" TEXT,
    "billingCycle" TEXT,
    "lockedRate" INTEGER,
    "lockedDiscountPct" INTEGER,
    "lastComplianceScore" REAL,
    "registrationNumber" TEXT,
    "llmOnboardingUntil" DATETIME,
    "llmBonusCredit" REAL
);

-- CreateTable
CREATE TABLE "Subscription" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "organizationId" TEXT,
    "plan" TEXT,
    "status" TEXT,
    "billingMethod" TEXT,
    "billingInterval" TEXT,
    "trialEndsAt" DATETIME,
    "trialEndingNotifiedAt" DATETIME,
    "suspensionNotifiedAt" DATETIME,
    "closureNotifiedAt" DATETIME,
    "currentPeriodEnd" TEXT,
    "cancelAtPeriodEnd" TEXT,
    "stripeCustomerId" TEXT,
    "stripeSubscriptionId" TEXT,
    "invoiceRef" TEXT,
    "invoiceRequestedAt" DATETIME,
    "requestedPlan" TEXT,
    "preInvoiceStatus" TEXT,
    "preInvoiceBillingMethod" TEXT,
    "preInvoiceBillingInterval" TEXT,
    "invoicePendingAlertedAt" DATETIME,
    "invoiceGraceRemindedAt" DATETIME,
    "signupPlan" TEXT,
    "signupInterval" TEXT,
    "activatedByUserId" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "StripeWebhookEvent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "type" TEXT,
    "processedAt" DATETIME,
    "payload" TEXT
);

-- CreateTable
CREATE TABLE "AuthEmailRequest" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kind" TEXT,
    "email" TEXT,
    "tokenHash" TEXT,
    "userId" TEXT,
    "language" TEXT,
    "expiresAt" DATETIME,
    "consumedAt" DATETIME,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "ipHash" TEXT,
    "sourcePath" TEXT,
    "sourceCta" TEXT,
    "intendedPlan" TEXT,
    "intendedInterval" TEXT
);

-- CreateTable
CREATE TABLE "CronRun" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "cronName" TEXT,
    "startedAt" DATETIME,
    "completedAt" DATETIME,
    "success" TEXT,
    "itemsProcessed" INTEGER,
    "errorCount" INTEGER,
    "errorSample" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "StoragePurgeQueue" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "organizationId" TEXT,
    "objectPath" TEXT,
    "source" TEXT,
    "attempts" INTEGER,
    "lastAttemptAt" DATETIME,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "PolicyInheritance" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sourceOrgId" TEXT,
    "targetOrgId" TEXT,
    "entityType" TEXT,
    "entityId" TEXT,
    "inheritedAt" DATETIME,
    "inheritedById" TEXT,
    "revokedAt" DATETIME,
    "revokedById" TEXT
);

-- CreateTable
CREATE TABLE "Suppliers" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT,
    "code" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "address" TEXT,
    "city" TEXT,
    "country" TEXT,
    "rating" REAL,
    "approvalStatus" TEXT,
    "approvalDate" DATETIME,
    "approvedBy" TEXT,
    "approvalRevokedAt" DATETIME,
    "approvalRevokedBy" TEXT,
    "contactName" TEXT,
    "contactEmail" TEXT,
    "contactPhone" TEXT,
    "preferredLocale" TEXT,
    "notes" TEXT,
    "organizationId" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME,
    "createdBy" TEXT,
    "halalCertified" BOOLEAN,
    "halalCertificationRequired" BOOLEAN,
    "type" TEXT,
    "approved_ingredients" TEXT,
    "risk_score" REAL,
    "risk_score_calculated_at" TEXT,
    "archivedAt" DATETIME,
    "taxId" TEXT,
    "registrationNumber" TEXT,
    "originCountry" TEXT,
    "website" TEXT,
    "jakimSupplierCategory" TEXT,
    "isCriticalSupplier" BOOLEAN,
    "importSupplier" TEXT,
    "importCertificateRef" TEXT,
    "myeHalalRegistered" BOOLEAN,
    "myeHalalCode" TEXT,
    "myeHalalVerifiedAt" DATETIME,
    "productsCovered" TEXT,
    "performanceScore" REAL,
    "performanceData" TEXT,
    "evaluationFrequency" TEXT,
    "nextEvaluationDate" DATETIME,
    "lastEvaluationDate" DATETIME,
    "isInherited" BOOLEAN,
    "inheritedFromOrgId" TEXT
);

-- CreateTable
CREATE TABLE "ReceiptInspection" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "supplierId" TEXT,
    "organizationId" TEXT,
    "inspectionDate" DATETIME,
    "inspectedById" TEXT,
    "batchReference" TEXT,
    "deliveryNoteRef" TEXT,
    "productName" TEXT,
    "quantityReceived" REAL,
    "unit" TEXT,
    "result" TEXT,
    "halalCertValid" TEXT,
    "documentationOk" TEXT,
    "physicalConditionOk" TEXT,
    "labelingOk" TEXT,
    "sealIntact" TEXT,
    "notes" TEXT,
    "evidenceUrl" TEXT,
    "quarantineRef" TEXT,
    "ncrCreated" TEXT,
    "linkedNcrId" TEXT,
    "rawMaterialId" TEXT,
    "stockMovementId" TEXT,
    "deletedAt" DATETIME,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "SupplierEvaluation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "supplierId" TEXT,
    "organizationId" TEXT,
    "evaluationDate" DATETIME,
    "evaluatedById" TEXT,
    "evaluationPeriod" TEXT,
    "halalCertScore" REAL,
    "ncrScore" REAL,
    "responseTimeScore" REAL,
    "documentScore" REAL,
    "deliveryScore" REAL,
    "totalScore" REAL,
    "grade" TEXT,
    "evaluationResult" TEXT,
    "validUntil" TEXT,
    "comments" TEXT,
    "actionRequired" TEXT,
    "nextEvaluationDate" DATETIME,
    "deletedAt" DATETIME,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "Users" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT,
    "name" TEXT,
    "organizationId" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME,
    "isActive" BOOLEAN,
    "role" TEXT,
    "deletedAt" DATETIME,
    "firstName" TEXT,
    "preferences" TEXT,
    "halal_executive_designated_at" TEXT,
    "halal_executive_designated_by_id" TEXT,
    "isHalalExecutive" BOOLEAN,
    "department" TEXT,
    "anonymizedAt" DATETIME,
    "erasureRequestedAt" DATETIME
);

-- CreateTable
CREATE TABLE "RawMaterial" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT,
    "sku" TEXT,
    "description" TEXT,
    "category" TEXT,
    "unit" TEXT,
    "currentStock" REAL,
    "minStockThreshold" REAL,
    "reorderPoint" REAL,
    "isHalalCompliant" BOOLEAN,
    "halalStatus" TEXT,
    "isCritical" BOOLEAN,
    "riskLevel" TEXT,
    "halalCertExpiresAt" DATETIME,
    "supplierId" TEXT,
    "organizationId" TEXT,
    "createdById" TEXT,
    "lastValidatedById" TEXT,
    "lastValidatedAt" DATETIME,
    "archivedAt" DATETIME,
    "archivedById" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME,
    "certificateId" TEXT,
    "defaultStorageLocationId" TEXT,
    "storageLocation" TEXT,
    "claimedSupplierName" TEXT,
    "claimedCertNumber" TEXT,
    "source" TEXT,
    "processedByThirdParty" BOOLEAN,
    "isInherited" BOOLEAN,
    "inheritedFromOrgId" TEXT
);

-- CreateTable
CREATE TABLE "StockMovement" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "type" TEXT,
    "quantity" REAL,
    "unitPrice" REAL,
    "totalValue" REAL,
    "batchNumber" TEXT,
    "expiryDate" DATETIME,
    "reason" TEXT,
    "reference" TEXT,
    "notes" TEXT,
    "rawMaterialId" TEXT,
    "supplierId" TEXT,
    "organizationId" TEXT,
    "performedById" TEXT,
    "validatedById" TEXT,
    "validatedAt" DATETIME,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "currency" TEXT,
    "destinationLocationId" TEXT
);

-- CreateTable
CREATE TABLE "InventoryLayer" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "rawMaterialId" TEXT,
    "organizationId" TEXT,
    "quantityInitial" REAL,
    "quantityRemaining" REAL,
    "unitPrice" REAL,
    "currency" TEXT,
    "sourceMovementId" TEXT,
    "priceMissing" BOOLEAN,
    "isReconciliation" BOOLEAN,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "exhaustedAt" DATETIME
);

-- CreateTable
CREATE TABLE "RawMaterialImport" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "organizationId" TEXT,
    "uploadedById" TEXT,
    "sourceFilename" TEXT,
    "fileUrl" TEXT,
    "sourceProofMissing" BOOLEAN,
    "status" TEXT,
    "columnMapping" TEXT,
    "totalRows" TEXT,
    "importedRows" TEXT,
    "skippedRows" TEXT,
    "errorReport" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "completedAt" DATETIME
);

-- CreateTable
CREATE TABLE "Storage_locations" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT,
    "type" TEXT,
    "organizationId" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME,
    "archivedAt" DATETIME
);

-- CreateTable
CREATE TABLE "AuditBiannualTracking" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "organizationId" TEXT,
    "year" INTEGER,
    "audit1Id" TEXT,
    "audit1Date" DATETIME,
    "audit1Status" TEXT,
    "audit2Id" TEXT,
    "audit2Date" DATETIME,
    "audit2Status" TEXT,
    "isCompliant" BOOLEAN,
    "complianceNote" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "Document_acknowledgements" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "document_id" TEXT,
    "user_id" TEXT,
    "status" TEXT,
    "due_date" TEXT,
    "blocking" TEXT,
    "acknowledged_at" TEXT,
    "created_at" TEXT
);

-- CreateTable
CREATE TABLE "ProductionBatch" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "batchNumber" TEXT,
    "productName" TEXT,
    "productSku" TEXT,
    "productionDate" DATETIME,
    "expiryDate" DATETIME,
    "quantity" REAL,
    "unit" TEXT,
    "status" TEXT,
    "notes" TEXT,
    "organizationId" TEXT,
    "createdById" TEXT,
    "releasedById" TEXT,
    "releasedAt" DATETIME,
    "quarantinedById" TEXT,
    "quarantineReason" TEXT,
    "archivedAt" DATETIME,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "RawMaterialUsage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "productionBatchId" TEXT,
    "rawMaterialId" TEXT,
    "stockMovementId" TEXT,
    "quantityUsed" REAL,
    "unit" TEXT,
    "batchNumber" TEXT,
    "usedAt" DATETIME,
    "notes" TEXT,
    "organizationId" TEXT,
    "halalStatusAtUsage" TEXT,
    "certIdAtUsage" TEXT,
    "certStatusAtUsage" TEXT,
    "certExpiresAtSnapshot" TEXT,
    "supplierStatusAtUsage" TEXT,
    "snapshotSource" TEXT
);

-- CreateTable
CREATE TABLE "BatchDistribution" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "productionBatchId" TEXT,
    "clientName" TEXT,
    "clientCode" TEXT,
    "clientEmail" TEXT,
    "clientPhone" TEXT,
    "clientAddress" TEXT,
    "quantityDistributed" REAL,
    "unit" TEXT,
    "distributionDate" DATETIME,
    "invoiceNumber" TEXT,
    "deliveryNoteNumber" TEXT,
    "notes" TEXT,
    "organizationId" TEXT,
    "createdById" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "RecallSimulation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "simulationNumber" TEXT,
    "triggerType" TEXT,
    "triggerEntityId" TEXT,
    "triggerEntityType" TEXT,
    "reason" TEXT,
    "simulatedAt" DATETIME,
    "simulatedById" TEXT,
    "executionTimeMs" REAL,
    "affectedBatchesCount" TEXT,
    "affectedClientsCount" TEXT,
    "totalQuantityAffected" TEXT,
    "results" TEXT,
    "organizationId" TEXT,
    "ncrId" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "HasManual" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "version" TEXT,
    "status" TEXT,
    "title" TEXT,
    "companyProfile" TEXT,
    "objectiveAndScope" TEXT,
    "effectiveDate" DATETIME,
    "reviewDate" DATETIME,
    "preparedById" TEXT,
    "verifiedById" TEXT,
    "approvedById" TEXT,
    "approvedAt" DATETIME,
    "documentUrl" TEXT,
    "notes" TEXT,
    "organizationId" TEXT,
    "archivedAt" DATETIME,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "IhcsManual" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "version" TEXT,
    "status" TEXT,
    "title" TEXT,
    "companyProfile" TEXT,
    "objectiveAndScope" TEXT,
    "effectiveDate" DATETIME,
    "reviewDate" DATETIME,
    "preparedById" TEXT,
    "verifiedById" TEXT,
    "approvedById" TEXT,
    "approvedAt" DATETIME,
    "documentUrl" TEXT,
    "notes" TEXT,
    "organizationId" TEXT,
    "archivedAt" DATETIME,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "IhcsProcedure" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kind" TEXT,
    "version" TEXT,
    "status" TEXT,
    "title" TEXT,
    "content" TEXT,
    "effectiveDate" DATETIME,
    "reviewDate" DATETIME,
    "preparedById" TEXT,
    "verifiedById" TEXT,
    "approvedById" TEXT,
    "approvedAt" DATETIME,
    "documentUrl" TEXT,
    "notes" TEXT,
    "organizationId" TEXT,
    "archivedAt" DATETIME,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "HalalPolicy" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "version" TEXT,
    "status" TEXT,
    "content" TEXT,
    "signedById" TEXT,
    "signedAt" DATETIME,
    "createdById" TEXT,
    "effectiveDate" DATETIME,
    "title" TEXT,
    "displayedAt" DATETIME,
    "disseminationNote" TEXT,
    "documentUrl" TEXT,
    "organizationId" TEXT,
    "archivedAt" DATETIME,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "HalalCommitteeMember" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT,
    "role" TEXT,
    "designation" TEXT,
    "department" TEXT,
    "appointmentDate" DATETIME,
    "appointmentLetterUrl" TEXT,
    "isMuslim" BOOLEAN,
    "isPermanentEmployee" BOOLEAN,
    "competencyLevel" TEXT,
    "status" TEXT,
    "endDate" DATETIME,
    "endReason" TEXT,
    "organizationId" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "CommitteeMeeting" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "meetingNumber" TEXT,
    "date" TEXT,
    "location" TEXT,
    "agenda" TEXT,
    "minutes" TEXT,
    "decisions" TEXT,
    "attendees" TEXT,
    "quorumMet" BOOLEAN,
    "minutesUrl" TEXT,
    "status" TEXT,
    "chairmanId" TEXT,
    "organizationId" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "HalalTraining" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT,
    "type" TEXT,
    "category" TEXT,
    "description" TEXT,
    "trainer" TEXT,
    "trainerOrganization" TEXT,
    "isHpbRegistered" BOOLEAN,
    "trainingProvider" TEXT,
    "isJakimApproved" BOOLEAN,
    "jakimApprovalRef" TEXT,
    "date" TEXT,
    "duration" INTEGER,
    "validityYears" INTEGER,
    "expiresAt" DATETIME,
    "location" TEXT,
    "materialUrl" TEXT,
    "certificateUrl" TEXT,
    "status" TEXT,
    "organizationId" TEXT,
    "createdById" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "TrainingRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "trainingId" TEXT,
    "userId" TEXT,
    "attended" BOOLEAN,
    "assessmentScore" REAL,
    "assessmentPassed" TEXT,
    "certificateUrl" TEXT,
    "certificateExpiry" TEXT,
    "notes" TEXT,
    "organizationId" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "personnelId" TEXT
);

-- CreateTable
CREATE TABLE "HalalControlPoint" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT,
    "code" TEXT,
    "processStage" TEXT,
    "halalRisk" TEXT,
    "controlMechanism" TEXT,
    "controlFrequency" TEXT,
    "responsibleRole" TEXT,
    "correctiveAction" TEXT,
    "monitoringStatus" TEXT,
    "lastCheckedAt" DATETIME,
    "lastCheckedById" TEXT,
    "nextCheckDue" TEXT,
    "organizationId" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "HcpMonitoringLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hcpId" TEXT,
    "checkedAt" DATETIME,
    "checkedById" TEXT,
    "result" TEXT,
    "findings" TEXT,
    "correctiveAction" TEXT,
    "evidenceUrl" TEXT,
    "ncrId" TEXT,
    "organizationId" TEXT
);

-- CreateTable
CREATE TABLE "HasReview" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "reviewNumber" TEXT,
    "reviewDate" DATETIME,
    "conductedById" TEXT,
    "hasEffectiveness" BOOLEAN,
    "ihcEffectiveness" TEXT,
    "findings" TEXT,
    "recommendations" TEXT,
    "approvedById" TEXT,
    "approvedAt" DATETIME,
    "status" TEXT,
    "reportUrl" TEXT,
    "organizationId" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "SertuRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "incidentDate" DATETIME,
    "contaminationType" TEXT,
    "affectedArea" TEXT,
    "sertuDate" DATETIME,
    "washCount" TEXT,
    "soilUsedOnWash" TEXT,
    "performedById" TEXT,
    "supervisedById" TEXT,
    "witnessedById" TEXT,
    "verifiedById" TEXT,
    "verifiedAt" DATETIME,
    "status" TEXT,
    "evidenceUrls" TEXT,
    "notes" TEXT,
    "reportUrl" TEXT,
    "organizationId" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "Help_articles" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT,
    "title" TEXT,
    "summary" TEXT,
    "content" TEXT,
    "titleEn" TEXT,
    "summaryEn" TEXT,
    "contentEn" TEXT,
    "titleMs" TEXT,
    "summaryMs" TEXT,
    "contentMs" TEXT,
    "category" TEXT,
    "module" TEXT,
    "targetRoles" TEXT,
    "mhmsReference" TEXT,
    "sortOrder" INTEGER,
    "isPublished" BOOLEAN,
    "viewCount" TEXT,
    "helpfulYes" TEXT,
    "helpfulNo" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "Help_article_feedback" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "articleId" TEXT,
    "userId" TEXT,
    "helpful" TEXT,
    "comment" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "User_onboardings" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT,
    "completedSteps" TEXT,
    "dismissed" BOOLEAN,
    "lastChangelogReadAt" DATETIME,
    "organizationId" TEXT,
    "orgProfileCompleted" TEXT,
    "heDesignated" TEXT,
    "teamInvited" TEXT,
    "firstCertificate" TEXT,
    "firstDocument" TEXT,
    "firstSupplier" TEXT,
    "firstAudit" TEXT,
    "dashboardViewed" TEXT,
    "ihcsManualCreated" TEXT,
    "halalPolicyActive" TEXT,
    "rawMaterialsMapped" TEXT,
    "firstBatchTraced" TEXT,
    "phase1CompletedAt" DATETIME,
    "fullyCompletedAt" DATETIME,
    "dismissedAt" DATETIME,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "Support_tickets" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "ticketNumber" TEXT,
    "subject" TEXT,
    "description" TEXT,
    "category" TEXT,
    "priority" TEXT,
    "status" TEXT,
    "module" TEXT,
    "screenshotUrl" TEXT,
    "browserInfo" TEXT,
    "pageUrl" TEXT,
    "userId" TEXT,
    "organizationId" TEXT,
    "resolvedAt" DATETIME,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "Personnel" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "employeeId" TEXT,
    "fullName" TEXT,
    "email" TEXT,
    "department" TEXT,
    "position" TEXT,
    "employmentType" TEXT,
    "startDate" DATETIME,
    "endDate" DATETIME,
    "isMuslim" BOOLEAN,
    "isMalaysianCitizen" BOOLEAN,
    "isSlaughterer" BOOLEAN,
    "isHalalInspector" BOOLEAN,
    "tauliahNumber" TEXT,
    "tauliahExpiresAt" DATETIME,
    "halalRole" TEXT,
    "halalQualification" TEXT,
    "heExpiresAt" DATETIME,
    "heCertificateNumber" TEXT,
    "status" TEXT,
    "photoUrl" TEXT,
    "notes" TEXT,
    "organizationId" TEXT,
    "userId" TEXT,
    "createdById" TEXT,
    "deletedAt" DATETIME,
    "anonymizedAt" DATETIME,
    "erasureRequestedAt" DATETIME,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "TrainingPlan" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "year" INTEGER,
    "title" TEXT,
    "status" TEXT,
    "approvedBy" TEXT,
    "approvedAt" DATETIME,
    "version" TEXT,
    "notes" TEXT,
    "organizationId" TEXT,
    "createdById" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "TrainingPlanItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "trainingPlanId" TEXT,
    "trainingId" TEXT,
    "targetRole" TEXT,
    "targetDepartment" TEXT,
    "scheduledMonth" TEXT,
    "frequency" TEXT,
    "targetParticipantCount" INTEGER,
    "completedCount" INTEGER,
    "isCompleted" BOOLEAN,
    "notes" TEXT,
    "organizationId" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "PersonnelDocument" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "personnelId" TEXT,
    "documentId" TEXT,
    "organizationId" TEXT,
    "linkedAt" DATETIME,
    "linkedById" TEXT
);

-- CreateTable
CREATE TABLE "OrganizationRoleAssignment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "organizationId" TEXT,
    "role" TEXT,
    "primaryUserId" TEXT,
    "deputyUserId" TEXT,
    "effectiveFrom" TEXT,
    "effectiveTo" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "createdById" TEXT
);

-- CreateTable
CREATE TABLE "SignatureWorkflowTemplate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "documentType" TEXT,
    "regime" TEXT,
    "isActive" BOOLEAN,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "SignatureStepTemplate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "templateId" TEXT,
    "order" INTEGER,
    "requiredRole" TEXT,
    "signerType" TEXT,
    "mode" TEXT,
    "quorum" INTEGER,
    "required" BOOLEAN,
    "slaDays" INTEGER
);

-- CreateTable
CREATE TABLE "DocumentSignatureWorkflow" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "organizationId" TEXT,
    "documentType" TEXT,
    "documentId" TEXT,
    "frozenPdfBlobRef" TEXT,
    "documentHash" TEXT,
    "documentVersion" TEXT,
    "status" TEXT,
    "currentStepOrder" TEXT,
    "createdById" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "completedAt" DATETIME,
    "voidReason" TEXT,
    "verificationId" TEXT,
    "regime" TEXT,
    "frozenSignedPdfBlobRef" TEXT,
    "signedDocumentHash" TEXT,
    "documentLocale" TEXT
);

-- CreateTable
CREATE TABLE "SignatureStep" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "workflowId" TEXT,
    "order" INTEGER,
    "requiredRole" TEXT,
    "signerType" TEXT,
    "mode" TEXT,
    "quorum" INTEGER,
    "required" BOOLEAN,
    "status" TEXT,
    "assignedUserId" TEXT,
    "deputyUserId" TEXT,
    "signedCount" TEXT
);

-- CreateTable
CREATE TABLE "SignatureEvent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "stepId" TEXT,
    "workflowId" TEXT,
    "signerUserId" TEXT,
    "signerRole" TEXT,
    "isDelegate" BOOLEAN,
    "documentHashAtSigning" TEXT,
    "timestamp" TEXT,
    "levelOfAssurance" TEXT,
    "method" TEXT,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "consentAccepted" TEXT,
    "consentTextVersion" TEXT,
    "declined" TEXT,
    "declineReason" TEXT,
    "selfValidated" TEXT
);

-- CreateTable
CREATE TABLE "Product" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT,
    "code" TEXT,
    "description" TEXT,
    "organizationId" TEXT,
    "halalRollup" TEXT,
    "archivedAt" DATETIME,
    "archivedById" TEXT,
    "createdById" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "ProductRawMaterial" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "productId" TEXT,
    "rawMaterialId" TEXT,
    "ramuanStatus" TEXT,
    "organizationId" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "CertificateProduct" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "certificateId" TEXT,
    "productId" TEXT,
    "organizationId" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "ComplianceScoreSnapshot" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "organizationId" TEXT,
    "capturedFor" TEXT,
    "score" INTEGER,
    "rawScore" TEXT,
    "grade" TEXT,
    "cappedBy" TEXT,
    "pillars" TEXT,
    "snapshotSource" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "SupplierDocumentRequest" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "organizationId" TEXT,
    "supplierId" TEXT,
    "requestedById" TEXT,
    "batchId" TEXT,
    "previousId" TEXT,
    "renewsCertificateId" TEXT,
    "type" TEXT,
    "status" TEXT,
    "recipientEmail" TEXT,
    "recipientName" TEXT,
    "locale" TEXT,
    "message" TEXT,
    "dueDate" DATETIME,
    "expiresAt" DATETIME,
    "sentAt" DATETIME,
    "firstOpenedAt" DATETIME,
    "submittedAt" DATETIME,
    "closedAt" DATETIME,
    "reminderCount" TEXT,
    "lastReminderAt" DATETIME,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "SupplierRequestRawMaterial" (
    "requestId" TEXT NOT NULL,
    "rawMaterialId" TEXT NOT NULL,

    PRIMARY KEY ("requestId", "rawMaterialId")
);

-- CreateTable
CREATE TABLE "SupplierPortalToken" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "requestId" TEXT,
    "tokenHash" TEXT,
    "expiresAt" DATETIME,
    "revokedAt" DATETIME,
    "lastUsedAt" DATETIME,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "SupplierSubmission" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "organizationId" TEXT,
    "requestId" TEXT,
    "kind" TEXT,
    "status" TEXT,
    "certificateNumber" TEXT,
    "issuingBodyId" TEXT,
    "issuingBodyFreeText" TEXT,
    "issuedAt" DATETIME,
    "expiresAt" DATETIME,
    "coveredRawMaterialIds" TEXT,
    "originalManufacturer" TEXT,
    "submitterName" TEXT,
    "submitterEmail" TEXT,
    "declarationAcceptedAt" DATETIME,
    "ipHash" TEXT,
    "userAgent" TEXT,
    "rejectionReason" TEXT,
    "reviewedById" TEXT,
    "reviewedAt" DATETIME,
    "createdCertificateId" TEXT,
    "warnings" TEXT,
    "feedbackScore" TEXT,
    "feedbackAt" DATETIME,
    "extractionModelVersion" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "SupplierSubmissionFile" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "submissionId" TEXT,
    "storagePath" TEXT,
    "fileType" TEXT,
    "mimeType" TEXT,
    "sizeBytes" INTEGER,
    "sha256" TEXT,
    "scanStatus" TEXT,
    "documentId" TEXT,
    "purgedAt" DATETIME,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "HalalCertificationBody" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT,
    "acronym" TEXT,
    "country" TEXT,
    "aliases" TEXT,
    "recognizedByJakim" TEXT,
    "scopes" TEXT,
    "sourceUrl" TEXT,
    "lastVerifiedAt" DATETIME,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "ImportBatch" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "organizationId" TEXT,
    "source" TEXT,
    "status" TEXT,
    "createdById" TEXT,
    "inboundEmailId" TEXT,
    "label" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "completedAt" DATETIME
);

-- CreateTable
CREATE TABLE "ImportItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "batchId" TEXT,
    "organizationId" TEXT,
    "status" TEXT,
    "storagePath" TEXT,
    "sourceDocumentId" TEXT,
    "spreadsheetRow" INTEGER,
    "fileHash" TEXT,
    "mimeType" TEXT,
    "pageFrom" INTEGER,
    "pageTo" INTEGER,
    "target" TEXT,
    "method" TEXT,
    "templateId" TEXT,
    "extractedData" TEXT,
    "fieldConfidence" TEXT,
    "fieldProvenance" TEXT,
    "warnings" TEXT,
    "matchedSupplierId" TEXT,
    "matchCandidates" TEXT,
    "createdCertificateId" TEXT,
    "confirmedById" TEXT,
    "confirmedAt" DATETIME,
    "attempts" INTEGER,
    "lockedUntil" TEXT,
    "errorCode" TEXT,
    "reviewReason" TEXT,
    "llmModel" TEXT,
    "llmTokensIn" INTEGER,
    "llmTokensOut" INTEGER,
    "pdfMetadata" TEXT,
    "siteId" TEXT,
    "deliveredViaSupplierId" TEXT,
    "isRepacker" BOOLEAN,
    "sourcePurgedAt" BOOLEAN,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "ExtractionUsage" (
    "organizationId" TEXT NOT NULL,
    "month" INTEGER NOT NULL,
    "llmDocs" INTEGER,
    "tokensIn" INTEGER,
    "tokensOut" INTEGER,

    PRIMARY KEY ("organizationId", "month")
);

-- CreateTable
CREATE TABLE "InboundAddress" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "organizationId" TEXT,
    "localPart" TEXT,
    "allowedSenders" TEXT,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "rotatedAt" DATETIME
);

-- CreateTable
CREATE TABLE "TemplateMissLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "issuerLabel" TEXT,
    "country" TEXT,
    "count" INTEGER,
    "lastSeenAt" DATETIME
);

-- CreateTable
CREATE TABLE "AzkarAiEvaluationEventV1" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "provider" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "fixture" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "elapsedMs" INTEGER NOT NULL,
    "promptTokens" INTEGER,
    "completionTokens" INTEGER,
    "createdAt" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "AzkarAiQuotaV1" (
    "bucket" TEXT NOT NULL,
    "window" INTEGER NOT NULL,
    "amount" INTEGER NOT NULL,

    PRIMARY KEY ("bucket", "window")
);

-- CreateTable
CREATE TABLE "AzkarAiUsage" (
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "minute" INTEGER NOT NULL,
    "count" INTEGER NOT NULL,

    PRIMARY KEY ("organizationId", "userId", "minute")
);

-- CreateTable
CREATE TABLE "AzkarAuthLimit" (
    "key" TEXT NOT NULL PRIMARY KEY,
    "bucket" BIGINT NOT NULL,
    "count" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "AzkarClauseReview" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "org" TEXT NOT NULL,
    "requirementId" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,
    "sha256" TEXT NOT NULL,
    "locator" TEXT NOT NULL,
    "excerptHash" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "note" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "reviewerId" TEXT NOT NULL,
    "createdAt" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "AzkarControlledDocument" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "org" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "reviewerId" TEXT NOT NULL,
    "scope" TEXT NOT NULL,
    "templateId" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "revision" INTEGER NOT NULL,
    "version" INTEGER NOT NULL,
    "payload" TEXT NOT NULL,
    "updatedAt" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "AzkarControlledDocumentVersion" (
    "docId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "revision" INTEGER NOT NULL,
    "state" TEXT NOT NULL,
    "payload" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "note" TEXT NOT NULL,
    "createdAt" TEXT NOT NULL,

    PRIMARY KEY ("docId", "version"),
    CONSTRAINT "AzkarControlledDocumentVersion_docId_fkey" FOREIGN KEY ("docId") REFERENCES "AzkarControlledDocument" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AzkarConversation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "org" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "createdAt" TEXT NOT NULL,
    "updatedAt" TEXT NOT NULL,
    "expiresAt" TEXT NOT NULL,
    "revision" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "AzkarConversationTurn" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "threadId" TEXT NOT NULL,
    "org" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "persona" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "result" TEXT NOT NULL,
    "createdAt" TEXT NOT NULL,
    "sequence" INTEGER NOT NULL,
    CONSTRAINT "AzkarConversationTurn_threadId_fkey" FOREIGN KEY ("threadId") REFERENCES "AzkarConversation" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AzkarCourseExam" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "org" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "sha256" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "passed" INTEGER NOT NULL,
    "result" TEXT NOT NULL,
    "createdAt" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "AzkarCoursePractical" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "org" TEXT NOT NULL,
    "learnerId" TEXT NOT NULL,
    "reviewerId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "sha256" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "note" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "marks" TEXT NOT NULL,
    "reviewNote" TEXT NOT NULL,
    "createdAt" TEXT NOT NULL,
    "updatedAt" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "AzkarCredential" (
    "userId" TEXT NOT NULL PRIMARY KEY,
    "passwordHash" TEXT NOT NULL,
    "updatedAt" TEXT NOT NULL,
    CONSTRAINT "AzkarCredential_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AzkarEvidenceReview" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "org" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "reviewerId" TEXT NOT NULL,
    "scope" TEXT NOT NULL,
    "revision" INTEGER NOT NULL,
    "fingerprint" TEXT NOT NULL,
    "payload" TEXT NOT NULL,
    "decisions" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "createdAt" TEXT NOT NULL,
    "updatedAt" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "AzkarEvidenceReviewEvent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "org" TEXT NOT NULL,
    "reviewId" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "requirementId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "note" TEXT NOT NULL,
    "createdAt" TEXT NOT NULL,
    CONSTRAINT "AzkarEvidenceReviewEvent_reviewId_fkey" FOREIGN KEY ("reviewId") REFERENCES "AzkarEvidenceReview" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AzkarInstitutionalProfile" (
    "organizationId" TEXT NOT NULL PRIMARY KEY,
    "operatingCountry" TEXT NOT NULL,
    "targetMarket" TEXT NOT NULL,
    "pathway" TEXT NOT NULL,
    "recordedAt" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "AzkarLearningProgress" (
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "unitId" TEXT NOT NULL,
    "completedAt" TEXT NOT NULL,

    PRIMARY KEY ("organizationId", "userId", "courseId", "unitId")
);

-- CreateTable
CREATE TABLE "AzkarNotificationRead" (
    "org" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "readAt" TEXT NOT NULL,

    PRIMARY KEY ("org", "userId", "id")
);

-- CreateTable
CREATE TABLE "AzkarPersonalRecurrence" (
    "taskId" TEXT NOT NULL PRIMARY KEY,
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "cadence" TEXT NOT NULL,
    "anchorDay" INTEGER NOT NULL,
    "nextTaskId" TEXT,
    CONSTRAINT "AzkarPersonalRecurrence_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "AzkarTask" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AzkarPracticePreview" (
    "org" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "attemptId" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "result" TEXT NOT NULL,
    "completedAt" TEXT NOT NULL,

    PRIMARY KEY ("org", "userId", "attemptId")
);

-- CreateTable
CREATE TABLE "AzkarPublicLookupUsage" (
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "minute" INTEGER NOT NULL,
    "count" INTEGER NOT NULL,

    PRIMARY KEY ("organizationId", "userId", "minute")
);

-- CreateTable
CREATE TABLE "AzkarPublicProviderUsage" (
    "provider" TEXT NOT NULL,
    "minute" INTEGER NOT NULL,
    "count" INTEGER NOT NULL,

    PRIMARY KEY ("provider", "minute")
);

-- CreateTable
CREATE TABLE "AzkarRefreshSession" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "issuedAt" TEXT NOT NULL,
    "expiresAt" TEXT NOT NULL,
    "revokedAt" TEXT,
    "rotatedTo" TEXT,
    CONSTRAINT "AzkarRefreshSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AzkarSimulation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "scheme" TEXT NOT NULL,
    "track" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "responses" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "revision" INTEGER NOT NULL,
    "createdAt" TEXT NOT NULL,
    "updatedAt" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "AzkarSourceReview" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "org" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,
    "sha256" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "effectiveDate" TEXT NOT NULL,
    "scope" TEXT NOT NULL,
    "note" TEXT NOT NULL,
    "reviewerId" TEXT NOT NULL,
    "createdAt" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "AzkarStandardAuthorization" (
    "reviewId" TEXT NOT NULL PRIMARY KEY,
    "org" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,
    "sha256" TEXT NOT NULL,
    "licenseNote" TEXT NOT NULL,
    CONSTRAINT "AzkarStandardAuthorization_reviewId_fkey" FOREIGN KEY ("reviewId") REFERENCES "AzkarSourceReview" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AzkarTask" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "dueDate" TEXT NOT NULL,
    "priority" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "createdAt" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "AzkarTeamEvent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "org" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "note" TEXT NOT NULL,
    "createdAt" TEXT NOT NULL,
    CONSTRAINT "AzkarTeamEvent_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "AzkarTeamTask" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AzkarTeamTask" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "org" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "createdBy" TEXT NOT NULL,
    "reviewerId" TEXT NOT NULL,
    "priority" TEXT NOT NULL,
    "dueDate" TEXT NOT NULL,
    "dependencyId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "revision" INTEGER NOT NULL,
    "evidenceId" TEXT NOT NULL,
    "evidenceNote" TEXT NOT NULL,
    "reviewNote" TEXT NOT NULL,
    "createdAt" TEXT NOT NULL,
    "updatedAt" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "PreparationCase" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "createdAt" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "PreparationEvidence" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "requirementId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "mime" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "sha256" TEXT NOT NULL,
    "createdAt" TEXT NOT NULL,
    "content" BLOB NOT NULL
);

-- CreateTable
CREATE TABLE "PreparationHistory" (
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "revision" INTEGER NOT NULL,
    "payload" TEXT NOT NULL,
    "updatedAt" TEXT NOT NULL,

    PRIMARY KEY ("organizationId", "userId", "mode", "revision")
);

-- CreateTable
CREATE TABLE "PreparationWorkspace" (
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "payload" TEXT NOT NULL,
    "revision" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TEXT NOT NULL,

    PRIMARY KEY ("organizationId", "userId", "mode")
);

-- CreateIndex
CREATE UNIQUE INDEX "Users_email_key" ON "Users"("email");

-- CreateIndex
CREATE INDEX "AzkarClauseReview_scope" ON "AzkarClauseReview"("org", "requirementId", "createdAt");

-- CreateIndex
CREATE INDEX "AzkarControlledDocument_scope" ON "AzkarControlledDocument"("org", "ownerId", "reviewerId");

-- CreateIndex
CREATE INDEX "AzkarConversation_scope" ON "AzkarConversation"("org", "userId", "expiresAt");

-- CreateIndex
CREATE INDEX "AzkarConversationTurn_scope" ON "AzkarConversationTurn"("org", "userId", "threadId");

-- CreateIndex
CREATE UNIQUE INDEX "AzkarConversationTurn_threadId_sequence_key" ON "AzkarConversationTurn"("threadId", "sequence");

-- CreateIndex
CREATE INDEX "AzkarEvidenceReview_scope" ON "AzkarEvidenceReview"("org", "ownerId", "reviewerId", "scope");

-- CreateIndex
CREATE UNIQUE INDEX "AzkarEvidenceReview_org_ownerId_scope_fingerprint_reviewerId_key" ON "AzkarEvidenceReview"("org", "ownerId", "scope", "fingerprint", "reviewerId");

-- CreateIndex
CREATE INDEX "AzkarRefreshSession_userId_idx" ON "AzkarRefreshSession"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "AzkarRefreshSession_tokenHash_key" ON "AzkarRefreshSession"("tokenHash");

-- CreateIndex
CREATE INDEX "AzkarSimulation_scope" ON "AzkarSimulation"("organizationId", "userId");

-- CreateIndex
CREATE INDEX "AzkarSourceReview_org" ON "AzkarSourceReview"("org", "sourceId", "createdAt");

-- CreateIndex
CREATE INDEX "AzkarTask_scope" ON "AzkarTask"("organizationId", "userId");

-- CreateIndex
CREATE INDEX "AzkarTeamEvent_task" ON "AzkarTeamEvent"("org", "taskId");

-- CreateIndex
CREATE INDEX "AzkarTeamTask_scope" ON "AzkarTeamTask"("org", "ownerId", "reviewerId");

-- CreateIndex
CREATE INDEX "PreparationCase_scope" ON "PreparationCase"("organizationId", "userId", "mode");

-- CreateIndex
CREATE INDEX "PreparationEvidence_scope" ON "PreparationEvidence"("organizationId", "userId", "mode");

