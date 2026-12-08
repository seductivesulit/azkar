const LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  calendar: "Calendar",
  alerts: "Alerts",
  certificates: "Halal Certificates",
  "certificates/drafts": "Drafts",
  "certificates/import": "Import",
  "certificates/new": "New Certificate",
  products: "Products",
  "products/new": "New Product",
  audits: "Audits & NCR",
  "audits/new": "New Audit",
  "audits/preparation": "Preparation",
  "audits/readiness-reports": "Readiness Reports",
  "audits/schedule": "Schedule",
  ncrs: "NCRs",
  "ncrs/new": "New NCR",
  has: "HAS System",
  "has/committee": "Halal Committee",
  "has/committee/meetings": "Meetings",
  "has/committee/meetings/new": "New Meeting",
  "has/committee/members/new": "New Member",
  "has/hcp": "HCP Monitoring",
  "has/hcp/new": "New HCP",
  "has/manual": "HAS Manual",
  "has/manual/new": "New Manual",
  "has/policy": "Halal Policy",
  "has/policy/new": "New Policy",
  "has/review": "HAS Review",
  "has/review/new": "New Review",
  "has/sertu": "Sertu Records",
  "has/sertu/new": "New Sertu Record",
  "has/training": "Training",
  "has/training/matrix": "Training Matrix",
  "has/training/new": "New Training",
  "ihcs/manual": "IHCS Manual",
  "ihcs/manual/new": "New IHCS Manual",
  "ihcs/procedures": "IHCS Procedures",
  "ihcs/procedures/new": "New Procedure",
  suppliers: "Suppliers",
  "suppliers/drafts": "Drafts",
  "suppliers/new": "New Supplier",
  "suppliers/requests": "Supplier Requests",
  "suppliers/requests/review": "Review Requests",
  "raw-materials": "Raw Materials",
  "raw-materials/import": "Import",
  "raw-materials/movements": "Stock Movements",
  "raw-materials/movements/new": "New Movement",
  "raw-materials/new": "New Raw Material",
  "raw-materials/reception": "Reception",
  "raw-materials/reception/new": "New Reception",
  "raw-materials/supplier-links": "Supplier Links",
  traceability: "Traceability",
  "traceability/batches": "Production Batches",
  "traceability/batches/new": "New Batch",
  documents: "Documents",
  "documents/new": "New Document",
  personnel: "Workers",
  "personnel/new": "New Worker",
  import: "Import",
  settings: "Settings",
  help: "Help Center",
  "help/changelog": "Changelog",
  "help/contact": "Contact",
  "help/faq": "FAQ",
  "help/guides": "Guides",
  "super-admin": "Super Admin",
  "admin/feedback": "Feedback",
};

export function labelForPath(path: string): string {
  if (LABELS[path]) return LABELS[path];
  const segments = path.split("/").filter(Boolean);
  const last = segments[segments.length - 1] ?? "";
  return last
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function crumbsForPath(
  pathname: string,
  organizationName: string,
): { label: string; href?: string }[] {
  const segments = pathname.split("/").filter(Boolean);
  const crumbs: { label: string; href?: string }[] = [
    { label: organizationName, href: "/dashboard" },
  ];

  let accumulated = "";
  segments.forEach((segment, index) => {
    accumulated += `/${segment}`;
    const isLast = index === segments.length - 1;
    crumbs.push({
      label: labelForPath(accumulated),
      href: isLast ? undefined : accumulated,
    });
  });

  return crumbs;
}
