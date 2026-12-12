-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'AUDITOR', 'CERTIFIER', 'COMPANY_USER', 'SUPPLIER', 'SUPER_ADMIN');

-- CreateEnum
CREATE TYPE "InvitationStatus" AS ENUM ('PENDING', 'ACCEPTED', 'EXPIRED', 'CANCELLED', 'REVOKED');

-- CreateEnum
CREATE TYPE "OrgInviteStatus" AS ENUM ('PENDING', 'ACCEPTED', 'EXPIRED', 'REVOKED');

-- CreateEnum
CREATE TYPE "ComplianceStatus" AS ENUM ('COMPLIANT', 'NON_COMPLIANT', 'OBSERVATION', 'NOT_APPLICABLE');

-- CreateEnum
CREATE TYPE "AuditAction" AS ENUM ('CREATED', 'UPDATED', 'DELETED', 'STATUS_CHANGED', 'RENEWED', 'ARCHIVED', 'RESTORED', 'LINKED', 'UNLINKED', 'LOGIN', 'LOGOUT', 'ALERT_SENT', 'ALERT_UNDELIVERABLE', 'REVISED', 'INVITATION_ACCEPTED', 'HE_DESIGNATED', 'HE_REMOVED', 'CERTIFICATE_REACTIVATED', 'COMPLIANCE_MODE_CHANGED', 'HAS_TRAINING_EXPIRY_ALERT', 'HAS_IHC_MEETING_ALERT', 'HAS_REVIEW_DUE_ALERT', 'HAS_HCP_OVERDUE_ALERT', 'HAS_NEW_EMPLOYEE_TRAINING_ALERT', 'SUBSIDIARY_CREATED', 'SUBSIDIARY_LINKED', 'SUBSIDIARY_UNLINKED', 'POLICY_PUSHED', 'INHERITANCE_REVOKED', 'IMPERSONATION_STARTED', 'IMPERSONATION_ENDED', 'PERSONNEL_HE_EXPIRY_ALERT', 'PERSONNEL_AWARENESS_MISSING', 'AUTO_NCR_CREATED', 'DOCUMENT_ACCESSED', 'DOCUMENT_DOWNLOADED', 'DATA_EXPORT', 'AUDIT_BIANNUAL_DUE_ALERT', 'SUPPLIER_CERT_EXPIRY_WARNING', 'PURGE_BATCH', 'PASSWORD_RESET_REQUESTED', 'PASSWORD_RESET_COMPLETED', 'RECALL_FREQUENCY_ALERT', 'SIGNATURE_WORKFLOW_CREATED', 'SIGNATURE_SIGNED', 'SIGNATURE_DECLINED', 'SIGNATURE_WORKFLOW_COMPLETED', 'SIGNATURE_WORKFLOW_VOIDED', 'SIGNATURE_IHCS_SELF_VALIDATED', 'ROLE_ASSIGNMENT_CREATED', 'ROLE_ASSIGNMENT_UPDATED', 'INDUSTRY_CATEGORY_CHANGED', 'PRODUCT_BOM_ADDED', 'PRODUCT_BOM_REMOVED', 'PRODUCT_CERT_LINKED', 'PRODUCT_CERT_UNLINKED', 'PERSONAL_DATA_ANONYMIZED', 'ERASURE_REQUESTED', 'SUPPLIER_REQUEST_SENT', 'SUPPLIER_PORTAL_OPENED', 'SUPPLIER_SUBMISSION_RECEIVED', 'SUPPLIER_SUBMISSION_APPROVED', 'SUPPLIER_SUBMISSION_REJECTED', 'SUPPLIER_REQUEST_EXPIRED');

-- CreateEnum
CREATE TYPE "AuditSeverity" AS ENUM ('INFO', 'WARNING', 'CRITICAL');

-- CreateEnum
CREATE TYPE "AuditType" AS ENUM ('INTERNAL', 'EXTERNAL', 'SUPPLIER', 'JAKIM', 'JAKIM_OFFICIAL', 'SURVEILLANCE', 'RECERTIFICATION', 'FOLLOW_UP', 'UNANNOUNCED', 'PRE_CERTIFICATION');

-- CreateEnum
CREATE TYPE "AuditStatus" AS ENUM ('DRAFT', 'PLANNED', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'REPORT_PENDING', 'CLOSED', 'CANCELLED', 'PENDING_REVIEW');

-- CreateEnum
CREATE TYPE "CertificateType" AS ENUM ('HALAL_PRODUCTION', 'HALAL_PREMISES', 'HALAL_SUPPLY_CHAIN', 'HALAL_RESTAURANT', 'HALAL_SLAUGHTERHOUSE', 'HALAL_LOGISTICS', 'SUPPLIER_CERTIFICATE', 'HALAL_FOOD_PREMISES', 'HALAL_FOOD_PREPARATION', 'HALAL_CONSUMER_GOODS', 'HALAL_FOOD_INGREDIENT', 'HALAL_COSMETICS', 'HALAL_PHARMACEUTICAL');

