/**
 * Alert taxonomy recovered from the live `/api/alerts` payload.
 * `stats.byType` enumerates every alert type the production server knows.
 */

export const ALERT_TYPES = [
  "certificate_expiring",
  "certificate_missing_scan",
  "ncr_overdue",
  "ncr_assigned",
  "document_expired",
  "supplier_pending",
  "has_training_expiring",
  "has_hcp_overdue",
  "has_meeting_overdue",
  "has_meeting_upcoming",
  "has_review_due",
  "has_new_employee_untrained",
  "has_personnel_untrained",
  "has_manual_pending_approval",
  "has_policy_pending_activation",
  "recall_over_4h",
  "recall_frequency_missing",
  "raw_material_segregation_conflict",
  "slaughterer_tauliah_expiring",
  "slaughterer_tauliah_missing",
  "supplier_submission_pending",
  "signature_role_vacant",
] as const;

export type AlertType = (typeof ALERT_TYPES)[number];

export type AlertPriority = "urgent" | "high" | "warning" | "info";

export interface Alert {
  id: string;
  type: AlertType;
  priority: AlertPriority;
  title: string;
  description: string;
  descriptionKey?: string;
  link: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export const ALERT_TYPE_ROUTES: Record<AlertType, string> = {
  certificate_expiring: "/certificates",
  certificate_missing_scan: "/certificates",
  ncr_overdue: "/ncrs",
  ncr_assigned: "/ncrs",
  document_expired: "/documents",
  supplier_pending: "/suppliers/requests/review",
  has_training_expiring: "/has/training",
  has_hcp_overdue: "/has/hcp",
  has_meeting_overdue: "/has/committee/meetings",
  has_meeting_upcoming: "/has/committee/meetings",
  has_review_due: "/has/review",
  has_new_employee_untrained: "/has/training",
  has_personnel_untrained: "/personnel",
  has_manual_pending_approval: "/has/manual",
  has_policy_pending_activation: "/has/policy",
  recall_over_4h: "/traceability",
  recall_frequency_missing: "/traceability",
  raw_material_segregation_conflict: "/raw-materials",
  slaughterer_tauliah_expiring: "/personnel",
  slaughterer_tauliah_missing: "/personnel",
  supplier_submission_pending: "/suppliers/requests/review",
  signature_role_vacant: "/settings",
};

export function emptyAlertStats() {
  return {
    total: 0,
    urgent: 0,
    high: 0,
    warning: 0,
    byType: Object.fromEntries(ALERT_TYPES.map((type) => [type, 0])) as Record<AlertType, number>,
  };
}

/**
 * Canonical French wording emitted by the API. The production service sends
 * French strings and the client resolves them through the recovered
 * dictionary, so the payload keeps the French source text.
 */
export const ALERT_TEXT: Partial<
  Record<AlertType, { title: string; description: string }>
> = {
  has_meeting_overdue: {
    title: "Réunions JKHD insuffisantes",
    description: "0/2 réunions cette année (MHMS §5(4)(l))",
  },
  has_review_due: {
    title: "Revue HAS annuelle requise",
    description: "Aucune revue HAS effectuée (MHMS §5(10))",
  },
  has_manual_pending_approval: {
    title: "Manuel HAS non approuvé",
    description: "Le manuel HAS doit être approuvé (MHMS §5(1))",
  },
  has_policy_pending_activation: {
    title: "Politique Halal non activée",
    description: "La politique Halal doit être signée et diffusée (MHMS §5(2))",
  },
  certificate_expiring: {
    title: "Certificat Halal bientôt expiré",
    description: "Le certificat expire bientôt",
  },
  document_expired: {
    title: "Document expiré",
    description: "Le document a dépassé sa date de validité",
  },
  supplier_pending: {
    title: "Fournisseur en attente d'approbation",
    description: "Un fournisseur attend une approbation halal",
  },
  ncr_overdue: {
    title: "NCR en retard",
    description: "L'action corrective dépasse sa date d'échéance",
  },
  ncr_assigned: {
    title: "NCR assignée",
    description: "Une non-conformité vous a été assignée",
  },
  has_meeting_upcoming: {
    title: "Réunion JKHD à venir",
    description: "Une réunion du comité est prévue dans les 90 prochains jours",
  },
};
