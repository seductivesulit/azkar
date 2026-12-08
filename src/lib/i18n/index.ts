import { operationalMessage } from "./operational-messages";
import dictionaries from "./dictionaries.json";
import legacyAliases from "./legacy-localization-aliases.json";
export const LOCALES = ["en", "ms"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_LABELS: Record<Locale, string> = { en: "English", ms: "Malay" };
type DictionaryEntry = { en: string; ms: string };
const dictionary = dictionaries as Record<string, DictionaryEntry>;
const aliases = legacyAliases as Record<string, string>;
export function isLocale(value: string | null | undefined): value is Locale {
  return !!value && (LOCALES as readonly string[]).includes(value);
}
export function resolveLocale(value: string | null | undefined): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}
export function translate(value: string, locale: Locale = DEFAULT_LOCALE): string {
  const operational = operationalMessage(value, locale);
  if (operational !== undefined) return operational;
  const key = Object.hasOwn(aliases, value) ? aliases[value] : value;
  return Object.hasOwn(dictionary, key) ? dictionary[key][locale] : key;
}
export function translateAll(value: string): string {
  return translate(value, "en");
}
export function translateMany(values: readonly string[], locale: Locale = DEFAULT_LOCALE) {
  return values.map((value) => translate(value, locale));
}
export function interpolate(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
