import {operationalMessage} from "./operational-messages";
import dictionaries from "./dictionaries.json";
import englishIndex from "./english-index.json";

export const LOCALES = ["en", "fr", "ms"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  fr: "French",
  ms: "Malay",
};

type DictionaryEntry = { fr: string; en: string; ms: string };

const dictionary = dictionaries as unknown as Record<string, DictionaryEntry>;
const index = englishIndex as unknown as Record<string, string>;

export function isLocale(value: string | null | undefined): value is Locale {
  return !!value && (LOCALES as readonly string[]).includes(value);
}

export function resolveLocale(value: string | null | undefined): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

/**
 * Translates an English surface string into the requested locale using the
 * dictionary recovered from the deployed client bundle. The French string is
 * the canonical key in that bundle, so the reverse index resolves the English
 * string to its French key before the target locale is read.
 */
export function translate(english: string, locale: Locale = DEFAULT_LOCALE): string {
  const operational=operationalMessage(english,locale);
  if(operational!==undefined)return operational;
  const frenchKey = index[english] ?? (Object.hasOwn(dictionary,english)?english:undefined);
  if (!frenchKey) return english;
  const entry = dictionary[frenchKey];
  if (!entry) return english;
  return entry[locale] ?? entry.en ?? english;
}

/**
 * Resolves an English surface string to its canonical French key. The
 * dictionary recovered from the deployed bundle stores the French string as
 * the key, so this is the only stable identifier shared by every locale.
 */
export function translateAll(english: string): string {
  const frenchKey = index[english];
  if (!frenchKey) return english;
  const entry = dictionary[frenchKey];
  return entry ? entry.fr : english;
}

export function translateMany(englishStrings: readonly string[], locale: Locale = DEFAULT_LOCALE) {
  return englishStrings.map((value) => translate(value, locale));
}

/** Replaces `{name}` placeholders with the supplied values. */
export function interpolate(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match
  );
}
