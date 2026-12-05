/**
 * Regime derivation, Halal-Executive activation and lifecycle rules.
 *
 * Reproduced from the deployed client bundle:
 *   - module 954367 (2tff_u65qju0l.js)  -> effective regime derivation
 *   - module 726831 (3lqjbn1nimwde.js) -> applicable MHMS requirement set
 *   - HE activation + lifecycle context (3lqjbn1nimwde.js l.2275-2327)
 */

export type EffectiveRegime = "HAS" | "IHCS" | "STRICT";

export const HAS_SCHEMES = new Set(["PM01", "PM05", "PM09"]);
export const IHCS_SCHEMES = new Set(["PM02", "PM03", "PM04", "PM08", "PM10"]);
export const LOGISTICS_SCHEMES = new Set(["RS", "LOG01", "LOG02", "LOG03"]);
export const OEM_SCHEMES = new Set(["OEM"]);

export const HAS_REQUIREMENT_KEYS = [
  "has_manual",
  "halal_policy",
  "raw_material_control",
  "traceability",
  "halal_executive",
  "jkhd",
  "internal_audit",
  "hcp",
  "training",
  "mock_recall",
  "has_review",
  "lab_analysis",
  "sertu",
] as const;

export interface RegimeInput {
  mhmsMode?: string | null;
  jakimScheme?: string | null;
  brandEstablishmentCount?: number | null;
  industryCategory?: string | null;
}

export function deriveEffectiveRegime(input: RegimeInput): EffectiveRegime {
  if (input.mhmsMode === "STRICT") return "STRICT";
  if (input.jakimScheme && HAS_SCHEMES.has(input.jakimScheme)) return "HAS";
  if (
    (input.brandEstablishmentCount ?? 0) >= 3 &&
    (!input.jakimScheme || IHCS_SCHEMES.has(input.jakimScheme))
  ) {
    return "HAS";
  }
  if (input.jakimScheme && IHCS_SCHEMES.has(input.jakimScheme)) return "IHCS";
  const category = input.industryCategory ?? null;
  if (category === "KECIL" || category === "MIKRO") return "IHCS";
  return "HAS";
}

export function ihcsRequirementKeys(
  scheme: string | null | undefined,
  category: string | null | undefined
): string[] {
  const keys = ["ihcs_manual", "halal_policy"];
  if (scheme && LOGISTICS_SCHEMES.has(scheme)) {
    keys.push("halal_risk_control");
  } else if (scheme && OEM_SCHEMES.has(scheme)) {
    keys.push("raw_material_control", "halal_risk_control");
  } else {
    keys.push("raw_material_control");
  }
  keys.push("traceability");
  if (category === "KECIL") keys.push("halal_supervisor");
  return keys;
}

export function requirementKeysForRegime(
  regime: EffectiveRegime,
  scheme?: string | null,
  category?: string | null
): string[] {
  if (regime === "IHCS") return ihcsRequirementKeys(scheme, category);
  return [...HAS_REQUIREMENT_KEYS];
}

export function isRequirementApplicable(
  regime: EffectiveRegime,
  requirementKey: string,
  scheme?: string | null,
  category?: string | null
): boolean {
  return requirementKeysForRegime(regime, scheme, category).includes(requirementKey);
}

export function requiresHcp(
  regime: EffectiveRegime,
  scheme?: string | null
): boolean {
  if (isRequirementApplicable(regime, "hcp", scheme)) return true;
  return regime === "IHCS" && !!scheme && LOGISTICS_SCHEMES.has(scheme);
}

// --- Halal Executive activation -----------------------------------------

export type HeBannerState =
  | "not_required"
  | "actor_is_he"
  | "contact_he"
  | "must_designate_he";

export interface HeActivation {
  heRequiredByRegime: boolean;
  organizationHasHalalExecutive: boolean;
  isHalalExecutive: boolean;
  isSuperAdmin: boolean;
  designatedHeName: string | null;
  bannerState: HeBannerState;
  canActivate: boolean;
}

export interface HeLifecycle {
  reserveToHE: boolean;
  canActAsAuthority: boolean;
  isSuperAdminRescue: boolean;
  reason: "he_present" | "strict_without_he" | "no_designated_he" | null;
}

export interface HeContextInput extends RegimeInput {
  role?: string | null;
  isHalalExecutive?: boolean;
  organizationHasHalalExecutive?: boolean;
  hasHeHistory?: boolean;
  designatedHeName?: string | null;
  isLoading?: boolean;
}

export function deriveHeActivation(input: HeContextInput): HeActivation {
  const isSuperAdmin = input.role === "SUPER_ADMIN";
  const regime = input.isLoading ? null : deriveEffectiveRegime(input);
  const organizationHasHalalExecutive = input.organizationHasHalalExecutive === true;
  const isHalalExecutive = input.isHalalExecutive === true;

  let bannerState: HeBannerState = "not_required";
  let canActivate = false;

  if (!input.isLoading && regime !== null) {
    if (regime === "IHCS") {
      bannerState = "not_required";
      canActivate = true;
    } else if (organizationHasHalalExecutive) {
      if (isHalalExecutive) {
        bannerState = "actor_is_he";
        canActivate = true;
      } else {
        bannerState = "contact_he";
        canActivate = isSuperAdmin;
      }
    } else {
      bannerState = "must_designate_he";
      canActivate = false;
    }
  }

  return {
    heRequiredByRegime: regime !== null && regime !== "IHCS",
    organizationHasHalalExecutive,
    isHalalExecutive,
    isSuperAdmin,
    designatedHeName: input.designatedHeName ?? null,
    bannerState,
    canActivate,
  };
}

export function deriveHeLifecycle(input: HeContextInput): HeLifecycle {
  const isSuperAdmin = input.role === "SUPER_ADMIN";
  const isStrict = input.mhmsMode === "STRICT";
  const organizationHasHalalExecutive = input.organizationHasHalalExecutive === true;
  const hasHeHistory = input.hasHeHistory === true;
  const isHalalExecutive = input.isHalalExecutive === true;

  const reserveToHE = organizationHasHalalExecutive || hasHeHistory || isStrict;
  const loading = input.isLoading === true;

  const canActAsAuthority = !loading && (!reserveToHE || isHalalExecutive || isSuperAdmin);
  const isSuperAdminRescue = !loading && reserveToHE && !isHalalExecutive && isSuperAdmin;

  let reason: HeLifecycle["reason"] = null;
  if (!loading && reserveToHE && !isHalalExecutive && !isSuperAdmin) {
    reason = organizationHasHalalExecutive
      ? "he_present"
      : isStrict
        ? "strict_without_he"
        : "no_designated_he";
  }

  return { reserveToHE, canActAsAuthority, isSuperAdminRescue, reason };
}
