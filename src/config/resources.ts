export type FieldType = "text" | "textarea" | "date" | "number" | "boolean" | "select";

export interface ResourceField {
  name: string;
  label: string;
  type: FieldType;
  options?: string[];
  required?: boolean;
  placeholder?: string;
}

export interface ResourceColumn {
  name: string;
  label: string;
  type?: "text" | "date" | "status" | "number" | "boolean";
}

export type ResourceScope = "organization" | "user" | "global";

export interface ResourceDefinition {
  key: string;
  label: string;
  singular: string;
  model: string;
  scope?: ResourceScope;
  softDeleteField?: string;
  orderBy?: string;
  columns: ResourceColumn[];
  fields: ResourceField[];
}

const CERTIFICATE_TYPES = [
  "HALAL_PRODUCTION",
  "HALAL_PREMISES",
  "HALAL_SUPPLY_CHAIN",
  "HALAL_RESTAURANT",
  "HALAL_SLAUGHTERHOUSE",
  "HALAL_LOGISTICS",
  "SUPPLIER_CERTIFICATE",
  "HALAL_FOOD_PREMISES",
  "HALAL_FOOD_PREPARATION",
  "HALAL_CONSUMER_GOODS",
  "HALAL_FOOD_INGREDIENT",
  "HALAL_COSMETICS",
  "HALAL_PHARMACEUTICAL",
];

const CERTIFICATE_STATUSES = [
  "DRAFT",
  "ACTIVE",
  "SUSPENDED",
  "REVOKED",
  "EXPIRED",
  "PENDING_RENEWAL",
  "ARCHIVED",
];

const DOCUMENT_TYPES = [
  "HALAL_CERTIFICATE",
  "HAS_MANUAL",
  "AUDIT_REPORT",
  "TRAINING_CERTIFICATE",
  "SUPPLIER_CERTIFICATE",
  "LAB_ANALYSIS",
  "INGREDIENT_SPEC",
  "PRODUCT_SPEC",
  "INVOICE",
  "CONTRACT",
  "PROCEDURE",
  "NCR_REPORT",
  "CORRECTIVE_ACTION",
  "SERTU_RECORD",
  "OTHER",
  "LABORATORY_ANALYSIS",
];

const DOCUMENT_CATEGORIES = [
  "CERTIFICATION",
  "AUDIT",
  "TRAINING",
  "SUPPLIER",
  "RAW_MATERIAL",
  "PRODUCTION",
  "TRACEABILITY",
  "HYGIENE",
  "INFRASTRUCTURE",
  "QUALITY_MANAGEMENT",
  "AUDIT_COMPLIANCE",
  "PERSONNEL_TRAINING",
  "LABORATORY",
  "REGULATORY",
  "INTERNAL_PROCEDURES",
  "OTHER",
];

const DOCUMENT_APPROVAL_STATUSES = ["PENDING_REVIEW", "APPROVED", "REJECTED", "DRAFT", "ARCHIVED"];

const AUDIT_TYPES = [
  "INTERNAL",
  "EXTERNAL",
  "SUPPLIER",
  "JAKIM",
  "JAKIM_OFFICIAL",
  "SURVEILLANCE",
  "RECERTIFICATION",
  "FOLLOW_UP",
  "UNANNOUNCED",
  "PRE_CERTIFICATION",
];

const AUDIT_STATUSES = [
  "DRAFT",
  "PLANNED",
  "SCHEDULED",
  "IN_PROGRESS",
  "COMPLETED",
  "REPORT_PENDING",
  "CLOSED",
  "CANCELLED",
  "PENDING_REVIEW",
];

const AUDIT_SEVERITIES = ["INFO", "WARNING", "CRITICAL"];

const NCR_SEVERITIES = ["MINOR", "MAJOR", "CRITICAL", "OBSERVATION"];
const NCR_STATUSES = ["OPEN", "IN_PROGRESS", "RESOLVED", "VERIFIED", "CLOSED", "ARCHIVED"];

const SUPPLIER_TYPES = [
  "INGREDIENT",
  "PACKAGING",
  "PROCESSING_AID",
  "LABORATORY",
  "LOGISTICS",
  "EQUIPMENT",
  "CERTIFICATION_BODY",
  "TRAINING_PROVIDER",
  "OTHER",
];

const SUPPLIER_APPROVAL_STATUSES = [
  "DRAFT",
  "PENDING",
  "APPROVED",
  "REJECTED",
  "SUSPENDED",
  "UNDER_REVIEW",
];