-- CreateEnum
CREATE TYPE "CertificateStatus" AS ENUM ('DRAFT', 'ACTIVE', 'SUSPENDED', 'REVOKED', 'EXPIRED', 'PENDING_RENEWAL', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "DocumentStatus" AS ENUM ('ACTIVE', 'ARCHIVED', 'EXPIRED', 'OUTDATED');

-- CreateEnum
CREATE TYPE "DocumentType" AS ENUM ('HALAL_CERTIFICATE', 'HAS_MANUAL', 'AUDIT_REPORT', 'TRAINING_CERTIFICATE', 'SUPPLIER_CERTIFICATE', 'LAB_ANALYSIS', 'INGREDIENT_SPEC', 'PRODUCT_SPEC', 'INVOICE', 'CONTRACT', 'PROCEDURE', 'NCR_REPORT', 'CORRECTIVE_ACTION', 'SERTU_RECORD', 'OTHER', 'LABORATORY_ANALYSIS', 'IHCS_PROCEDURE', 'NCR_EVIDENCE', 'SUPPLIER_DOCUMENT', 'HACCP_PLAN', 'TRAINING_RECORD', 'SERTU_CERTIFICATE', 'PRODUCT_SPECIFICATION', 'MSDS', 'IMPORT_PERMIT', 'HALAL_POLICY', 'INTERNAL_MEMO', 'PEST_CONTROL_RECORD');

-- CreateEnum
CREATE TYPE "DocumentCategory" AS ENUM ('CERTIFICATION', 'AUDIT', 'TRAINING', 'SUPPLIER', 'RAW_MATERIAL', 'PRODUCTION', 'TRACEABILITY', 'HYGIENE', 'INFRASTRUCTURE', 'QUALITY_MANAGEMENT', 'AUDIT_COMPLIANCE', 'PERSONNEL_TRAINING', 'LABORATORY', 'REGULATORY', 'INTERNAL_PROCEDURES', 'OTHER');

-- CreateEnum
CREATE TYPE "DocumentApprovalStatus" AS ENUM ('PENDING_REVIEW', 'APPROVED', 'REJECTED', 'DRAFT', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "JakimDocumentClass" AS ENUM ('HALAL_CERTIFICATE', 'HALAL_POLICY', 'HAS_MANUAL', 'IHCS_MANUAL', 'AUDIT_REPORT', 'AUDIT_EVIDENCE', 'TRAINING_CERTIFICATE', 'TRAINING_RECORD', 'SUPPLIER_CERTIFICATE', 'SUPPLIER_DOCUMENT', 'PROCEDURE', 'IHCS_PROCEDURE', 'NCR_REPORT', 'NCR_EVIDENCE', 'SERTU_RECORD', 'SERTU_CERTIFICATE', 'LABORATORY_ANALYSIS', 'HACCP_PLAN', 'HACCP_RECORD', 'PRODUCT_SPECIFICATION', 'INTERNAL_PROCEDURES');

-- CreateEnum
CREATE TYPE "FeedbackType" AS ENUM ('BUG', 'FEATURE', 'UX', 'OTHER');

-- CreateEnum
CREATE TYPE "FeedbackModule" AS ENUM ('DASHBOARD', 'CERTIFICATS', 'AUDITS', 'FOURNISSEURS', 'DOCUMENTS', 'PARAMETRES', 'AUTRE');

-- CreateEnum
CREATE TYPE "FeedbackStatus" AS ENUM ('NEW', 'IN_PROGRESS', 'RESOLVED', 'IGNORED');

-- CreateEnum
CREATE TYPE "NCRSeverity" AS ENUM ('MINOR', 'MAJOR', 'CRITICAL', 'OBSERVATION');

-- CreateEnum
CREATE TYPE "NCRStatus" AS ENUM ('OPEN', 'IN_PROGRESS', 'RESOLVED', 'VERIFIED', 'CLOSED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "OrganizationIndustrySize" AS ENUM ('SMALL_INDUSTRY_IHCS', 'LARGE_INDUSTRY_HAS');

-- CreateEnum
CREATE TYPE "IndustryCategory" AS ENUM ('BESAR', 'SEDERHANA', 'KECIL', 'MIKRO');

-- CreateEnum
CREATE TYPE "ComplianceMode" AS ENUM ('STANDARD', 'STRICT');

-- CreateEnum
CREATE TYPE "MhmsMode" AS ENUM ('HAS', 'IHCS', 'STANDARD', 'STRICT');

-- CreateEnum
CREATE TYPE "HasRating" AS ENUM ('A', 'B', 'C', 'D');

-- CreateEnum
CREATE TYPE "JakimScheme" AS ENUM ('PM01', 'PM02', 'PM03', 'PM04', 'PM05', 'PM06', 'PM07', 'PM08', 'PM09', 'PM10', 'LOG01', 'LOG02', 'LOG03', 'MM', 'KOS', 'FAR', 'BG', 'RS', 'OEM', 'PP');

-- CreateEnum
CREATE TYPE "PricingPlan" AS ENUM ('STARTER', 'PROFESSIONAL', 'ENTERPRISE');

-- CreateEnum
CREATE TYPE "SubscriptionStatus" AS ENUM ('TRIALING', 'ACTIVE', 'PAST_DUE', 'INVOICE_PENDING', 'TRIAL_EXPIRED', 'CANCELED');

-- CreateEnum
CREATE TYPE "BillingMethod" AS ENUM ('CARD', 'INVOICE');

-- CreateEnum
CREATE TYPE "BillingInterval" AS ENUM ('MONTHLY', 'YEARLY');

-- CreateEnum
CREATE TYPE "AuthEmailRequestKind" AS ENUM ('SIGNUP', 'PASSWORD_RECOVERY');

-- CreateEnum
CREATE TYPE "SupplierApprovalStatus" AS ENUM ('DRAFT', 'PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED', 'UNDER_REVIEW');

-- CreateEnum
CREATE TYPE "SupplierType" AS ENUM ('RAW_MATERIAL', 'PACKAGING', 'LOGISTICS', 'SLAUGHTERHOUSE', 'INGREDIENT', 'ADDITIVE', 'CLEANING', 'MAINTENANCE', 'LABORATORY', 'OTHER', 'FLAVORING', 'PROCESSING', 'EQUIPMENT', 'CLEANING_AGENT', 'UTILITIES');

-- CreateEnum
CREATE TYPE "RawMaterialCategory" AS ENUM ('INGREDIENT', 'ADDITIVE', 'PACKAGING', 'CLEANING_AGENT', 'PROCESSING_AID', 'OTHER');

-- CreateEnum
CREATE TYPE "MeasurementUnit" AS ENUM ('KG', 'G', 'L', 'ML', 'UNIT', 'BOX', 'BAG', 'PACK', 'PALLET');

-- CreateEnum
CREATE TYPE "RawMaterialHalalStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'CONDITIONAL', 'EXPIRED', 'UNDER_REVIEW');

-- CreateEnum
CREATE TYPE "RawMaterialRiskLevel" AS ENUM ('VERY_HIGH', 'HIGH', 'MEDIUM', 'LOW');

-- CreateEnum
CREATE TYPE "RawMaterialSource" AS ENUM ('ANIMAL', 'ANIMAL_DERIVED', 'PLANT', 'CHEMICAL', 'NATURAL', 'OTHER');

-- CreateEnum
CREATE TYPE "StockMovementType" AS ENUM ('IN', 'OUT', 'ADJUST', 'TRANSFER', 'RETURN', 'WASTE');

-- CreateEnum
CREATE TYPE "ImportStatus" AS ENUM ('PENDING_REVIEW', 'PROCESSING', 'COMPLETED', 'COMPLETED_WITH_ERRORS', 'FAILED');

-- CreateEnum
CREATE TYPE "StorageLocationType" AS ENUM ('HALAL', 'NON_HALAL', 'DOUBTFUL');

-- CreateEnum
CREATE TYPE "DocumentAcknowledgementStatus" AS ENUM ('PENDING', 'ACKNOWLEDGED', 'OVERDUE');

-- CreateEnum
CREATE TYPE "ProductionStatus" AS ENUM ('IN_PRODUCTION', 'COMPLETED', 'QUARANTINE', 'RELEASED', 'RECALLED', 'DISPOSED');

-- CreateEnum
CREATE TYPE "SnapshotSource" AS ENUM ('CAPTURED', 'BACKFILLED_ESTIMATE');

-- CreateEnum
CREATE TYPE "RecallTriggerType" AS ENUM ('CONTAMINATED_RAW_MATERIAL', 'CONTAMINATED_PRODUCTION_BATCH', 'SUPPLIER_ISSUE', 'QUALITY_DEFECT', 'REGULATORY_REQUIREMENT', 'CUSTOMER_COMPLAINT', 'OTHER');

-- CreateEnum
CREATE TYPE "HasManualStatus" AS ENUM ('DRAFT', 'UNDER_REVIEW', 'APPROVED', 'PUBLISHED', 'OUTDATED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "IhcsManualStatus" AS ENUM ('DRAFT', 'UNDER_REVIEW', 'APPROVED', 'PUBLISHED', 'OUTDATED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "IhcsProcedureKind" AS ENUM ('RAW_MATERIAL_CONTROL', 'HALAL_RISK_CONTROL', 'TRACEABILITY');

-- CreateEnum
CREATE TYPE "HalalPolicyStatus" AS ENUM ('DRAFT', 'ACTIVE', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "IhcRole" AS ENUM ('CHAIRPERSON', 'HALAL_EXECUTIVE', 'PROCUREMENT_REP', 'OPERATIONS_REP', 'MEMBER');

-- CreateEnum
CREATE TYPE "CompetencyLevel" AS ENUM ('BASIC', 'INTERMEDIATE', 'ADVANCED', 'CERTIFIED_AUDITOR');

-- CreateEnum
CREATE TYPE "IhcMemberStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'RESIGNED', 'TERMINATED');

-- CreateEnum
CREATE TYPE "MeetingStatus" AS ENUM ('SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "TrainingType" AS ENUM ('AWARENESS', 'COMPETENCY', 'INTERNAL_AUDIT', 'EXECUTIVE', 'SLAUGHTERING', 'OTHER');

-- CreateEnum
CREATE TYPE "TrainingCategory" AS ENUM ('HALAL_AWARENESS', 'HALAL_COMPETENCY', 'HALAL_AUDIT', 'SHARIAH_FATWA', 'MALAYSIAN_STANDARDS', 'MPPHM', 'MHMS', 'HALAL_LEGISLATION', 'CRITICAL_INGREDIENTS', 'SERTU', 'OTHER_TRAINING');

-- CreateEnum
CREATE TYPE "TrainingStatus" AS ENUM ('PLANNED', 'TRAINING_IN_PROGRESS', 'TRAINING_COMPLETED', 'TRAINING_CANCELLED');

-- CreateEnum
CREATE TYPE "HcpStatus" AS ENUM ('HCP_ACTIVE', 'SUSPENDED', 'HCP_UNDER_REVIEW', 'HCP_ARCHIVED');

-- CreateEnum
CREATE TYPE "HcpCheckResult" AS ENUM ('CONFORMING', 'NON_CONFORMING', 'OBSERVATION');

-- CreateEnum
CREATE TYPE "HasReviewStatus" AS ENUM ('HAS_REVIEW_DRAFT', 'HAS_REVIEW_UNDER_REVIEW', 'HAS_REVIEW_APPROVED', 'HAS_REVIEW_ARCHIVED');

-- CreateEnum
CREATE TYPE "SertuStatus" AS ENUM ('SERTU_IN_PROGRESS', 'SERTU_COMPLETED', 'VERIFIED', 'SERTU_REJECTED', 'SERTU_ARCHIVED');

-- CreateEnum
CREATE TYPE "HelpCategory" AS ENUM ('GETTING_STARTED', 'CERTIFICATES', 'DOCUMENTS', 'AUDITS_NCR', 'SUPPLIERS', 'TRACEABILITY', 'RAW_MATERIALS', 'PERSONNEL_TRAINING', 'HAS_SYSTEM', 'DASHBOARD', 'SETTINGS', 'ALERTS', 'JAKIM_COMPLIANCE', 'TROUBLESHOOTING', 'FAQ', 'CHANGELOG');

-- CreateEnum
CREATE TYPE "TicketCategory" AS ENUM ('BUG_REPORT', 'FEATURE_REQUEST', 'COMPLIANCE_QUESTION', 'ACCOUNT_ISSUE', 'BILLING', 'OTHER');

-- CreateEnum
CREATE TYPE "TicketPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'URGENT');

-- CreateEnum
CREATE TYPE "TicketStatus" AS ENUM ('OPEN', 'IN_PROGRESS', 'WAITING_USER', 'RESOLVED', 'CLOSED');

-- CreateEnum
CREATE TYPE "Department" AS ENUM ('PRODUCTION', 'QUALITY_ASSURANCE', 'PURCHASING', 'LOGISTICS', 'WAREHOUSE', 'R_AND_D', 'KITCHEN', 'MANAGEMENT', 'MAINTENANCE', 'HALAL_MANAGEMENT', 'OTHER');

-- CreateEnum
CREATE TYPE "EmploymentType" AS ENUM ('PERMANENT', 'CONTRACT', 'TEMPORARY', 'INTERN');

-- CreateEnum
CREATE TYPE "PersonnelHalalRole" AS ENUM ('HALAL_EXECUTIVE', 'IHC_CHAIRMAN', 'IHC_MEMBER', 'IHC_SECRETARY', 'HALAL_AUDITOR', 'HALAL_SUPERVISOR', 'NONE');

-- CreateEnum
CREATE TYPE "HalalQualification" AS ENUM ('NONE', 'AWARENESS_BASIC', 'AWARENESS_CERTIFIED', 'COMPETENCY_CERTIFIED', 'HE_CERTIFIED', 'AUDITOR_CERTIFIED');

-- CreateEnum
CREATE TYPE "PersonnelStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'ON_LEAVE', 'TERMINATED');

-- CreateEnum
CREATE TYPE "TrainingPlanStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'UNDER_REVIEW', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "SignatureOrgRole" AS ENUM ('HALAL_EXECUTIVE', 'INTERNAL_HALAL_COMMITTEE', 'QA_MANAGER', 'TOP_MANAGEMENT', 'AUDITOR', 'HALAL_SUPERVISOR');

-- CreateEnum
CREATE TYPE "SignatureDocumentType" AS ENUM ('PERIOD_SUMMARY', 'NCR_CAPA', 'MOCK_RECALL', 'JAKIM_AUDIT_DOSSIER', 'UPSTREAM_TRACEABILITY', 'DOWNSTREAM_TRACEABILITY', 'TRAINING_PLAN');

-- CreateEnum
CREATE TYPE "SignerType" AS ENUM ('INTERNAL_USER', 'EXTERNAL_GUEST');

-- CreateEnum
CREATE TYPE "SignatureStepMode" AS ENUM ('SEQUENTIAL_SINGLE', 'PARALLEL_GROUP');

-- CreateEnum
CREATE TYPE "SignatureWorkflowStatus" AS ENUM ('DRAFT', 'IN_PROGRESS', 'COMPLETED', 'VOIDED');

-- CreateEnum
CREATE TYPE "SignatureStepStatus" AS ENUM ('PENDING', 'ACTIVE', 'SIGNED', 'DECLINED', 'SKIPPED');

-- CreateEnum
CREATE TYPE "SignatureLOA" AS ENUM ('AUTHENTICATED_SESSION', 'EMAIL_OTP_VERIFIED', 'DSA_QUALIFIED');

-- CreateEnum
CREATE TYPE "SignatureMethod" AS ENUM ('APP_ESIGN', 'GUEST_OTP_LINK', 'DSA_DIGITAL');

-- CreateEnum
CREATE TYPE "ProductHalalRollup" AS ENUM ('EMPTY', 'PENDING', 'READY', 'BLOCKED');

-- CreateEnum
CREATE TYPE "RamuanStatus" AS ENUM ('RAMUAN_BAHARU', 'SEDIA_ADA', 'TUKAR_PENGELUAR', 'TAMBAH_PENGELUAR');

-- CreateEnum
CREATE TYPE "SupplierRequestType" AS ENUM ('NEW_CERTIFICATE', 'RENEWAL', 'SUPPORTING_DOCUMENTS', 'CORRECTION');

-- CreateEnum
CREATE TYPE "SupplierRequestStatus" AS ENUM ('SENT', 'OPENED', 'SUBMITTED', 'APPROVED', 'REJECTED', 'EXPIRED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "SubmissionKind" AS ENUM ('HALAL_CERTIFICATE', 'SUPPORTING_DOCUMENTS');

-- CreateEnum
CREATE TYPE "SubmissionStatus" AS ENUM ('PENDING_REVIEW', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "SubmissionFileType" AS ENUM ('HALAL_CERTIFICATE', 'PRODUCT_SPEC', 'INGREDIENT_COMPOSITION', 'PROCESS_FLOWCHART', 'MSDS', 'COA', 'COO', 'IMPORT_PERMIT', 'OTHER');

-- CreateEnum
CREATE TYPE "FileScanStatus" AS ENUM ('PENDING', 'CLEAN', 'INFECTED', 'FAILED');

-- CreateEnum
CREATE TYPE "ImportSource" AS ENUM ('UPLOAD', 'ZIP', 'SPREADSHEET', 'EXISTING_DOCUMENTS', 'EMAIL');

-- CreateEnum
CREATE TYPE "ImportBatchStatus" AS ENUM ('OPEN', 'PROCESSING', 'REVIEW', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "ImportItemStatus" AS ENUM ('QUEUED', 'PROCESSING', 'NEEDS_REVIEW', 'READY', 'CONFIRMED', 'REJECTED', 'DUPLICATE', 'FAILED');

-- CreateEnum
CREATE TYPE "ImportTarget" AS ENUM ('ORG_CERTIFICATE', 'SUPPLIER_CERTIFICATE', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "ExtractionMethod" AS ENUM ('TEXT_TEMPLATE', 'CLIENT_OCR_TEMPLATE', 'LLM', 'SPREADSHEET', 'MANUAL');

-- CreateTable
CREATE TABLE "Invitation" (
    "id" TEXT NOT NULL,
    "email" TEXT,
    "role" "UserRole",
    "status" "InvitationStatus",
    "token" TEXT,
    "expiresAt" TIMESTAMP(3),
    "invitedById" TEXT,
    "organizationId" TEXT,
    "acceptedAt" TIMESTAMP(3),
    "acceptedById" TEXT,
    "personnelId" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "Invitation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OrganizationInvitation" (
    "id" TEXT NOT NULL,
    "email" TEXT,
    "organizationName" TEXT,
    "plan" TEXT,
    "token" TEXT,
    "status" "OrgInviteStatus",
    "expiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "usedAt" TIMESTAMP(3),
    "createdByEmail" TEXT,

    CONSTRAINT "OrganizationInvitation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Audit_checklists" (
    "id" TEXT NOT NULL,
    "auditId" TEXT,
    "templateId" TEXT,
    "categoryName" TEXT,
    "completedAt" TIMESTAMP(3),
    "organizationId" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),
    "archivedAt" TIMESTAMP(3),
    "mhmsClause" TEXT,
    "mhmsRequirement" TEXT,
    "checkCategory" TEXT,
    "severity" "AuditSeverity",
    "evidenceRequired" TEXT,
    "evidenceDescription" TEXT,
    "autoGenerateNcr" BOOLEAN,
    "checkOrder" INTEGER,

    CONSTRAINT "Audit_checklists_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Checklist_items" (
    "id" TEXT NOT NULL,
    "checklistId" TEXT,
    "question" TEXT,
    "requirement" TEXT,
    "category" TEXT,
    "status" "ComplianceStatus",
    "severity" "AuditSeverity",
    "isCritical" BOOLEAN,
    "isCompliant" BOOLEAN,
    "evidence" TEXT,
    "comment" TEXT,
    "mediaUrls" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Checklist_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Checklist_stats" (
    "id" TEXT NOT NULL,
    "checklistId" TEXT,
    "totalItems" INTEGER,
    "compliantItems" INTEGER,
    "nonCompliantItems" INTEGER,
    "observationItems" INTEGER,
    "notApplicableItems" INTEGER,
    "criticalNc" INTEGER,
    "majorNc" INTEGER,
    "minorNc" INTEGER,
    "score" DOUBLE PRECISION,

    CONSTRAINT "Checklist_stats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Audit_logs" (
    "id" TEXT NOT NULL,
    "action" "AuditAction",
    "severity" "AuditSeverity",
    "entityType" TEXT,
    "entityId" TEXT,
    "userId" TEXT,
    "organizationId" TEXT,
    "metadata" TEXT,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Audits" (
    "id" TEXT NOT NULL,
    "auditNumber" TEXT,
    "title" TEXT,
    "type" "AuditType",
    "status" "AuditStatus",
    "scheduledDate" TIMESTAMP(3),
    "completedDate" TIMESTAMP(3),
    "auditorId" TEXT,
    "location" TEXT,
    "scope" TEXT,
    "findings" TEXT,
    "recommendations" TEXT,
    "organizationId" TEXT,
    "supplierId" TEXT,
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "documentUrl" TEXT,
    "userId" TEXT,
    "audited_departments" TEXT,
    "auditSubType" TEXT,
    "mhmsClausesAudited" TEXT,
    "auditorCertNumber" TEXT,
    "auditorQualification" TEXT,
    "plannedDate" TIMESTAMP(3),
    "actualStartDate" TIMESTAMP(3),
    "actualEndDate" TIMESTAMP(3),
    "departments" TEXT,
    "productsCovered" TEXT,
    "auditCycleNumber" INTEGER,
    "auditYear" INTEGER,
    "reportGeneratedAt" TIMESTAMP(3),
    "reportUrl" TEXT,
    "reportSignedById" TEXT,
    "reportSignedAt" TIMESTAMP(3),
    "followUpRequired" TEXT,
    "followUpDueDate" TIMESTAMP(3),
    "followUpAuditId" TEXT,
    "parentAuditId" TEXT,
    "overallScore" DOUBLE PRECISION,
    "conformityRate" DOUBLE PRECISION,
    "objectives" TEXT,
    "auditResult" TEXT,

    CONSTRAINT "Audits_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditReadinessReport" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT,
    "auditId" TEXT,
    "generatedBy" TEXT,
    "auditType" "AuditType",
    "language" TEXT,
    "companyScheme" TEXT,
    "companySize" TEXT,
    "overallScore" DOUBLE PRECISION,
    "scopeScores" TEXT,
    "criticalGaps" TEXT,
    "openNcrCount" TEXT,
    "actionItems" TEXT,
    "reportContent" TEXT,
    "reportUrl" TEXT,
    "validationScore" DOUBLE PRECISION,
    "metadata" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "archivedAt" TIMESTAMP(3),

    CONSTRAINT "AuditReadinessReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Certificates" (
    "id" TEXT NOT NULL,
    "number" TEXT,
    "issuedAt" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3),
    "organizationId" TEXT,
    "documentUrl" TEXT,
    "notes" TEXT,
    "revokedAt" TIMESTAMP(3),
    "revokedReason" TEXT,
    "revoked_by" TEXT,
    "siteAddress" TEXT,
    "siteName" TEXT,
    "suspendedAt" TIMESTAMP(3),
    "suspendedReason" TEXT,
    "suspendedUntil" TEXT,
    "alertSent30Days" TEXT,
    "alertSent7Days" TEXT,
    "alertSent90Days" TEXT,
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "qrCodeUrl" TEXT,
    "renewalOfId" TEXT,
    "scope" TEXT,
    "updatedAt" TIMESTAMP(3),
    "userId" TEXT,
    "validityPeriod" INTEGER,
    "validityDays" INTEGER,
    "type" "CertificateType",
    "status" "CertificateStatus",
    "issuingBody" TEXT,
    "revisedAt" TIMESTAMP(3),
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
    "jakimPortalVerifiedAt" TIMESTAMP(3),
    "renewalFiledAt" TIMESTAMP(3),
    "renewalFilingReference" TEXT,
    "jakimRefNo" TEXT,
    "sphmSerialNumbers" TEXT,
    "manufacturerName" TEXT,
    "lastVerifiedAt" TIMESTAMP(3),
    "verificationSource" TEXT,

    CONSTRAINT "Certificates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Certificate_documents" (
    "id" TEXT NOT NULL,
    "certificateId" TEXT,
    "documentId" TEXT,
    "linkedAt" TIMESTAMP(3),
    "note" TEXT,
    "linkedBy" TEXT,

    CONSTRAINT "Certificate_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CertificateRevision" (
    "id" TEXT NOT NULL,
    "certificateId" TEXT,
    "revision_number" TEXT,
    "revisionReason" TEXT,
    "revisedAt" TIMESTAMP(3),
    "revised_by" TEXT,
    "previous_data" TEXT,
    "changedFields" TEXT,

    CONSTRAINT "CertificateRevision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Documents" (
    "id" TEXT NOT NULL,
    "name" TEXT,
    "description" TEXT,
    "fileUrl" TEXT,
    "fileName" TEXT,
    "fileSize" INTEGER,
    "mimeType" TEXT,
    "uploadedById" TEXT,
    "organizationId" TEXT,
    "expiresAt" TIMESTAMP(3),
    "archivedAt" TIMESTAMP(3),
    "tags" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),
    "filePath" TEXT,
    "deletedAt" TIMESTAMP(3),
    "status" TEXT,
    "lifecycleAnchorAt" TIMESTAMP(3),
    "type" "DocumentType",
    "category" "DocumentCategory",
    "previewUrl" TEXT,
    "version" TEXT,
    "versionNote" TEXT,
    "language" TEXT,
    "confidentialityLevel" TEXT,
    "retentionUntil" TEXT,
    "approvedById" TEXT,
    "approvedAt" TIMESTAMP(3),
    "approvalStatus" "DocumentApprovalStatus",
    "linkedNcrId" TEXT,
    "linkedAuditId" TEXT,
    "jakimDocumentClass" "JakimDocumentClass",
    "isTemplate" BOOLEAN,

    CONSTRAINT "Documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DocumentVersion" (
    "id" TEXT NOT NULL,
    "documentId" TEXT,
    "versionNumber" TEXT,
    "fileUrl" TEXT,
    "filePath" TEXT,
    "fileSize" INTEGER,
    "mimeType" TEXT,
    "uploadedById" TEXT,
    "uploadedAt" TIMESTAMP(3),
    "versionNote" TEXT,
    "previousFileUrl" TEXT,

    CONSTRAINT "DocumentVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Feedbacks" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "type" "FeedbackType",
    "module" "FeedbackModule",
    "mood" TEXT,
    "message" TEXT,
    "rating" TEXT,
    "pageUrl" TEXT,
    "browserInfo" TEXT,
    "screenshotUrl" TEXT,
    "status" "FeedbackStatus",
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "Feedbacks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Ncrs" (
    "id" TEXT NOT NULL,
    "ncrNumber" TEXT,
    "auditId" TEXT,
    "title" TEXT,
    "description" TEXT,
    "severity" "NCRSeverity",
    "status" "NCRStatus",
    "identifiedBy" TEXT,
    "identifiedAt" TIMESTAMP(3),
    "rootCause" TEXT,
    "correctiveAction" TEXT,
    "preventiveAction" TEXT,
    "assignedTo" TEXT,
    "assignedAt" TIMESTAMP(3),
    "assignedById" TEXT,
    "assignmentNote" TEXT,
    "dueDate" TIMESTAMP(3),
    "resolvedAt" TIMESTAMP(3),
    "verifiedBy" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "closedAt" TIMESTAMP(3),
    "evidenceUrl" TEXT,
    "organizationId" TEXT,
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),
    "escalatedAt" TIMESTAMP(3),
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
    "reminderSentAt" TIMESTAMP(3),
    "sertuRecordId" TEXT,
    "titleKey" TEXT,
    "descriptionKey" TEXT,
    "i18nParams" TEXT,

    CONSTRAINT "Ncrs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Organizations" (
    "id" TEXT NOT NULL,
    "name" TEXT,
    "slug" TEXT,
    "address" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),
    "email" TEXT,
    "phone" TEXT,
    "logoUrl" TEXT,
    "country" TEXT,
    "halalExecutiveId" TEXT,
    "industry" TEXT,
    "siteCount" INTEGER,
    "industry_size" "OrganizationIndustrySize",
    "industryCategory" "IndustryCategory",
    "compliance_mode" "ComplianceMode",
    "custom_permissions" TEXT,
    "mhmsMode" "MhmsMode",
    "hasRating" "HasRating",
    "lastHasReviewDate" TIMESTAMP(3),
    "ihcMeetingFrequency" INTEGER,
    "jakimScheme" "JakimScheme",
    "brandEstablishmentCount" INTEGER,
    "kitchenCount" INTEGER,
    "annualRevenue" DOUBLE PRECISION,
    "slaughterPoultryCount" INTEGER,
    "slaughterSmallRuminantCount" INTEGER,
    "slaughterLargeRuminantCount" INTEGER,
    "parentOrganizationId" TEXT,
    "isHeadquarters" BOOLEAN,
    "supplierPortalEnabled" BOOLEAN,
    "supplierPortalSettings" TEXT,
    "active_certificate_count" INTEGER,
    "pricingPlan" "PricingPlan",
    "planStartedAt" TIMESTAMP(3),
    "planExpiresAt" TIMESTAMP(3),
    "isEarlyAccess" BOOLEAN,
    "isDemo" BOOLEAN,
    "maxUsers" INTEGER,
    "maxSites" INTEGER,
    "planConfirmedAt" TIMESTAMP(3),
    "billingEmail" TEXT,
    "billingCycle" TEXT,
    "lockedRate" INTEGER,
    "lockedDiscountPct" INTEGER,
    "lastComplianceScore" DOUBLE PRECISION,
    "registrationNumber" TEXT,
    "llmOnboardingUntil" TIMESTAMP(3),
    "llmBonusCredit" DOUBLE PRECISION,

    CONSTRAINT "Organizations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Subscription" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT,
    "plan" "PricingPlan",
    "status" "SubscriptionStatus",
    "billingMethod" "BillingMethod",
    "billingInterval" "BillingInterval",
    "trialEndsAt" TIMESTAMP(3),
    "trialEndingNotifiedAt" TIMESTAMP(3),
    "suspensionNotifiedAt" TIMESTAMP(3),
    "closureNotifiedAt" TIMESTAMP(3),
    "currentPeriodEnd" TEXT,
    "cancelAtPeriodEnd" TEXT,
    "stripeCustomerId" TEXT,
    "stripeSubscriptionId" TEXT,
    "invoiceRef" TEXT,
    "invoiceRequestedAt" TIMESTAMP(3),
    "requestedPlan" "PricingPlan",
    "preInvoiceStatus" TEXT,
    "preInvoiceBillingMethod" "BillingMethod",
    "preInvoiceBillingInterval" "BillingInterval",
    "invoicePendingAlertedAt" TIMESTAMP(3),
    "invoiceGraceRemindedAt" TIMESTAMP(3),
    "signupPlan" "PricingPlan",
    "signupInterval" TEXT,
    "activatedByUserId" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "Subscription_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StripeWebhookEvent" (
    "id" TEXT NOT NULL,
    "type" TEXT,
    "processedAt" TIMESTAMP(3),
    "payload" TEXT,

    CONSTRAINT "StripeWebhookEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuthEmailRequest" (
    "id" TEXT NOT NULL,
    "kind" "AuthEmailRequestKind",
    "email" TEXT,
    "tokenHash" TEXT,
    "userId" TEXT,
    "language" TEXT,
    "expiresAt" TIMESTAMP(3),
    "consumedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "ipHash" TEXT,
    "sourcePath" TEXT,
    "sourceCta" TEXT,
    "intendedPlan" TEXT,
    "intendedInterval" TEXT,

    CONSTRAINT "AuthEmailRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CronRun" (
    "id" TEXT NOT NULL,
    "cronName" TEXT,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "success" TEXT,
    "itemsProcessed" INTEGER,
    "errorCount" INTEGER,
    "errorSample" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CronRun_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StoragePurgeQueue" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT,
    "objectPath" TEXT,
    "source" TEXT,
    "attempts" INTEGER,
    "lastAttemptAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StoragePurgeQueue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PolicyInheritance" (
    "id" TEXT NOT NULL,
    "sourceOrgId" TEXT,
    "targetOrgId" TEXT,
    "entityType" TEXT,
    "entityId" TEXT,
    "inheritedAt" TIMESTAMP(3),
    "inheritedById" TEXT,
    "revokedAt" TIMESTAMP(3),
    "revokedById" TEXT,

    CONSTRAINT "PolicyInheritance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Suppliers" (
    "id" TEXT NOT NULL,
    "name" TEXT,
    "code" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "address" TEXT,
    "city" TEXT,
    "country" TEXT,
    "rating" DOUBLE PRECISION,
    "approvalStatus" "SupplierApprovalStatus",
    "approvalDate" TIMESTAMP(3),
    "approvedBy" TEXT,
    "approvalRevokedAt" TIMESTAMP(3),
    "approvalRevokedBy" TEXT,
    "contactName" TEXT,
    "contactEmail" TEXT,
    "contactPhone" TEXT,
    "preferredLocale" TEXT,
    "notes" TEXT,
    "organizationId" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),
    "createdBy" TEXT,
    "halalCertified" BOOLEAN,
    "halalCertificationRequired" BOOLEAN,
    "type" "SupplierType",
    "approved_ingredients" TEXT,
    "risk_score" DOUBLE PRECISION,
    "risk_score_calculated_at" TEXT,
    "archivedAt" TIMESTAMP(3),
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
    "myeHalalVerifiedAt" TIMESTAMP(3),
    "productsCovered" TEXT,
    "performanceScore" DOUBLE PRECISION,
    "performanceData" TEXT,
    "evaluationFrequency" TEXT,
    "nextEvaluationDate" TIMESTAMP(3),
    "lastEvaluationDate" TIMESTAMP(3),
    "isInherited" BOOLEAN,
    "inheritedFromOrgId" TEXT,

    CONSTRAINT "Suppliers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReceiptInspection" (
    "id" TEXT NOT NULL,
    "supplierId" TEXT,
    "organizationId" TEXT,
    "inspectionDate" TIMESTAMP(3),
    "inspectedById" TEXT,
    "batchReference" TEXT,
    "deliveryNoteRef" TEXT,
    "productName" TEXT,
    "quantityReceived" DOUBLE PRECISION,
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
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "ReceiptInspection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupplierEvaluation" (
    "id" TEXT NOT NULL,
    "supplierId" TEXT,
    "organizationId" TEXT,
    "evaluationDate" TIMESTAMP(3),
    "evaluatedById" TEXT,
    "evaluationPeriod" TEXT,
    "halalCertScore" DOUBLE PRECISION,
    "ncrScore" DOUBLE PRECISION,
    "responseTimeScore" DOUBLE PRECISION,
    "documentScore" DOUBLE PRECISION,
    "deliveryScore" DOUBLE PRECISION,
    "totalScore" DOUBLE PRECISION,
    "grade" TEXT,
    "evaluationResult" TEXT,
    "validUntil" TEXT,
    "comments" TEXT,
    "actionRequired" TEXT,
    "nextEvaluationDate" TIMESTAMP(3),
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "SupplierEvaluation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Users" (
    "id" TEXT NOT NULL,
    "email" TEXT,
    "name" TEXT,
    "organizationId" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),
    "isActive" BOOLEAN,
    "role" "UserRole",
    "deletedAt" TIMESTAMP(3),
    "firstName" TEXT,
    "preferences" TEXT,
    "halal_executive_designated_at" TEXT,
    "halal_executive_designated_by_id" TEXT,
    "isHalalExecutive" BOOLEAN,
    "department" TEXT,
    "anonymizedAt" TIMESTAMP(3),
    "erasureRequestedAt" TIMESTAMP(3),

    CONSTRAINT "Users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RawMaterial" (
    "id" TEXT NOT NULL,
    "name" TEXT,
    "sku" TEXT,
    "description" TEXT,
    "category" "RawMaterialCategory",
    "unit" "MeasurementUnit",
    "currentStock" DOUBLE PRECISION,
    "minStockThreshold" DOUBLE PRECISION,
    "reorderPoint" DOUBLE PRECISION,
    "isHalalCompliant" BOOLEAN,
    "halalStatus" "RawMaterialHalalStatus",
    "isCritical" BOOLEAN,
    "riskLevel" "RawMaterialRiskLevel",
    "halalCertExpiresAt" TIMESTAMP(3),
    "supplierId" TEXT,
    "organizationId" TEXT,
    "createdById" TEXT,
    "lastValidatedById" TEXT,
    "lastValidatedAt" TIMESTAMP(3),
    "archivedAt" TIMESTAMP(3),
    "archivedById" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),
    "certificateId" TEXT,
    "defaultStorageLocationId" TEXT,
    "storageLocation" TEXT,
    "claimedSupplierName" TEXT,
    "claimedCertNumber" TEXT,
    "source" "RawMaterialSource",
    "processedByThirdParty" BOOLEAN,
    "isInherited" BOOLEAN,
    "inheritedFromOrgId" TEXT,

    CONSTRAINT "RawMaterial_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StockMovement" (
    "id" TEXT NOT NULL,
    "type" "StockMovementType",
    "quantity" DOUBLE PRECISION,
    "unitPrice" DOUBLE PRECISION,
    "totalValue" DOUBLE PRECISION,
    "batchNumber" TEXT,
    "expiryDate" TIMESTAMP(3),
    "reason" TEXT,
    "reference" TEXT,
    "notes" TEXT,
    "rawMaterialId" TEXT,
    "supplierId" TEXT,
    "organizationId" TEXT,
    "performedById" TEXT,
    "validatedById" TEXT,
    "validatedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "currency" TEXT,
    "destinationLocationId" TEXT,

    CONSTRAINT "StockMovement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InventoryLayer" (
    "id" TEXT NOT NULL,
    "rawMaterialId" TEXT,
    "organizationId" TEXT,
    "quantityInitial" DOUBLE PRECISION,
    "quantityRemaining" DOUBLE PRECISION,
    "unitPrice" DOUBLE PRECISION,
    "currency" TEXT,
    "sourceMovementId" TEXT,
    "priceMissing" BOOLEAN,
    "isReconciliation" BOOLEAN,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "exhaustedAt" TIMESTAMP(3),

    CONSTRAINT "InventoryLayer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RawMaterialImport" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT,
    "uploadedById" TEXT,
    "sourceFilename" TEXT,
    "fileUrl" TEXT,
    "sourceProofMissing" BOOLEAN,
    "status" "ImportStatus",
    "columnMapping" TEXT,
    "totalRows" TEXT,
    "importedRows" TEXT,
    "skippedRows" TEXT,
    "errorReport" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "RawMaterialImport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Storage_locations" (
    "id" TEXT NOT NULL,
    "name" TEXT,
    "type" "StorageLocationType",
    "organizationId" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),
    "archivedAt" TIMESTAMP(3),

    CONSTRAINT "Storage_locations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditBiannualTracking" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT,
    "year" INTEGER,
    "audit1Id" TEXT,
    "audit1Date" TIMESTAMP(3),
    "audit1Status" TEXT,
    "audit2Id" TEXT,
    "audit2Date" TIMESTAMP(3),
    "audit2Status" TEXT,
    "isCompliant" BOOLEAN,
    "complianceNote" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "AuditBiannualTracking_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Document_acknowledgements" (
    "id" TEXT NOT NULL,
    "document_id" TEXT,
    "user_id" TEXT,
    "status" "DocumentAcknowledgementStatus",
    "due_date" TEXT,
    "blocking" TEXT,
    "acknowledged_at" TEXT,
    "created_at" TEXT,

    CONSTRAINT "Document_acknowledgements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductionBatch" (
    "id" TEXT NOT NULL,
    "batchNumber" TEXT,
    "productName" TEXT,
    "productSku" TEXT,
    "productionDate" TIMESTAMP(3),
    "expiryDate" TIMESTAMP(3),
    "quantity" DOUBLE PRECISION,
    "unit" "MeasurementUnit",
    "status" "ProductionStatus",
    "notes" TEXT,
    "organizationId" TEXT,
    "createdById" TEXT,
    "releasedById" TEXT,
    "releasedAt" TIMESTAMP(3),
    "quarantinedById" TEXT,
    "quarantineReason" TEXT,
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "ProductionBatch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RawMaterialUsage" (
    "id" TEXT NOT NULL,
    "productionBatchId" TEXT,
    "rawMaterialId" TEXT,
    "stockMovementId" TEXT,
    "quantityUsed" DOUBLE PRECISION,
    "unit" "MeasurementUnit",
    "batchNumber" TEXT,
    "usedAt" TIMESTAMP(3),
    "notes" TEXT,
    "organizationId" TEXT,
    "halalStatusAtUsage" TEXT,
    "certIdAtUsage" TEXT,
    "certStatusAtUsage" TEXT,
    "certExpiresAtSnapshot" TEXT,
    "supplierStatusAtUsage" TEXT,
    "snapshotSource" "SnapshotSource",

    CONSTRAINT "RawMaterialUsage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BatchDistribution" (
    "id" TEXT NOT NULL,
    "productionBatchId" TEXT,
    "clientName" TEXT,
    "clientCode" TEXT,
    "clientEmail" TEXT,
    "clientPhone" TEXT,
    "clientAddress" TEXT,
    "quantityDistributed" DOUBLE PRECISION,
    "unit" "MeasurementUnit",
    "distributionDate" TIMESTAMP(3),
    "invoiceNumber" TEXT,
    "deliveryNoteNumber" TEXT,
    "notes" TEXT,
    "organizationId" TEXT,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BatchDistribution_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RecallSimulation" (
    "id" TEXT NOT NULL,
    "simulationNumber" TEXT,
    "triggerType" "RecallTriggerType",
    "triggerEntityId" TEXT,
    "triggerEntityType" TEXT,
    "reason" TEXT,
    "simulatedAt" TIMESTAMP(3),
    "simulatedById" TEXT,
    "executionTimeMs" DOUBLE PRECISION,
    "affectedBatchesCount" TEXT,
    "affectedClientsCount" TEXT,
    "totalQuantityAffected" TEXT,
    "results" TEXT,
    "organizationId" TEXT,
    "ncrId" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RecallSimulation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HasManual" (
    "id" TEXT NOT NULL,
    "version" TEXT,
    "status" "HasManualStatus",
    "title" TEXT,
    "companyProfile" TEXT,
    "objectiveAndScope" TEXT,
    "effectiveDate" TIMESTAMP(3),
    "reviewDate" TIMESTAMP(3),
    "preparedById" TEXT,
    "verifiedById" TEXT,
    "approvedById" TEXT,
    "approvedAt" TIMESTAMP(3),
    "documentUrl" TEXT,
    "notes" TEXT,
    "organizationId" TEXT,
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "HasManual_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IhcsManual" (
    "id" TEXT NOT NULL,
    "version" TEXT,
    "status" "HasManualStatus",
    "title" TEXT,
    "companyProfile" TEXT,
    "objectiveAndScope" TEXT,
    "effectiveDate" TIMESTAMP(3),
    "reviewDate" TIMESTAMP(3),
    "preparedById" TEXT,
    "verifiedById" TEXT,
    "approvedById" TEXT,
    "approvedAt" TIMESTAMP(3),
    "documentUrl" TEXT,
    "notes" TEXT,
    "organizationId" TEXT,
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "IhcsManual_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IhcsProcedure" (
    "id" TEXT NOT NULL,
    "kind" TEXT,
    "version" TEXT,
    "status" "HasManualStatus",
    "title" TEXT,
    "content" TEXT,
    "effectiveDate" TIMESTAMP(3),
    "reviewDate" TIMESTAMP(3),
    "preparedById" TEXT,
    "verifiedById" TEXT,
    "approvedById" TEXT,
    "approvedAt" TIMESTAMP(3),
    "documentUrl" TEXT,
    "notes" TEXT,
    "organizationId" TEXT,
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "IhcsProcedure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HalalPolicy" (
    "id" TEXT NOT NULL,
    "version" TEXT,
    "status" "HasManualStatus",
    "content" TEXT,
    "signedById" TEXT,
    "signedAt" TIMESTAMP(3),
    "createdById" TEXT,
    "effectiveDate" TIMESTAMP(3),
    "title" TEXT,
    "displayedAt" TIMESTAMP(3),
    "disseminationNote" TEXT,
    "documentUrl" TEXT,
    "organizationId" TEXT,
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "HalalPolicy_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HalalCommitteeMember" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "role" TEXT,
    "designation" TEXT,
    "department" TEXT,
    "appointmentDate" TIMESTAMP(3),
    "appointmentLetterUrl" TEXT,
    "isMuslim" BOOLEAN,
    "isPermanentEmployee" BOOLEAN,
    "competencyLevel" TEXT,
    "status" TEXT,
    "endDate" TIMESTAMP(3),
    "endReason" TEXT,
    "organizationId" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "HalalCommitteeMember_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommitteeMeeting" (
    "id" TEXT NOT NULL,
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
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "CommitteeMeeting_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HalalTraining" (
    "id" TEXT NOT NULL,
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
    "expiresAt" TIMESTAMP(3),
    "location" TEXT,
    "materialUrl" TEXT,
    "certificateUrl" TEXT,
    "status" TEXT,
    "organizationId" TEXT,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "HalalTraining_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrainingRecord" (
    "id" TEXT NOT NULL,
    "trainingId" TEXT,
    "userId" TEXT,
    "attended" BOOLEAN,
    "assessmentScore" DOUBLE PRECISION,
    "assessmentPassed" TEXT,
    "certificateUrl" TEXT,
    "certificateExpiry" TEXT,
    "notes" TEXT,
    "organizationId" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "personnelId" TEXT,

    CONSTRAINT "TrainingRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HalalControlPoint" (
    "id" TEXT NOT NULL,
    "name" TEXT,
    "code" TEXT,
    "processStage" TEXT,
    "halalRisk" TEXT,
    "controlMechanism" TEXT,
    "controlFrequency" TEXT,
    "responsibleRole" TEXT,
    "correctiveAction" TEXT,
    "monitoringStatus" TEXT,
    "lastCheckedAt" TIMESTAMP(3),
    "lastCheckedById" TEXT,
    "nextCheckDue" TEXT,
    "organizationId" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "HalalControlPoint_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HcpMonitoringLog" (
    "id" TEXT NOT NULL,
    "hcpId" TEXT,
    "checkedAt" TIMESTAMP(3),
    "checkedById" TEXT,
    "result" TEXT,
    "findings" TEXT,
    "correctiveAction" TEXT,
    "evidenceUrl" TEXT,
    "ncrId" TEXT,
    "organizationId" TEXT,

    CONSTRAINT "HcpMonitoringLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HasReview" (
    "id" TEXT NOT NULL,
    "reviewNumber" TEXT,
    "reviewDate" TIMESTAMP(3),
    "conductedById" TEXT,
    "hasEffectiveness" BOOLEAN,
    "ihcEffectiveness" TEXT,
    "findings" TEXT,
    "recommendations" TEXT,
    "approvedById" TEXT,
    "approvedAt" TIMESTAMP(3),
    "status" TEXT,
    "reportUrl" TEXT,
    "organizationId" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "HasReview_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SertuRecord" (
    "id" TEXT NOT NULL,
    "incidentDate" TIMESTAMP(3),
    "contaminationType" TEXT,
    "affectedArea" TEXT,
    "sertuDate" TIMESTAMP(3),
    "washCount" TEXT,
    "soilUsedOnWash" TEXT,
    "performedById" TEXT,
    "supervisedById" TEXT,
    "witnessedById" TEXT,
    "verifiedById" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "status" TEXT,
    "evidenceUrls" TEXT,
    "notes" TEXT,
    "reportUrl" TEXT,
    "organizationId" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "SertuRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Help_articles" (
    "id" TEXT NOT NULL,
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
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "Help_articles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Help_article_feedback" (
    "id" TEXT NOT NULL,
    "articleId" TEXT,
    "userId" TEXT,
    "helpful" TEXT,
    "comment" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Help_article_feedback_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User_onboardings" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "completedSteps" TEXT,
    "dismissed" BOOLEAN,
    "lastChangelogReadAt" TIMESTAMP(3),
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
    "phase1CompletedAt" TIMESTAMP(3),
    "fullyCompletedAt" TIMESTAMP(3),
    "dismissedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "User_onboardings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Support_tickets" (
    "id" TEXT NOT NULL,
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
    "resolvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "Support_tickets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Personnel" (
    "id" TEXT NOT NULL,
    "employeeId" TEXT,
    "fullName" TEXT,
    "email" TEXT,
    "department" TEXT,
    "position" TEXT,
    "employmentType" TEXT,
    "startDate" TIMESTAMP(3),
    "endDate" TIMESTAMP(3),
    "isMuslim" BOOLEAN,
    "isMalaysianCitizen" BOOLEAN,
    "isSlaughterer" BOOLEAN,
    "isHalalInspector" BOOLEAN,
    "tauliahNumber" TEXT,
    "tauliahExpiresAt" TIMESTAMP(3),
    "halalRole" TEXT,
    "halalQualification" TEXT,
    "heExpiresAt" TIMESTAMP(3),
    "heCertificateNumber" TEXT,
    "status" TEXT,
    "photoUrl" TEXT,
    "notes" TEXT,
    "organizationId" TEXT,
    "userId" TEXT,
    "createdById" TEXT,
    "deletedAt" TIMESTAMP(3),
    "anonymizedAt" TIMESTAMP(3),
    "erasureRequestedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "Personnel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrainingPlan" (
    "id" TEXT NOT NULL,
    "year" INTEGER,
    "title" TEXT,
    "status" TEXT,
    "approvedBy" TEXT,
    "approvedAt" TIMESTAMP(3),
    "version" TEXT,
    "notes" TEXT,
    "organizationId" TEXT,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "TrainingPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrainingPlanItem" (
    "id" TEXT NOT NULL,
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
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TrainingPlanItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PersonnelDocument" (
    "id" TEXT NOT NULL,
    "personnelId" TEXT,
    "documentId" TEXT,
    "organizationId" TEXT,
    "linkedAt" TIMESTAMP(3),
    "linkedById" TEXT,

    CONSTRAINT "PersonnelDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OrganizationRoleAssignment" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT,
    "role" TEXT,
    "primaryUserId" TEXT,
    "deputyUserId" TEXT,
    "effectiveFrom" TEXT,
    "effectiveTo" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "createdById" TEXT,

    CONSTRAINT "OrganizationRoleAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SignatureWorkflowTemplate" (
    "id" TEXT NOT NULL,
    "documentType" TEXT,
    "regime" "MhmsMode",
    "isActive" BOOLEAN,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "SignatureWorkflowTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SignatureStepTemplate" (
    "id" TEXT NOT NULL,
    "templateId" TEXT,
    "order" INTEGER,
    "requiredRole" TEXT,
    "signerType" TEXT,
    "mode" TEXT,
    "quorum" INTEGER,
    "required" BOOLEAN,
    "slaDays" INTEGER,

    CONSTRAINT "SignatureStepTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DocumentSignatureWorkflow" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT,
    "documentType" TEXT,
    "documentId" TEXT,
    "frozenPdfBlobRef" TEXT,
    "documentHash" TEXT,
    "documentVersion" TEXT,
    "status" TEXT,
    "currentStepOrder" TEXT,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "voidReason" TEXT,
    "verificationId" TEXT,
    "regime" "MhmsMode",
    "frozenSignedPdfBlobRef" TEXT,
    "signedDocumentHash" TEXT,
    "documentLocale" TEXT,

    CONSTRAINT "DocumentSignatureWorkflow_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SignatureStep" (
    "id" TEXT NOT NULL,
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
    "signedCount" TEXT,

    CONSTRAINT "SignatureStep_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SignatureEvent" (
    "id" TEXT NOT NULL,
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
    "selfValidated" TEXT,

    CONSTRAINT "SignatureEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Product" (
    "id" TEXT NOT NULL,
    "name" TEXT,
    "code" TEXT,
    "description" TEXT,
    "organizationId" TEXT,
    "halalRollup" TEXT,
    "archivedAt" TIMESTAMP(3),
    "archivedById" TEXT,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductRawMaterial" (
    "id" TEXT NOT NULL,
    "productId" TEXT,
    "rawMaterialId" TEXT,
    "ramuanStatus" TEXT,
    "organizationId" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProductRawMaterial_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CertificateProduct" (
    "id" TEXT NOT NULL,
    "certificateId" TEXT,
    "productId" TEXT,
    "organizationId" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CertificateProduct_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ComplianceScoreSnapshot" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT,
    "capturedFor" TEXT,
    "score" INTEGER,
    "rawScore" TEXT,
    "grade" TEXT,
    "cappedBy" TEXT,
    "pillars" TEXT,
    "snapshotSource" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ComplianceScoreSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupplierDocumentRequest" (
    "id" TEXT NOT NULL,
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
    "dueDate" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3),
    "sentAt" TIMESTAMP(3),
    "firstOpenedAt" TIMESTAMP(3),
    "submittedAt" TIMESTAMP(3),
    "closedAt" TIMESTAMP(3),
    "reminderCount" TEXT,
    "lastReminderAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "SupplierDocumentRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupplierRequestRawMaterial" (
    "requestId" TEXT NOT NULL,
    "rawMaterialId" TEXT NOT NULL,

    CONSTRAINT "SupplierRequestRawMaterial_pkey" PRIMARY KEY ("requestId","rawMaterialId")
);

-- CreateTable
CREATE TABLE "SupplierPortalToken" (
    "id" TEXT NOT NULL,
    "requestId" TEXT,
    "tokenHash" TEXT,
    "expiresAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),
    "lastUsedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SupplierPortalToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupplierSubmission" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT,
    "requestId" TEXT,
    "kind" TEXT,
    "status" TEXT,
    "certificateNumber" TEXT,
    "issuingBodyId" TEXT,
    "issuingBodyFreeText" TEXT,
    "issuedAt" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3),
    "coveredRawMaterialIds" TEXT,
    "originalManufacturer" TEXT,
    "submitterName" TEXT,
    "submitterEmail" TEXT,
    "declarationAcceptedAt" TIMESTAMP(3),
    "ipHash" TEXT,
    "userAgent" TEXT,
    "rejectionReason" TEXT,
    "reviewedById" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "createdCertificateId" TEXT,
    "warnings" TEXT,
    "feedbackScore" TEXT,
    "feedbackAt" TIMESTAMP(3),
    "extractionModelVersion" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "SupplierSubmission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupplierSubmissionFile" (
    "id" TEXT NOT NULL,
    "submissionId" TEXT,
    "storagePath" TEXT,
    "fileType" TEXT,
    "mimeType" TEXT,
    "sizeBytes" INTEGER,
    "sha256" TEXT,
    "scanStatus" TEXT,
    "documentId" TEXT,
    "purgedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SupplierSubmissionFile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HalalCertificationBody" (
    "id" TEXT NOT NULL,
    "name" TEXT,
    "acronym" TEXT,
    "country" TEXT,
    "aliases" TEXT,
    "recognizedByJakim" TEXT,
    "scopes" TEXT,
    "sourceUrl" TEXT,
    "lastVerifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "HalalCertificationBody_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ImportBatch" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT,
    "source" "RawMaterialSource",
    "status" "ImportStatus",
    "createdById" TEXT,
    "inboundEmailId" TEXT,
    "label" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "ImportBatch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ImportItem" (
    "id" TEXT NOT NULL,
    "batchId" TEXT,
    "organizationId" TEXT,
    "status" "ImportItemStatus",
    "storagePath" TEXT,
    "sourceDocumentId" TEXT,
    "spreadsheetRow" INTEGER,
    "fileHash" TEXT,
    "mimeType" TEXT,
    "pageFrom" INTEGER,
    "pageTo" INTEGER,
    "target" "ImportTarget",
    "method" "ExtractionMethod",
    "templateId" TEXT,
    "extractedData" TEXT,
    "fieldConfidence" TEXT,
    "fieldProvenance" TEXT,
    "warnings" TEXT,
    "matchedSupplierId" TEXT,
    "matchCandidates" TEXT,
    "createdCertificateId" TEXT,
    "confirmedById" TEXT,
    "confirmedAt" TIMESTAMP(3),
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
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "ImportItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExtractionUsage" (
    "organizationId" TEXT NOT NULL,
    "month" INTEGER NOT NULL,
    "llmDocs" INTEGER,
    "tokensIn" INTEGER,
    "tokensOut" INTEGER,

    CONSTRAINT "ExtractionUsage_pkey" PRIMARY KEY ("organizationId","month")
);

-- CreateTable
CREATE TABLE "InboundAddress" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT,
    "localPart" TEXT,
    "allowedSenders" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "rotatedAt" TIMESTAMP(3),

    CONSTRAINT "InboundAddress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TemplateMissLog" (
    "id" TEXT NOT NULL,
    "issuerLabel" TEXT,
    "country" TEXT,
    "count" INTEGER,
    "lastSeenAt" TIMESTAMP(3),

    CONSTRAINT "TemplateMissLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AzkarAiEvaluationEventV1" (
    "id" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "fixture" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "elapsedMs" INTEGER NOT NULL,
    "promptTokens" INTEGER,
    "completionTokens" INTEGER,
    "createdAt" TEXT NOT NULL,

    CONSTRAINT "AzkarAiEvaluationEventV1_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AzkarAiQuotaV1" (
    "bucket" TEXT NOT NULL,
    "window" INTEGER NOT NULL,
    "amount" INTEGER NOT NULL,

    CONSTRAINT "AzkarAiQuotaV1_pkey" PRIMARY KEY ("bucket","window")
);

-- CreateTable
CREATE TABLE "AzkarAiUsage" (
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "minute" INTEGER NOT NULL,
    "count" INTEGER NOT NULL,

    CONSTRAINT "AzkarAiUsage_pkey" PRIMARY KEY ("organizationId","userId","minute")
);

-- CreateTable
CREATE TABLE "AzkarAuthLimit" (
    "key" TEXT NOT NULL,
    "bucket" BIGINT NOT NULL,
    "count" INTEGER NOT NULL,

    CONSTRAINT "AzkarAuthLimit_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "AzkarClauseReview" (
    "id" TEXT NOT NULL,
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
    "createdAt" TEXT NOT NULL,

    CONSTRAINT "AzkarClauseReview_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AzkarControlledDocument" (
    "id" TEXT NOT NULL,
    "org" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "reviewerId" TEXT NOT NULL,
    "scope" TEXT NOT NULL,
    "templateId" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "revision" INTEGER NOT NULL,
    "version" INTEGER NOT NULL,
    "payload" TEXT NOT NULL,
    "updatedAt" TEXT NOT NULL,

    CONSTRAINT "AzkarControlledDocument_pkey" PRIMARY KEY ("id")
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

    CONSTRAINT "AzkarControlledDocumentVersion_pkey" PRIMARY KEY ("docId","version")
);

-- CreateTable
CREATE TABLE "AzkarConversation" (
    "id" TEXT NOT NULL,
    "org" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "createdAt" TEXT NOT NULL,
    "updatedAt" TEXT NOT NULL,
    "expiresAt" TEXT NOT NULL,
    "revision" INTEGER NOT NULL,

    CONSTRAINT "AzkarConversation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AzkarConversationTurn" (
    "id" TEXT NOT NULL,
    "threadId" TEXT NOT NULL,
    "org" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "persona" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "result" TEXT NOT NULL,
    "createdAt" TEXT NOT NULL,
    "sequence" INTEGER NOT NULL,

    CONSTRAINT "AzkarConversationTurn_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AzkarCourseExam" (
    "id" TEXT NOT NULL,
    "org" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "sha256" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "passed" INTEGER NOT NULL,
    "result" TEXT NOT NULL,
    "createdAt" TEXT NOT NULL,

    CONSTRAINT "AzkarCourseExam_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AzkarCoursePractical" (
    "id" TEXT NOT NULL,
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
    "updatedAt" TEXT NOT NULL,

    CONSTRAINT "AzkarCoursePractical_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AzkarCredential" (
    "userId" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "updatedAt" TEXT NOT NULL,

    CONSTRAINT "AzkarCredential_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "AzkarEvidenceReview" (
    "id" TEXT NOT NULL,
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
    "updatedAt" TEXT NOT NULL,

    CONSTRAINT "AzkarEvidenceReview_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AzkarEvidenceReviewEvent" (
    "id" TEXT NOT NULL,
    "org" TEXT NOT NULL,
    "reviewId" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "requirementId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "note" TEXT NOT NULL,
    "createdAt" TEXT NOT NULL,

    CONSTRAINT "AzkarEvidenceReviewEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AzkarInstitutionalProfile" (
    "organizationId" TEXT NOT NULL,
    "operatingCountry" TEXT NOT NULL,
    "targetMarket" TEXT NOT NULL,
    "pathway" TEXT NOT NULL,
    "recordedAt" TEXT NOT NULL,

    CONSTRAINT "AzkarInstitutionalProfile_pkey" PRIMARY KEY ("organizationId")
);

-- CreateTable
CREATE TABLE "AzkarLearningProgress" (
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "unitId" TEXT NOT NULL,
    "completedAt" TEXT NOT NULL,

    CONSTRAINT "AzkarLearningProgress_pkey" PRIMARY KEY ("organizationId","userId","courseId","unitId")
);

-- CreateTable
CREATE TABLE "AzkarNotificationRead" (
    "org" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "readAt" TEXT NOT NULL,

    CONSTRAINT "AzkarNotificationRead_pkey" PRIMARY KEY ("org","userId","id")
);

-- CreateTable
CREATE TABLE "AzkarPersonalRecurrence" (
    "taskId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "cadence" TEXT NOT NULL,
    "anchorDay" INTEGER NOT NULL,
    "nextTaskId" TEXT,

    CONSTRAINT "AzkarPersonalRecurrence_pkey" PRIMARY KEY ("taskId")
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

    CONSTRAINT "AzkarPracticePreview_pkey" PRIMARY KEY ("org","userId","attemptId")
);

-- CreateTable
CREATE TABLE "AzkarPublicLookupUsage" (
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "minute" INTEGER NOT NULL,
    "count" INTEGER NOT NULL,

    CONSTRAINT "AzkarPublicLookupUsage_pkey" PRIMARY KEY ("organizationId","userId","minute")
);

-- CreateTable
CREATE TABLE "AzkarPublicProviderUsage" (
    "provider" TEXT NOT NULL,
    "minute" INTEGER NOT NULL,
    "count" INTEGER NOT NULL,

    CONSTRAINT "AzkarPublicProviderUsage_pkey" PRIMARY KEY ("provider","minute")
);

-- CreateTable
CREATE TABLE "AzkarRefreshSession" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "issuedAt" TEXT NOT NULL,
    "expiresAt" TEXT NOT NULL,
    "revokedAt" TEXT,
    "rotatedTo" TEXT,

    CONSTRAINT "AzkarRefreshSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AzkarSimulation" (
    "id" TEXT NOT NULL,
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
    "updatedAt" TEXT NOT NULL,

    CONSTRAINT "AzkarSimulation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AzkarSourceReview" (
    "id" TEXT NOT NULL,
    "org" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,
    "sha256" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "effectiveDate" TEXT NOT NULL,
    "scope" TEXT NOT NULL,
    "note" TEXT NOT NULL,
    "reviewerId" TEXT NOT NULL,
    "createdAt" TEXT NOT NULL,

    CONSTRAINT "AzkarSourceReview_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AzkarStandardAuthorization" (
    "reviewId" TEXT NOT NULL,
    "org" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,
    "sha256" TEXT NOT NULL,
    "licenseNote" TEXT NOT NULL,

    CONSTRAINT "AzkarStandardAuthorization_pkey" PRIMARY KEY ("reviewId")
);

-- CreateTable
CREATE TABLE "AzkarTask" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "dueDate" TEXT NOT NULL,
    "priority" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "createdAt" TEXT NOT NULL,

    CONSTRAINT "AzkarTask_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AzkarTeamEvent" (
    "id" TEXT NOT NULL,
    "org" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "note" TEXT NOT NULL,
    "createdAt" TEXT NOT NULL,

    CONSTRAINT "AzkarTeamEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AzkarTeamTask" (
    "id" TEXT NOT NULL,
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
    "updatedAt" TEXT NOT NULL,

    CONSTRAINT "AzkarTeamTask_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PreparationCase" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "createdAt" TEXT NOT NULL,

    CONSTRAINT "PreparationCase_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PreparationEvidence" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "requirementId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "mime" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "sha256" TEXT NOT NULL,
    "createdAt" TEXT NOT NULL,
    "content" BYTEA NOT NULL,

    CONSTRAINT "PreparationEvidence_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PreparationHistory" (
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "revision" INTEGER NOT NULL,
    "payload" TEXT NOT NULL,
    "updatedAt" TEXT NOT NULL,

    CONSTRAINT "PreparationHistory_pkey" PRIMARY KEY ("organizationId","userId","mode","revision")
);

-- CreateTable
CREATE TABLE "PreparationWorkspace" (
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "payload" TEXT NOT NULL,
    "revision" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TEXT NOT NULL,

    CONSTRAINT "PreparationWorkspace_pkey" PRIMARY KEY ("organizationId","userId","mode")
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
CREATE UNIQUE INDEX "AzkarEvidenceReview_org_ownerId_scope_fingerprint_reviewerI_key" ON "AzkarEvidenceReview"("org", "ownerId", "scope", "fingerprint", "reviewerId");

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

-- AddForeignKey
ALTER TABLE "AzkarControlledDocumentVersion" ADD CONSTRAINT "AzkarControlledDocumentVersion_docId_fkey" FOREIGN KEY ("docId") REFERENCES "AzkarControlledDocument"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AzkarConversationTurn" ADD CONSTRAINT "AzkarConversationTurn_threadId_fkey" FOREIGN KEY ("threadId") REFERENCES "AzkarConversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AzkarCredential" ADD CONSTRAINT "AzkarCredential_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AzkarEvidenceReviewEvent" ADD CONSTRAINT "AzkarEvidenceReviewEvent_reviewId_fkey" FOREIGN KEY ("reviewId") REFERENCES "AzkarEvidenceReview"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AzkarPersonalRecurrence" ADD CONSTRAINT "AzkarPersonalRecurrence_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "AzkarTask"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AzkarRefreshSession" ADD CONSTRAINT "AzkarRefreshSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AzkarStandardAuthorization" ADD CONSTRAINT "AzkarStandardAuthorization_reviewId_fkey" FOREIGN KEY ("reviewId") REFERENCES "AzkarSourceReview"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AzkarTeamEvent" ADD CONSTRAINT "AzkarTeamEvent_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "AzkarTeamTask"("id") ON DELETE CASCADE ON UPDATE CASCADE;

