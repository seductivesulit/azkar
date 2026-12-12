// Original training metadata and source pointers; no copied fatwa text or rulings.
export const fiqhReferences = [
  {
    id: "quran-diet",
    topic: "Food and slaughter",
    authority: "QuranEnc",
    jurisdiction: "Primary Islamic text",
    kind: "Quran reference",
    locator: "Al-Ma'idah 5:3",
    url: "https://quranenc.com/en/home",
    exercise:
      "Retrieve the selected translation and record its edition. Separate scriptural source, juristic interpretation and current scheme requirements.",
  },
  {
    id: "quran-tayyib",
    topic: "Halalan tayyiban",
    authority: "QuranEnc",
    jurisdiction: "Primary Islamic text",
    kind: "Quran reference",
    locator: "Al-Ma'idah 5:88",
    url: "https://quranenc.com/en/home",
    exercise:
      "Identify the verse and document how the training exercise distinguishes permissibility from hygiene, food safety and applicable operational controls.",
  },
  {
    id: "hadith-fiqh",
    topic: "Fiqh and juristic principles",
    authority: "HadeethEnc",
    jurisdiction: "Primary Islamic text and scholarly explanation",
    kind: "Hadith reference",
    locator: "Jurisprudence and Juristic Principles category",
    url: "https://hadeethenc.com/en/home",
    exercise:
      "Select a relevant hadith, record its number, attribution, grade and explanation, and distinguish a source from a formal ruling.",
  },
  {
    id: "wp-register",
    topic: "Gazetted fatwa verification",
    authority: "Jabatan Mufti Wilayah Persekutuan",
    jurisdiction: "Federal Territories, Malaysia",
    kind: "Official registry",
    locator: "e-Fatwa register",
    url: "https://efatwa.muftiwp.gov.my/",
    exercise:
      "Locate the gazette or non-gazetted entry and record the applicable jurisdiction, publication date, status, and any superseding decision.",
  },
  {
    id: "gelatin",
    topic: "Gelatin and istihalah",
    authority: "Jabatan Mufti Wilayah Persekutuan",
    jurisdiction: "Federal Territories, Malaysia",
    kind: "Explanatory article — not a verified gazette",
    locator: "Irsyad Hukum 432 (27 February 2020)",
    url: "https://www.muftiwp.gov.my/ms/artikel/irsyad-hukum/umum/4242-irsyad-al-fatwa-siri-ke-432-hukum-bekerja-sebagai-baker-dalam-kedai-kek-menggunakan-gelatin-tidak-halal",
    exercise:
      "Record species, tissue, slaughter provenance and processing evidence. Compare the source context with the current certification scheme and escalate unresolved differences.",
  },
  {
    id: "alcohol-colouring",
    topic: "Alcohol and processing aids",
    authority: "Jabatan Mufti Wilayah Persekutuan",
    jurisdiction: "Federal Territories, Malaysia",
    kind: "Explanatory article — not a verified gazette",
    locator: "Irsyad al-Fatwa 290",
    url: "https://www.muftiwp.gov.my/en/artikel/irsyad-fatwa/irsyad-fatwa-umum-cat/3097-irsyad-al-fatwa-series-290-the-ruling-of-food-coloring-containing-20-alcohol",
    exercise:
      "Distinguish the solvent origin, use, concentration and final product. Verify applicable current Malaysian rules before drawing conclusions.",
  },
  {
    id: "alcohol-swab",
    topic: "Alcohol in cosmetics and medical applications",
    authority: "Jabatan Mufti Wilayah Persekutuan",
    jurisdiction: "Federal Territories, Malaysia",
    kind: "Explanatory article — not a verified gazette",
    locator: "Irsyad Hukum 185",
    url: "https://www.muftiwp.gov.my/ms/artikel/irsyad-hukum/umum/953-irsyad-al-fatwa-siri-ke-185-menggunakan-alcohol-swab-dan-minyak-wangi-beralkohol8to8perfume",
    exercise:
      "Compare facts for external-use products with food applications. Document the applicable scheme and unresolved source questions.",
  },
  {
    id: "restaurant",
    topic: "Certification versus religious assessment",
    authority: "Jabatan Mufti Wilayah Persekutuan",
    jurisdiction: "Federal Territories, Malaysia",
    kind: "Explanatory article — not a verified gazette",
    locator: "Al-Kafi 2048",
    url: "https://www.muftiwp.gov.my/ms/artikel/al-kafi-li-al-fatawi/6432-al-kafi-2048-hukum-makan-di-restoran-tiada-logo-halal",
    exercise:
      "Distinguish personal dietary assessment, official certificate status, scope and use of a certification mark.",
  },
  {
    id: "jakim",
    topic: "Malaysian regulatory authority",
    authority: "JAKIM",
    jurisdiction: "Malaysia",
    kind: "Official agency directory",
    locator: "Official portal and services",
    url: "https://www.islam.gov.my/ms/",
    exercise:
      "Identify relevant current authority, official circulars, scheme requirements and competent referral channels.",
  },
] as const;
export function findFiqhReferences(query: string) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return fiqhReferences.filter((r) =>
    terms.every((t) =>
      [r.topic, r.authority, r.jurisdiction, r.kind, r.locator, r.exercise]
        .join(" ")
        .toLowerCase()
        .includes(t),
    ),
  );
}
