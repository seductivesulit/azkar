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
    title: "Overview",
    items: [
      { href: "/command-centre", label: "Command Centre", icon: "LayoutDashboard" },
      { href: "/notifications", label: "Notifications & Calendar", icon: "Calendar" },
      { href: "/evidence-review", label: "Evidence Review", icon: "ClipboardCheck" },
      { href: "/regulatory", label: "Regulatory Library", icon: "BookOpen" },
      { href: "/team-compliance", label: "Team & Maintenance", icon: "Users" },
      { href: "/simulator", label: "Audit Simulator", icon: "ClipboardCheck" },
      { href: "/curriculum", label: "Curriculum & Competency", icon: "BookOpen" },
      { href: "/academy", label: "Learning Academy", icon: "BookOpen" },
      { href: "/intelligence", label: "AI Intelligence", icon: "CircleHelp" },
      { href: "/preparation", label: "Preparation & Mock Audit", icon: "ClipboardCheck" },
      { href: "/dashboard", label: "Dashboard", icon: "LayoutDashboard" },
      { href: "/calendar", label: "Calendar", icon: "CalendarDays" },
      { href: "/alerts", label: "Alerts", icon: "Bell", badge: "alerts" },
    ],
  },
  {
    title: "Compliance",
    items: [
      { href: "/certificates", label: "Halal Certificates", icon: "BadgeCheck" },
      { href: "/products", label: "Products", icon: "Package" },
      { href: "/audits", label: "Audits & NCR", icon: "ClipboardCheck" },
      { href: "/has/policy", label: "Halal Policy", icon: "ScrollText" },
      { href: "/has", label: "HAS System", icon: "Landmark" },
    ],
  },
  {
    title: "Supply Chain",
    items: [
      { href: "/suppliers", label: "Suppliers", icon: "Factory" },
      { href: "/raw-materials", label: "Raw Materials", icon: "PackageSearch" },
      { href: "/traceability", label: "Traceability", icon: "Route" },
    ],
  },
  {
    title: "Resources",
    items: [
      { href: "/controlled-documents", label: "Controlled Document Studio", icon: "FileText" },
      { href: "/documents", label: "Documents", icon: "FileText" },
      { href: "/personnel", label: "Workers", icon: "Users" },
    ],
  },
];

export const FOOTER_NAV: NavItem[] = [
  { href: "/help", label: "Help Center", icon: "CircleHelp" },
  { href: "/settings", label: "Settings", icon: "Settings" },
];