const RAW_MATERIAL_CATEGORIES = [
  "INGREDIENT",
  "ADDITIVE",
  "PACKAGING",
  "CLEANING_AGENT",
  "PROCESSING_AID",
  "OTHER",
];
const MEASUREMENT_UNITS = ["KG", "G", "L", "ML", "TON", "PACK", "UNIT", "PALLET"];
const RAW_MATERIAL_HALAL_STATUSES = [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "CONDITIONAL",
  "EXPIRED",
  "UNDER_REVIEW",
];
const RAW_MATERIAL_SOURCES = ["SUPPLIER", "IMPORT", "INTERNAL", "CONTRACT_MANUFACTURER"];

const PRODUCTION_STATUSES = [
  "IN_PRODUCTION",
  "COMPLETED",
  "QUARANTINE",
  "RELEASED",
  "RECALLED",
  "DISPOSED",
];

const EMPLOYMENT_TYPES = ["FULL_TIME", "PART_TIME", "CONTRACT", "TEMPORARY", "INTERN"];
const PERSONNEL_HALAL_ROLES = [
  "HALAL_EXECUTIVE",
  "HALAL_SUPERVISOR",
  "HALAL_INSPECTOR",
  "INTERNAL_AUDITOR",
  "SLAUGHTERER",
  "NONE",
];

const HAS_MANUAL_STATUSES = [
  "DRAFT",
  "UNDER_REVIEW",
  "APPROVED",
  "PUBLISHED",
  "OUTDATED",
  "ARCHIVED",
];

