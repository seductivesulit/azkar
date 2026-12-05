// GENERATED FILE — do not edit by hand.
// Source: REA evidence, taqyid_re/pretty/2tff_u65qju0l.js (modules 200150, 139643).
// Regenerate with: node scripts/import/generate-access-control.mjs

export type RoleKey =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "CERTIFIER"
  | "AUDITOR"
  | "COMPANY_USER"
  | "SUPPLIER";

export const ROLE_PERMISSIONS: Record<RoleKey, readonly string[]> = {
  SUPER_ADMIN: ["raw_materials:view", "raw_materials:create", "raw_materials:update", "raw_materials:validate", "raw_materials:archive", "raw_materials:stock_movement", "raw_materials:import", "products:view", "products:create", "products:update", "products:archive", "products:link_certificate", "certificates:view", "certificates:create", "certificates:update", "certificates:delete", "certificates:activate", "certificates:suspend", "certificates:revoke", "certificates:archive", "certificates:import", "documents:view", "documents:create", "documents:update", "documents:delete", "documents:link", "documents:archive", "audits:view", "audits:create", "audits:update", "audits:delete", "audits:complete", "audits:archive", "ncrs:view", "ncrs:create", "ncrs:update", "ncrs:delete", "ncrs:assign", "ncrs:verify", "ncrs:close", "ncrs:archive", "suppliers:view", "suppliers:create", "suppliers:update", "suppliers:delete", "suppliers:approve", "suppliers:suspend", "suppliers:archive", "suppliers:evaluate", "suppliers:inspect", "suppliers:request", "suppliers:review", "has:view", "has:create", "has:update", "has:approve", "has:ihc_manage", "has:training_manage", "has:hcp_monitor", "has:sertu_verify", "personnel:view", "personnel:create", "personnel:update", "personnel:delete", "personnel:manage_halal_roles", "training_plans:view", "training_plans:manage", "training_plans:approve", "settings:view", "organization:view", "organization:update", "organization:manage_hierarchy", "organization:view_subsidiaries", "organization:create_subsidiary", "members:view", "members:invite", "members:update", "members:delete", "dashboard:view", "alerts:view", "alerts:update", "audit_logs:view", "compliance:export", "traceability:view", "traceability:create", "traceability:update", "traceability:recall", "traceability:export", "signatures:create", "signatures:view", "signatures:sign", "signatures:void"],
  ADMIN: ["raw_materials:view", "raw_materials:create", "raw_materials:update", "raw_materials:validate", "raw_materials:archive", "raw_materials:stock_movement", "raw_materials:import", "products:view", "products:create", "products:update", "products:archive", "products:link_certificate", "certificates:view", "certificates:create", "certificates:update", "certificates:delete", "certificates:activate", "certificates:suspend", "certificates:revoke", "certificates:archive", "certificates:import", "documents:view", "documents:create", "documents:update", "documents:delete", "documents:link", "documents:archive", "audits:view", "audits:create", "audits:update", "audits:delete", "audits:complete", "audits:archive", "ncrs:view", "ncrs:create", "ncrs:update", "ncrs:delete", "ncrs:assign", "ncrs:verify", "ncrs:close", "ncrs:archive", "suppliers:view", "suppliers:create", "suppliers:update", "suppliers:delete", "suppliers:approve", "suppliers:suspend", "suppliers:archive", "suppliers:evaluate", "suppliers:inspect", "suppliers:request", "suppliers:review", "has:view", "has:create", "has:update", "has:approve", "has:ihc_manage", "has:training_manage", "has:hcp_monitor", "has:sertu_verify", "personnel:view", "personnel:create", "personnel:update", "personnel:delete", "personnel:manage_halal_roles", "training_plans:view", "training_plans:manage", "training_plans:approve", "settings:view", "organization:view", "organization:update", "organization:manage_hierarchy", "organization:view_subsidiaries", "organization:create_subsidiary", "members:view", "members:invite", "members:update", "members:delete", "dashboard:view", "alerts:view", "alerts:update", "audit_logs:view", "compliance:export", "traceability:view", "traceability:create", "traceability:update", "traceability:recall", "traceability:export", "signatures:create", "signatures:view", "signatures:sign", "signatures:void"],
  CERTIFIER: ["raw_materials:view", "products:view", "products:create", "products:update", "products:archive", "products:link_certificate", "certificates:view", "certificates:create", "certificates:update", "certificates:archive", "certificates:import", "documents:view", "documents:create", "documents:update", "documents:link", "audits:view", "ncrs:view", "ncrs:update", "suppliers:view", "suppliers:create", "suppliers:update", "suppliers:inspect", "suppliers:request", "has:view", "personnel:view", "training_plans:view", "settings:view", "dashboard:view", "alerts:view", "traceability:view", "signatures:view", "signatures:sign"],
  AUDITOR: ["raw_materials:view", "products:view", "certificates:view", "documents:view", "documents:create", "documents:update", "audits:view", "audits:create", "audits:update", "audits:complete", "ncrs:view", "ncrs:create", "ncrs:update", "ncrs:assign", "ncrs:verify", "suppliers:view", "suppliers:evaluate", "suppliers:inspect", "has:view", "has:hcp_monitor", "personnel:view", "training_plans:view", "settings:view", "dashboard:view", "alerts:view", "traceability:view", "signatures:view", "signatures:sign"],
  COMPANY_USER: ["raw_materials:view", "raw_materials:create", "raw_materials:update", "raw_materials:stock_movement", "raw_materials:import", "products:view", "products:create", "products:update", "certificates:view", "documents:view", "documents:create", "documents:update", "audits:view", "ncrs:view", "ncrs:update", "suppliers:view", "suppliers:inspect", "has:view", "has:hcp_monitor", "personnel:view", "settings:view", "dashboard:view", "alerts:view", "traceability:view", "traceability:update", "signatures:view", "signatures:sign"],
  SUPPLIER: ["raw_materials:view", "documents:view", "documents:create", "documents:update", "suppliers:view", "suppliers:update", "settings:view"],
};

export const PROTECTED_ACTIONS: readonly string[] = ["ncrs:close", "certificates:revoke", "suppliers:suspend", "suppliers:review", "raw_materials:validate"];

export const HE_EXEMPT_ACTIONS: readonly string[] = ["certificates:revoke"];

export const ALL_PERMISSIONS: readonly string[] = [
  ...new Set(Object.values(ROLE_PERMISSIONS).flat()),
];

export function can(role: string | null | undefined, permission: string): boolean {
  if (!role) return false;
  const permissions = ROLE_PERMISSIONS[role as RoleKey];
  if (!permissions) return false;
  return permissions.includes(permission);
}
