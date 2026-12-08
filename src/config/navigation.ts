import { can } from "@/lib/domain/rbac";
export interface NavItem {
  href: string;
  label: string;
  icon: string;
  badge?: "alerts";
}
export interface NavGroup {
  title: string;
  items: NavItem[];
}
export const NAV_GROUPS: NavGroup[] = [
  {
    title: "Workspace",
    items: [
      { href: "/command-centre", label: "Command Centre", icon: "LayoutDashboard" },
      { href: "/dashboard", label: "Dashboard", icon: "LayoutDashboard" },
      { href: "/notifications", label: "Notifications & Calendar", icon: "CalendarDays" },
      { href: "/forecast", label: "Predictive Workload", icon: "ChartLine" },
      { href: "/alerts", label: "Alerts", icon: "Bell", badge: "alerts" },
    ],
  },
  {
    title: "Regulatory & Learning",
    items: [
      { href: "/knowledge", label: "Knowledge Explorer", icon: "Library" },
      { href: "/public-references", label: "Public Reference Laboratory", icon: "BookOpen" },
      { href: "/regulatory", label: "Regulatory Library", icon: "Library" },
      { href: "/institutional-governance", label: "Institutional Governance", icon: "Landmark" },
      { href: "/clauses", label: "Clause Assurance", icon: "ScrollText" },
      { href: "/academy", label: "Learning Academy", icon: "BookOpen" },
      { href: "/curriculum", label: "Curriculum & Competency", icon: "GraduationCap" },
      { href: "/intelligence", label: "AI Intelligence", icon: "Brain" },
    ],
  },
  {
    title: "Preparation & Assurance",
    items: [
      { href: "/preparation", label: "Preparation Centre", icon: "ClipboardCheck" },
      { href: "/simulator", label: "Audit Simulator", icon: "ShieldCheck" },
      { href: "/evidence-review", label: "Evidence Review", icon: "ClipboardCheck" },
      { href: "/controlled-documents", label: "Controlled Documents", icon: "FileText" },
      { href: "/team-compliance", label: "Team & Maintenance", icon: "Users" },
      { href: "/audits", label: "Audits & NCR", icon: "ClipboardCheck" },
      { href: "/has/policy", label: "Halal Policy", icon: "ScrollText" },
      { href: "/has", label: "HAS System", icon: "Landmark" },
    ],
  },
  {
    title: "Operational Records",
    items: [
      { href: "/certificates", label: "Halal Certificates", icon: "BadgeCheck" },
      { href: "/products", label: "Products", icon: "Package" },
      { href: "/suppliers", label: "Suppliers", icon: "Factory" },
      { href: "/raw-materials", label: "Raw Materials", icon: "PackageSearch" },
      { href: "/traceability", label: "Traceability", icon: "Route" },
      { href: "/documents", label: "Documents", icon: "FileText" },
      { href: "/personnel", label: "Workers", icon: "Users" },
      { href: "/calendar", label: "Calendar", icon: "CalendarDays" },
    ],
  },
];
export const FOOTER_NAV: NavItem[] = [
  { href: "/help", label: "Help Center", icon: "CircleHelp" },
  { href: "/settings", label: "Settings", icon: "Settings" },
];

const VIEW_PERMISSION: Record<string, string> = {
  "/command-centre": "dashboard:view",
  "/dashboard": "dashboard:view",
  "/notifications": "dashboard:view",
  "/forecast": "members:update",
  "/alerts": "alerts:view",
  "/knowledge": "dashboard:view",
  "/public-references": "dashboard:view",
  "/regulatory": "dashboard:view",
  "/institutional-governance": "dashboard:view",
  "/clauses": "dashboard:view",
  "/academy": "dashboard:view",
  "/curriculum": "dashboard:view",
  "/intelligence": "dashboard:view",
  "/preparation": "dashboard:view",
  "/simulator": "dashboard:view",
  "/evidence-review": "dashboard:view",
  "/controlled-documents": "documents:view",
  "/team-compliance": "dashboard:view",
  "/audits": "audits:view",
  "/has/policy": "has:view",
  "/has": "has:view",
  "/certificates": "certificates:view",
  "/products": "products:view",
  "/suppliers": "suppliers:view",
  "/raw-materials": "raw_materials:view",
  "/traceability": "traceability:view",
  "/documents": "documents:view",
  "/personnel": "personnel:view",
  "/calendar": "dashboard:view",
  "/settings": "settings:view",
};
export function visibleNavGroups(role: string) {
  return NAV_GROUPS.map((g) => ({
    ...g,
    items: g.items.filter((i) => !VIEW_PERMISSION[i.href] || can(role, VIEW_PERMISSION[i.href])),
  })).filter((g) => g.items.length);
}
export function visibleFooter(role: string) {
  return FOOTER_NAV.filter((i) => !VIEW_PERMISSION[i.href] || can(role, VIEW_PERMISSION[i.href]));
}