export const RESOURCES: ResourceDefinition[] = [
  {
    key: "certificates",
    label: "Halal Certificates",
    singular: "certificate",
    model: "certificates",
    softDeleteField: "archivedAt",
    orderBy: "createdAt",
    columns: [
      { name: "number", label: "Number" },
      { name: "type", label: "Type" },
      { name: "status", label: "Status", type: "status" },
      { name: "siteName", label: "Site" },
      { name: "issuedAt", label: "Issued", type: "date" },
      { name: "expiresAt", label: "Expires", type: "date" },
    ],
    fields: [
      { name: "number", label: "Certificate number", type: "text", required: true },
      { name: "type", label: "Type", type: "select", options: CERTIFICATE_TYPES },
      { name: "status", label: "Status", type: "select", options: CERTIFICATE_STATUSES },
      { name: "issuedAt", label: "Issued at", type: "date" },
      { name: "expiresAt", label: "Expires at", type: "date" },
      { name: "siteName", label: "Site name", type: "text" },
      { name: "siteAddress", label: "Site address", type: "text" },
      { name: "issuingBody", label: "Issuing body", type: "text" },
      { name: "scope", label: "Scope", type: "textarea" },
    ],
  },
  {
    key: "documents",
    label: "Documents",
    singular: "document",
    model: "documents",
    softDeleteField: "deletedAt",
    orderBy: "createdAt",
    columns: [
      { name: "name", label: "Name" },
      { name: "type", label: "Type" },
      { name: "category", label: "Category" },
      { name: "approvalStatus", label: "Approval", type: "status" },
      { name: "expiresAt", label: "Expires", type: "date" },
    ],
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "type", label: "Type", type: "select", options: DOCUMENT_TYPES },
      { name: "category", label: "Category", type: "select", options: DOCUMENT_CATEGORIES },
      {
        name: "approvalStatus",
        label: "Approval status",
        type: "select",
        options: DOCUMENT_APPROVAL_STATUSES,
      },
      { name: "description", label: "Description", type: "textarea" },
      { name: "expiresAt", label: "Expires at", type: "date" },
    ],
  },
  {
    key: "audits",
    label: "Audits",
    singular: "audit",
    model: "audits",
    softDeleteField: "archivedAt",
    orderBy: "scheduledDate",
    columns: [
      { name: "auditNumber", label: "Number" },
      { name: "title", label: "Title" },
      { name: "type", label: "Type" },
      { name: "status", label: "Status", type: "status" },
      { name: "scheduledDate", label: "Scheduled", type: "date" },
      { name: "completedAt", label: "Completed", type: "date" },
    ],
    fields: [
      { name: "auditNumber", label: "Audit number", type: "text", required: true },
      { name: "title", label: "Title", type: "text" },
      { name: "type", label: "Type", type: "select", options: AUDIT_TYPES },
      { name: "status", label: "Status", type: "select", options: AUDIT_STATUSES },
      { name: "scheduledDate", label: "Scheduled date", type: "date" },
      { name: "location", label: "Location", type: "text" },
      { name: "scope", label: "Scope", type: "textarea" },
      { name: "objectives", label: "Objectives", type: "textarea" },
    ],
  },
  {
    key: "auditChecklists",
    label: "Audit checklists",
    singular: "checklist",
    model: "audit_checklists",
    softDeleteField: "archivedAt",
    orderBy: "checkOrder",
    columns: [
      { name: "categoryName", label: "Category" },
      { name: "mhmsClause", label: "MHMS clause" },
      { name: "severity", label: "Severity", type: "status" },
      { name: "completedAt", label: "Completed", type: "date" },
    ],
    fields: [
      { name: "categoryName", label: "Category", type: "text", required: true },
      { name: "mhmsClause", label: "MHMS clause", type: "text" },
      { name: "mhmsRequirement", label: "MHMS requirement", type: "textarea" },
      { name: "checkCategory", label: "Check category", type: "text" },
      { name: "severity", label: "Severity", type: "select", options: AUDIT_SEVERITIES },
      { name: "evidenceRequired", label: "Evidence required", type: "text" },
      { name: "evidenceDescription", label: "Evidence description", type: "textarea" },
      { name: "autoGenerateNcr", label: "Generate NCR automatically", type: "boolean" },
      { name: "checkOrder", label: "Order", type: "number" },
    ],
  },
  {
    key: "ncrs",
    label: "Non-conformance reports",
    singular: "NCR",
    model: "ncrs",
    softDeleteField: "archivedAt",
    orderBy: "identifiedAt",
    columns: [
      { name: "ncrNumber", label: "Number" },
      { name: "title", label: "Title" },
      { name: "severity", label: "Severity", type: "status" },
      { name: "status", label: "Status", type: "status" },
      { name: "identifiedAt", label: "Identified", type: "date" },
      { name: "dueDate", label: "Due", type: "date" },
    ],
    fields: [
      { name: "ncrNumber", label: "NCR number", type: "text", required: true },
      { name: "title", label: "Title", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "severity", label: "Severity", type: "select", options: NCR_SEVERITIES },
      { name: "status", label: "Status", type: "select", options: NCR_STATUSES },
      { name: "identifiedAt", label: "Identified at", type: "date" },
      { name: "dueDate", label: "Due date", type: "date" },
      { name: "rootCause", label: "Root cause", type: "textarea" },
      { name: "correctiveAction", label: "Corrective action", type: "textarea" },
    ],
  },
  {
    key: "suppliers",
    label: "Suppliers",
    singular: "supplier",
    model: "suppliers",
    softDeleteField: "archivedAt",
    orderBy: "createdAt",
    columns: [
      { name: "name", label: "Name" },
      { name: "code", label: "Code" },
      { name: "type", label: "Type" },
      { name: "approvalStatus", label: "Approval", type: "status" },
      { name: "country", label: "Country" },
      { name: "rating", label: "Rating", type: "number" },
    ],
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "code", label: "Code", type: "text" },
      { name: "type", label: "Type", type: "select", options: SUPPLIER_TYPES },
      {
        name: "approvalStatus",
        label: "Approval status",
        type: "select",
        options: SUPPLIER_APPROVAL_STATUSES,
      },
      { name: "email", label: "Email", type: "text" },
      { name: "phone", label: "Phone", type: "text" },
      { name: "address", label: "Address", type: "text" },
      { name: "city", label: "City", type: "text" },
      { name: "country", label: "Country", type: "text" },
      { name: "notes", label: "Notes", type: "textarea" },
    ],
  },
  {
    key: "rawMaterials",
    label: "Raw materials",
    singular: "raw material",
    model: "rawMaterial",
    softDeleteField: "archivedAt",
    orderBy: "createdAt",
    columns: [
      { name: "name", label: "Name" },
      { name: "sku", label: "SKU" },
      { name: "category", label: "Category" },
      { name: "halalStatus", label: "Halal status", type: "status" },
      { name: "currentStock", label: "Stock", type: "number" },
      { name: "unit", label: "Unit" },
    ],
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "sku", label: "SKU", type: "text" },
      { name: "category", label: "Category", type: "select", options: RAW_MATERIAL_CATEGORIES },
      { name: "unit", label: "Unit", type: "select", options: MEASUREMENT_UNITS },
      { name: "currentStock", label: "Current stock", type: "number" },
      { name: "minStockThreshold", label: "Minimum threshold", type: "number" },
      {
        name: "halalStatus",
        label: "Halal status",
        type: "select",
        options: RAW_MATERIAL_HALAL_STATUSES,
      },
      { name: "source", label: "Source", type: "select", options: RAW_MATERIAL_SOURCES },
      { name: "description", label: "Description", type: "textarea" },
    ],
  },
  {
    key: "stockMovements",
    label: "Stock movements",
    singular: "stock movement",
    model: "stockMovement",
    orderBy: "createdAt",
    columns: [
      { name: "type", label: "Type" },
      { name: "quantity", label: "Quantity", type: "number" },
      { name: "batchNumber", label: "Batch" },
      { name: "reference", label: "Reference" },
      { name: "createdAt", label: "Recorded", type: "date" },
    ],
    fields: [
      { name: "type", label: "Type", type: "text", required: true },
      { name: "quantity", label: "Quantity", type: "number" },
      { name: "batchNumber", label: "Batch number", type: "text" },
      { name: "reference", label: "Reference", type: "text" },
      { name: "reason", label: "Reason", type: "text" },
      { name: "notes", label: "Notes", type: "textarea" },
    ],
  },
  {
    key: "productionBatches",
    label: "Production batches",
    singular: "batch",
    model: "productionBatch",
    softDeleteField: "archivedAt",
    orderBy: "productionDate",
    columns: [
      { name: "batchNumber", label: "Batch" },
      { name: "productName", label: "Product" },
      { name: "productionDate", label: "Produced", type: "date" },
      { name: "expiryDate", label: "Expires", type: "date" },
      { name: "quantity", label: "Quantity", type: "number" },
      { name: "status", label: "Status", type: "status" },
    ],
    fields: [
      { name: "batchNumber", label: "Batch number", type: "text", required: true },
      { name: "productName", label: "Product name", type: "text" },
      { name: "productSku", label: "Product SKU", type: "text" },
      { name: "productionDate", label: "Production date", type: "date" },
      { name: "expiryDate", label: "Expiry date", type: "date" },
      { name: "quantity", label: "Quantity", type: "number" },
      { name: "unit", label: "Unit", type: "select", options: MEASUREMENT_UNITS },
      { name: "status", label: "Status", type: "select", options: PRODUCTION_STATUSES },
      { name: "notes", label: "Notes", type: "textarea" },
    ],
  },
  {
    key: "personnel",
    label: "Workers",
    singular: "worker",
    model: "personnel",
    softDeleteField: "deletedAt",
    orderBy: "createdAt",
    columns: [
      { name: "employeeId", label: "Employee ID" },
      { name: "fullName", label: "Name" },
      { name: "department", label: "Department" },
      { name: "position", label: "Position" },
      { name: "halalRole", label: "Halal role" },
      { name: "status", label: "Status", type: "status" },
    ],
    fields: [
      { name: "employeeId", label: "Employee ID", type: "text" },
      { name: "fullName", label: "Full name", type: "text", required: true },
      { name: "email", label: "Email", type: "text" },
      { name: "department", label: "Department", type: "text" },
      { name: "position", label: "Position", type: "text" },
      {
        name: "employmentType",
        label: "Employment type",
        type: "select",
        options: EMPLOYMENT_TYPES,
      },
      { name: "halalRole", label: "Halal role", type: "select", options: PERSONNEL_HALAL_ROLES },
      { name: "isMuslim", label: "Muslim", type: "boolean" },
      { name: "notes", label: "Notes", type: "textarea" },
    ],
  },
  {
    key: "products",
    label: "Products",
    singular: "product",
    model: "product",
    softDeleteField: "archivedAt",
    orderBy: "createdAt",
    columns: [
      { name: "name", label: "Name" },
      { name: "code", label: "Code" },
      { name: "halalRollup", label: "Halal rollup" },
      { name: "createdAt", label: "Created", type: "date" },
    ],
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "code", label: "Code", type: "text" },
      { name: "description", label: "Description", type: "textarea" },
    ],
  },
  {
    key: "trainings",
    label: "Training programmes",
    singular: "training",
    model: "halalTraining",
    orderBy: "createdAt",
    columns: [
      { name: "title", label: "Title" },
      { name: "type", label: "Type" },
      { name: "category", label: "Category" },
      { name: "date", label: "Date" },
      { name: "expiresAt", label: "Expires", type: "date" },
      { name: "status", label: "Status", type: "status" },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "type", label: "Type", type: "text" },
      { name: "category", label: "Category", type: "text" },
      { name: "trainer", label: "Trainer", type: "text" },
      { name: "date", label: "Date", type: "text" },
      { name: "duration", label: "Duration (hours)", type: "number" },
      { name: "validityYears", label: "Validity (years)", type: "number" },
      { name: "description", label: "Description", type: "textarea" },
    ],
  },
  {
    key: "hasManuals",
    label: "HAS manuals",
    singular: "HAS manual",
    model: "hasManual",
    softDeleteField: "archivedAt",
    orderBy: "createdAt",
    columns: [
      { name: "version", label: "Version" },
      { name: "title", label: "Title" },
      { name: "status", label: "Status", type: "status" },
      { name: "effectiveDate", label: "Effective", type: "date" },
      { name: "reviewDate", label: "Review", type: "date" },
    ],
    fields: [
      { name: "version", label: "Version", type: "text", required: true },
      { name: "title", label: "Title", type: "text" },
      { name: "status", label: "Status", type: "select", options: HAS_MANUAL_STATUSES },
      { name: "companyProfile", label: "Company profile", type: "textarea" },
      { name: "objectiveAndScope", label: "Objective and scope", type: "textarea" },
      { name: "effectiveDate", label: "Effective date", type: "date" },
      { name: "reviewDate", label: "Review date", type: "date" },
    ],
  },
  {
    key: "ihcsManuals",
    label: "IHCS manuals",
    singular: "IHCS manual",
    model: "ihcsManual",
    softDeleteField: "archivedAt",
    orderBy: "createdAt",
    columns: [
      { name: "version", label: "Version" },
      { name: "title", label: "Title" },
      { name: "status", label: "Status", type: "status" },
      { name: "effectiveDate", label: "Effective", type: "date" },
    ],
    fields: [
      { name: "version", label: "Version", type: "text", required: true },
      { name: "title", label: "Title", type: "text" },
      { name: "status", label: "Status", type: "select", options: HAS_MANUAL_STATUSES },
      { name: "companyProfile", label: "Company profile", type: "textarea" },
      { name: "objectiveAndScope", label: "Objective and scope", type: "textarea" },
      { name: "effectiveDate", label: "Effective date", type: "date" },
    ],
  },
  {
    key: "ihcsProcedures",
    label: "IHCS procedures",
    singular: "IHCS procedure",
    model: "ihcsProcedure",
    softDeleteField: "archivedAt",
    orderBy: "createdAt",
    columns: [
      { name: "kind", label: "Kind" },
      { name: "version", label: "Version" },
      { name: "title", label: "Title" },
      { name: "status", label: "Status", type: "status" },
      { name: "effectiveDate", label: "Effective", type: "date" },
    ],
    fields: [
      { name: "kind", label: "Kind", type: "text", required: true },
      { name: "version", label: "Version", type: "text" },
      { name: "title", label: "Title", type: "text" },
      { name: "status", label: "Status", type: "select", options: HAS_MANUAL_STATUSES },
      { name: "content", label: "Content", type: "textarea" },
      { name: "effectiveDate", label: "Effective date", type: "date" },
    ],
  },
  {
    key: "halalPolicies",
    label: "Halal policies",
    singular: "Halal policy",
    model: "halalPolicy",
    softDeleteField: "archivedAt",
    orderBy: "createdAt",
    columns: [
      { name: "version", label: "Version" },
      { name: "title", label: "Title" },
      { name: "status", label: "Status", type: "status" },
      { name: "effectiveDate", label: "Effective", type: "date" },
      { name: "signedAt", label: "Signed", type: "date" },
    ],
    fields: [
      { name: "version", label: "Version", type: "text", required: true },
      { name: "title", label: "Title", type: "text" },
      { name: "status", label: "Status", type: "select", options: HAS_MANUAL_STATUSES },
      { name: "content", label: "Content", type: "textarea" },
      { name: "effectiveDate", label: "Effective date", type: "date" },
    ],
  },
  {
    key: "committeeMeetings",
    label: "JKHD meetings",
    singular: "meeting",
    model: "committeeMeeting",
    orderBy: "date",
    columns: [
      { name: "meetingNumber", label: "Number" },
      { name: "date", label: "Date" },
      { name: "location", label: "Location" },
      { name: "status", label: "Status", type: "status" },
      { name: "quorumMet", label: "Quorum", type: "boolean" },
    ],
    fields: [
      { name: "meetingNumber", label: "Meeting number", type: "text", required: true },
      { name: "date", label: "Date", type: "text", required: true },
      { name: "location", label: "Location", type: "text" },
      { name: "agenda", label: "Agenda", type: "textarea" },
      { name: "status", label: "Status", type: "text" },
    ],
  },
  {
    key: "committeeMembers",
    label: "Halal committee members",
    singular: "committee member",
    model: "halalCommitteeMember",
    orderBy: "createdAt",
    columns: [
      { name: "designation", label: "Designation" },
      { name: "role", label: "Role" },
      { name: "department", label: "Department" },
      { name: "appointmentDate", label: "Appointed", type: "date" },
      { name: "status", label: "Status", type: "status" },
    ],
    fields: [
      { name: "userId", label: "User", type: "text" },
      { name: "designation", label: "Designation", type: "text", required: true },
      { name: "role", label: "Role", type: "text" },
      { name: "department", label: "Department", type: "text" },
      { name: "appointmentDate", label: "Appointment date", type: "date" },
      { name: "status", label: "Status", type: "text" },
    ],
  },
  {
    key: "hasReviews",
    label: "HAS reviews",
    singular: "HAS review",
    model: "hasReview",
    orderBy: "reviewDate",
    columns: [
      { name: "reviewNumber", label: "Number" },
      { name: "reviewDate", label: "Review date", type: "date" },
      { name: "status", label: "Status", type: "status" },
      { name: "hasEffectiveness", label: "Effective", type: "boolean" },
    ],
    fields: [
      { name: "reviewNumber", label: "Review number", type: "text", required: true },
      { name: "reviewDate", label: "Review date", type: "date" },
      { name: "findings", label: "Findings", type: "textarea" },
      { name: "recommendations", label: "Recommendations", type: "textarea" },
      { name: "status", label: "Status", type: "text" },
    ],
  },
  {
    key: "sertuRecords",
    label: "Sertu records",
    singular: "Sertu record",
    model: "sertuRecord",
    orderBy: "incidentDate",
    columns: [
      { name: "incidentDate", label: "Incident", type: "date" },
      { name: "contaminationType", label: "Contamination" },
      { name: "affectedArea", label: "Affected area" },
      { name: "sertuDate", label: "Sertu date", type: "date" },
      { name: "status", label: "Status", type: "status" },
    ],
    fields: [
      { name: "incidentDate", label: "Incident date", type: "date" },
      { name: "contaminationType", label: "Contamination type", type: "text" },
      { name: "affectedArea", label: "Affected area", type: "text" },
      { name: "sertuDate", label: "Sertu date", type: "date" },
      { name: "status", label: "Status", type: "text" },
    ],
  },
  {
    key: "controlPoints",
    label: "Halal control points",
    singular: "control point",
    model: "halalControlPoint",
    orderBy: "createdAt",
    columns: [
      { name: "name", label: "Name" },
      { name: "code", label: "Code" },
      { name: "processStage", label: "Process stage" },
      { name: "monitoringStatus", label: "Monitoring", type: "status" },
      { name: "nextCheckDue", label: "Next check" },
    ],
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "code", label: "Code", type: "text" },
      { name: "processStage", label: "Process stage", type: "text" },
      { name: "halalRisk", label: "Halal risk", type: "text" },
      { name: "controlMechanism", label: "Control mechanism", type: "text" },
      { name: "controlFrequency", label: "Control frequency", type: "text" },
      { name: "responsibleRole", label: "Responsible role", type: "text" },
    ],
  },
  {
    key: "hcpLogs",
    label: "HCP monitoring logs",
    singular: "HCP log",
    model: "hcpMonitoringLog",
    orderBy: "checkedAt",
    columns: [
      { name: "checkedAt", label: "Checked", type: "date" },
      { name: "result", label: "Result", type: "status" },
      { name: "findings", label: "Findings" },
    ],
    fields: [
      { name: "hcpId", label: "Control point", type: "text" },
      { name: "checkedAt", label: "Checked at", type: "date" },
      { name: "result", label: "Result", type: "text" },
      { name: "findings", label: "Findings", type: "textarea" },
      { name: "correctiveAction", label: "Corrective action", type: "textarea" },
    ],
  },
  {
    key: "importBatches",
    label: "Import batches",
    singular: "import batch",
    model: "importBatch",
    orderBy: "createdAt",
    columns: [
      { name: "label", label: "Label" },
      { name: "source", label: "Source" },
      { name: "status", label: "Status", type: "status" },
      { name: "createdAt", label: "Created", type: "date" },
      { name: "completedAt", label: "Completed", type: "date" },
    ],
    fields: [
      { name: "label", label: "Label", type: "text", required: true },
      { name: "source", label: "Source", type: "select", options: RAW_MATERIAL_SOURCES },
    ],
  },
  {
    key: "recallSimulations",
    label: "Recall simulations",
    singular: "recall simulation",
    model: "recallSimulation",
    orderBy: "simulatedAt",
    columns: [
      { name: "simulationNumber", label: "Number" },
      { name: "triggerType", label: "Trigger" },
      { name: "simulatedAt", label: "Simulated", type: "date" },
      { name: "executionTimeMs", label: "Duration (ms)", type: "number" },
    ],
    fields: [
      { name: "simulationNumber", label: "Simulation number", type: "text", required: true },
      { name: "triggerType", label: "Trigger type", type: "text" },
      { name: "reason", label: "Reason", type: "textarea" },
    ],
  },
  {
    key: "trainingPlans",
    label: "Training plans",
    singular: "training plan",
    model: "trainingPlan",
    orderBy: "year",
    columns: [
      { name: "year", label: "Year", type: "number" },
      { name: "title", label: "Title" },
      { name: "status", label: "Status", type: "status" },
      { name: "version", label: "Version" },
      { name: "approvedAt", label: "Approved", type: "date" },
    ],
    fields: [
      { name: "year", label: "Year", type: "number", required: true },
      { name: "title", label: "Title", type: "text", required: true },
      { name: "status", label: "Status", type: "text" },
      { name: "version", label: "Version", type: "text" },
      { name: "notes", label: "Notes", type: "textarea" },
    ],
  },
  {
    key: "auditReadinessReports",
    label: "Audit readiness reports",
    singular: "readiness report",
    model: "auditReadinessReport",
    softDeleteField: "archivedAt",
    orderBy: "createdAt",
    columns: [
      { name: "auditType", label: "Type" },
      { name: "language", label: "Language" },
      { name: "overallScore", label: "Score", type: "number" },
      { name: "createdAt", label: "Created", type: "date" },
    ],
    fields: [
      { name: "auditType", label: "Audit type", type: "select", options: AUDIT_TYPES },
      { name: "language", label: "Language", type: "text" },
      { name: "overallScore", label: "Overall score", type: "number" },
    ],
  },
  {
    key: "supplierRequests",
    label: "Supplier document requests",
    singular: "supplier request",
    model: "supplierDocumentRequest",
    orderBy: "createdAt",
    columns: [
      { name: "type", label: "Type" },
      { name: "status", label: "Status", type: "status" },
      { name: "recipientName", label: "Recipient" },
      { name: "dueDate", label: "Due", type: "date" },
      { name: "submittedAt", label: "Submitted", type: "date" },
    ],
    fields: [
      { name: "supplierId", label: "Supplier", type: "text" },
      { name: "type", label: "Type", type: "text", required: true },
      { name: "recipientName", label: "Recipient name", type: "text" },
      { name: "recipientEmail", label: "Recipient email", type: "text" },
      { name: "dueDate", label: "Due date", type: "date" },
      { name: "message", label: "Message", type: "textarea" },
    ],
  },
  {
    key: "receiptInspections",
    label: "Receipt inspections",
    singular: "receipt inspection",
    model: "receiptInspection",
    softDeleteField: "deletedAt",
    orderBy: "inspectionDate",
    columns: [
      { name: "inspectionDate", label: "Inspected", type: "date" },
      { name: "batchReference", label: "Batch" },
      { name: "productName", label: "Product" },
      { name: "quantityReceived", label: "Quantity", type: "number" },
      { name: "result", label: "Result", type: "status" },
    ],
    fields: [
      { name: "supplierId", label: "Supplier", type: "text" },
      { name: "inspectionDate", label: "Inspection date", type: "date" },
      { name: "batchReference", label: "Batch reference", type: "text" },
      { name: "productName", label: "Product name", type: "text" },
      { name: "quantityReceived", label: "Quantity received", type: "number" },
      { name: "result", label: "Result", type: "text" },
      { name: "notes", label: "Notes", type: "textarea" },
    ],
  },
  {
    key: "auditLogs",
    label: "Audit log",
    singular: "audit log entry",
    model: "audit_logs",
    orderBy: "createdAt",
    columns: [
      { name: "action", label: "Action" },
      { name: "severity", label: "Severity", type: "status" },
      { name: "entityType", label: "Entity" },
      { name: "createdAt", label: "Recorded", type: "date" },
    ],
    fields: [],
  },
  {
    key: "feedback",
    label: "Feedback",
    singular: "feedback entry",
    model: "feedbacks",
    scope: "user",
    orderBy: "createdAt",
    columns: [
      { name: "type", label: "Type" },
      { name: "module", label: "Module" },
      { name: "mood", label: "Mood" },
      { name: "status", label: "Status", type: "status" },
      { name: "createdAt", label: "Received", type: "date" },
    ],
    fields: [
      { name: "type", label: "Type", type: "text" },
      { name: "module", label: "Module", type: "text" },
      { name: "mood", label: "Mood", type: "text" },
      { name: "message", label: "Message", type: "textarea" },
      { name: "rating", label: "Rating", type: "text" },
    ],
  },
  {
    key: "helpArticles",
    label: "Help articles",
    singular: "article",
    model: "help_articles",
    scope: "global",
    orderBy: "sortOrder",
    columns: [
      { name: "title", label: "Title" },
      { name: "category", label: "Category" },
      { name: "module", label: "Module" },
      { name: "mhmsReference", label: "MHMS reference" },
    ],
    fields: [],
  },
];

