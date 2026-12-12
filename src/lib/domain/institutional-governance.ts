import { isCountryName } from "./countries";
export const institutionalOperator = Object.freeze({
  name: "Global Halal Supply Chain Limited HK",
  abbreviation: "GHSCL",
  institutionalOrigin: "Malaysia",
  stateAffiliation: "Perak State Government",
  partner: "Perak Halal Corporation",
  domicile: "Hong Kong",
  classification: "Government-linked international joint venture",
  coordinationAuthority: "JAKIM",
  role: "International commercial, assurance, training and regulatory coordination operator",
  fhcb: false,
  mandateStatus:
    "Institutional relationship as declared by platform owner; scope of certification mandate requires authoritative evidence.",
});
export const pathways = ["DIRECT_JAKIM", "ASSESSMENT_REQUIRED"] as const;
export type InstitutionalDeclaration = {
  operatingCountry: string;
  targetMarket: string;
  pathway: (typeof pathways)[number];
};
export function validateDeclaration(
  country: string,
  input: { operatingCountry?: unknown; targetMarket?: unknown; pathway?: unknown },
): InstitutionalDeclaration {
  if (!isCountryName(country)) throw Error("INVALID_COUNTRY");
  const operatingCountry =
    input.operatingCountry === undefined || input.operatingCountry === ""
      ? country
      : input.operatingCountry;
  const targetMarket =
    input.targetMarket === undefined || input.targetMarket === "" ? "Malaysia" : input.targetMarket;
  const pathway = input.pathway === undefined ? "DIRECT_JAKIM" : input.pathway;
  if (
    typeof operatingCountry !== "string" ||
    !isCountryName(operatingCountry) ||
    typeof targetMarket !== "string" ||
    !isCountryName(targetMarket) ||
    !pathways.includes(pathway as (typeof pathways)[number])
  )
    throw Error("INVALID_JURISDICTION");
  return { operatingCountry, targetMarket, pathway: pathway as (typeof pathways)[number] };
}
export const jurisdictionNotice =
  "Corporate domicile and operational location do not automatically determine certification authority. A direct JAKIM preparation pathway is not an award or confirmation of eligibility. No FHCB intermediary is automatically assigned.";
