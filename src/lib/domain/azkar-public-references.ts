export const providers = [
  {
    id: "quran-catalogue",
    name: "QuranEnc translations",
    hint: "Language: en, ms or ar",
    example: "en",
    terms: "https://quranenc.com/en/home/api",
  },
  {
    id: "quran-verse",
    name: "QuranEnc verse",
    hint: "Translation key, surah and ayah separated by colons (choose a key from the translation catalogue)",
    example: "english_saheeh:5:3",
    terms: "https://quranenc.com/en/home/api",
  },
  {
    id: "hadith",
    name: "HadeethEnc hadith",
    hint: "Publisher hadith ID",
    example: "4560",
    terms: "https://hadeethenc.com/",
  },
  {
    id: "food",
    name: "Open Food Facts",
    hint: "Public product barcode",
    example: "3017620422003",
    terms: "https://world.openfoodfacts.org/terms-of-use",
  },
  {
    id: "compound",
    name: "PubChem",
    hint: "Public chemical name",
    example: "citric acid",
    terms: "https://pubchem.ncbi.nlm.nih.gov/docs/programmatic-access",
  },
  {
    id: "malaysia",
    name: "Malaysia Open Data",
    hint: "Public dataset ID",
    example: "fuelprice",
    terms: "https://developer.data.gov.my/",
  },
] as const;
export type Provider = (typeof providers)[number]["id"];
export type Lookup = { provider: Provider; query: string; language: "en" | "ms" };
export function lookupRequest(value: unknown): Lookup {
  if (!value || typeof value !== "object") throw Error("INVALID_QUERY");
  const x = value as Record<string, unknown>;
  if (
    !providers.some((p) => p.id === x.provider) ||
    typeof x.query !== "string" ||
    !x.query.trim() ||
    x.query.length > 100 ||
    !["en", "ms"].includes(String(x.language)) ||
    x.confirmPublic !== true
  )
    throw Error("INVALID_QUERY");
  return {
    provider: x.provider as Provider,
    query: x.query.trim(),
    language: x.language as Lookup["language"],
  };
}
export function referenceUrl({ provider, query, language }: Lookup): URL {
  const invalid = () => {
    throw Error("INVALID_QUERY");
  };
  switch (provider) {
    case "quran-catalogue":
      if (!/^[a-z]{2,3}$/.test(query)) return invalid();
      return new URL("https://quranenc.com/api/v1/translations/list/" + query + "/");
    case "quran-verse": {
      const m = query.match(/^([a-zA-Z0-9_-]{1,64}):([1-9]\d{0,2}):([1-9]\d{0,2})$/);
      if (!m || Number(m[2]) > 114 || Number(m[3]) > 286) return invalid();
      return new URL(
        "https://quranenc.com/api/v1/translation/aya/" + m[1] + "/" + m[2] + "/" + m[3],
      );
    }
    case "hadith": {
      if (!/^[1-9]\d{0,8}$/.test(query)) return invalid();
      const u = new URL("https://hadeethenc.com/api/v1/hadeeths/one/");
      u.searchParams.set("language", language);
      u.searchParams.set("id", query);
      return u;
    }
    case "food": {
      if (!/^\d{8,14}$/.test(query)) return invalid();
      const u = new URL("https://world.openfoodfacts.org/api/v2/product/" + query + ".json");
      u.searchParams.set(
        "fields",
        "code,product_name,brands,ingredients_text,ingredients_analysis_tags,allergens_tags,additives_tags,labels_tags,last_modified_t",
      );
      return u;
    }
    case "compound":
      if (!/^[\p{L}\p{N}][\p{L}\p{N} .(),+_-]{0,79}$/u.test(query)) return invalid();
      return new URL(
        "https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/" +
          encodeURIComponent(query) +
          "/property/MolecularFormula,MolecularWeight,IUPACName/JSON",
      );
    case "malaysia": {
      if (!/^[a-zA-Z0-9_]{1,80}$/.test(query)) return invalid();
      const u = new URL("https://api.data.gov.my/data-catalogue/");
      u.searchParams.set("id", query);
      u.searchParams.set("limit", "5");
      return u;
    }
  }
}
export async function retrievePublicReference(input: Lookup, request: typeof fetch = fetch) {
  const url = referenceUrl(input);
  const provider = providers.find((p) => p.id === input.provider)!;
  const response = await request(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": "AZKAR/3.0 (https://github.com/seductivesulit/azkar)",
    },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok)
    throw Error(
      response.status === 404
        ? "NOT_FOUND"
        : response.status === 429 || response.status === 503
          ? "UPSTREAM_LIMIT"
          : "UPSTREAM_UNAVAILABLE",
    );
  if (!response.body) throw Error("UPSTREAM_UNAVAILABLE");
  const reader = response.body.getReader(),
    decoder = new TextDecoder();
  let size = 0,
    body = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 512 * 1024) {
        await reader.cancel();
        throw Error("RESPONSE_TOO_LARGE");
      }
      body += decoder.decode(value, { stream: true });
    }
    body += decoder.decode();
  } finally {
    reader.releaseLock();
  }
  const data: unknown = JSON.parse(body);
  if (
    input.provider === "food" &&
    (!data || typeof data !== "object" || !("status" in data) || data.status !== 1)
  )
    throw Error("NOT_FOUND");
  if (
    input.provider === "hadith" &&
    (!data ||
      typeof data !== "object" ||
      !("id" in data) ||
      String(data.id) !== input.query ||
      !("hadeeth" in data) ||
      typeof data.hadeeth !== "string")
  )
    throw Error("UPSTREAM_UNAVAILABLE");
  if (
    input.provider === "quran-catalogue" &&
    !Array.isArray(data) &&
    (!data ||
      typeof data !== "object" ||
      !("translations" in data) ||
      !Array.isArray(data.translations))
  )
    throw Error("UPSTREAM_UNAVAILABLE");
  if (
    input.provider === "quran-verse" &&
    (!data ||
      typeof data !== "object" ||
      !("result" in data) ||
      !data.result ||
      typeof data.result !== "object")
  )
    throw Error("UPSTREAM_UNAVAILABLE");
  if (
    input.provider === "compound" &&
    (!data || typeof data !== "object" || !("PropertyTable" in data))
  )
    throw Error("UPSTREAM_UNAVAILABLE");
  if (input.provider === "malaysia" && !Array.isArray(data)) throw Error("UPSTREAM_UNAVAILABLE");
  return {
    publisher: provider.name,
    sourceUrl: url.toString(),
    terms: provider.terms,
    retrievedAt: new Date().toISOString(),
    classification: "Supplementary public reference; not official Halal certification evidence.",
    data,
  };
}