export const RESOURCE_BY_KEY = new Map(RESOURCES.map((resource) => [resource.key, resource]));

export function getResource(key: string): ResourceDefinition | undefined {
  return RESOURCE_BY_KEY.get(key);
}

export type ResourceAction = "create" | "update" | "archive";

export interface ResourcePermissions {
  create?: string;
  update?: string;
  archive?: string;
}

/**
 * RBAC mapping recovered from the deployed role matrix. A missing permission
 * means the action is never offered for that resource.
 */
export const RESOURCE_PERMISSIONS: Record<string, ResourcePermissions> = {
  certificates: {
    create: "certificates:create",
    update: "certificates:update",
    archive: "certificates:archive",
  },
  documents: {
    create: "documents:create",
    update: "documents:update",
    archive: "documents:archive",
  },
  audits: {
    create: "audits:create",
    update: "audits:update",
    archive: "audits:archive",
  },
  auditChecklists: {
    create: "audits:create",
    update: "audits:update",
  },
  ncrs: {
    create: "ncrs:create",
    update: "ncrs:update",
    archive: "ncrs:archive",
  },
  suppliers: {
    create: "suppliers:create",
    update: "suppliers:update",
    archive: "suppliers:archive",
  },
  rawMaterials: {
    create: "raw_materials:create",
    update: "raw_materials:update",
    archive: "raw_materials:archive",
  },
  stockMovements: {
    create: "raw_materials:stock_movement",
  },
  productionBatches: {
    create: "traceability:create",
    update: "traceability:update",
  },
  personnel: {
    create: "personnel:create",
    update: "personnel:update",
    archive: "personnel:delete",
  },
  products: {
    create: "products:create",
    update: "products:update",
    archive: "products:archive",
  },
  trainings: {
    create: "has:training_manage",
    update: "has:training_manage",
  },
  hasManuals: {
    create: "has:create",
    update: "has:update",
  },
  ihcsManuals: {
    create: "has:ihc_manage",
    update: "has:ihc_manage",
  },
  ihcsProcedures: {
    create: "has:ihc_manage",
    update: "has:ihc_manage",
  },
  halalPolicies: {
    create: "has:create",
    update: "has:update",
  },
  committeeMeetings: {
    create: "has:create",
    update: "has:update",
  },
  committeeMembers: {
    create: "has:create",
    update: "has:update",
  },
  hasReviews: {
    create: "has:create",
    update: "has:update",
  },
  sertuRecords: {
    create: "has:sertu_verify",
    update: "has:sertu_verify",
  },
  controlPoints: {
    create: "has:create",
    update: "has:update",
  },
  hcpLogs: {
    create: "has:hcp_monitor",
    update: "has:hcp_monitor",
  },
  importBatches: {
    create: "certificates:import",
  },
  recallSimulations: {
    create: "traceability:recall",
    update: "traceability:recall",
  },
  trainingPlans: {
    create: "training_plans:manage",
    update: "training_plans:manage",
  },
  supplierDocumentRequests: {
    create: "suppliers:request",
    update: "suppliers:request",
  },
  receiptInspections: {
    create: "suppliers:inspect",
    update: "suppliers:inspect",
  },
};
