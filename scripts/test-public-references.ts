import assert from "node:assert/strict";
import {
  lookupRequest,
  referenceUrl,
  retrievePublicReference,
} from "../src/lib/domain/azkar-public-references";
async function main() {
  const input = lookupRequest({
    provider: "food",
    query: "3017620422003",
    language: "en",
    confirmPublic: true,
  });
  assert.equal(referenceUrl(input).hostname, "world.openfoodfacts.org");
  assert.throws(() => lookupRequest({ provider: "food", query: "123", language: "en" }));
  assert.throws(() => referenceUrl({ ...input, query: "https://example.com" }));
  assert.throws(() =>
    referenceUrl({ provider: "quran-verse", query: "../foo:5:3", language: "en" }),
  );
  assert.equal(
    referenceUrl({ provider: "hadith", query: "4560", language: "ms" }).searchParams.get(
      "language",
    ),
    "ms",
  );
  assert.equal(
    referenceUrl({ provider: "quran-verse", query: "english_saheeh:5:3", language: "en" }).hostname,
    "quranenc.com",
  );
  assert.equal(
    referenceUrl({ provider: "quran-catalogue", query: "ms", language: "ms" }).pathname,
    "/api/v1/translations/list/ms/",
  );
  assert.equal(
    referenceUrl({ provider: "compound", query: "citric acid", language: "en" }).hostname,
    "pubchem.ncbi.nlm.nih.gov",
  );
  assert.equal(
    referenceUrl({ provider: "malaysia", query: "fuelprice", language: "en" }).searchParams.get(
      "limit",
    ),
    "5",
  );
  assert.equal(
    referenceUrl({ provider: "malaysia", query: "fuelprice", language: "en" }).pathname,
    "/data-catalogue/",
  );
  const fake: typeof fetch = async (_url, init) => {
    assert.equal(init?.redirect, "error");
    return new Response(JSON.stringify({ status: 1, product: { code: "3017620422003" } }));
  };
  const result = await retrievePublicReference(input, fake);
  assert.match(result.classification, /not official/);
  await assert.rejects(
    retrievePublicReference(input, async () => new Response("", { status: 429 })),
    /UPSTREAM_LIMIT/,
  );
  await assert.rejects(
    retrievePublicReference(input, async () => new Response(JSON.stringify({ status: 0 }))),
    /NOT_FOUND/,
  );
  await assert.rejects(
    retrievePublicReference(input, async () => new Response("x".repeat(524289))),
    /RESPONSE_TOO_LARGE/,
  );
  await assert.rejects(
    retrievePublicReference(
      { provider: "hadith", query: "4560", language: "en" },
      async () => new Response(JSON.stringify({ id: "999", hadeeth: "example" })),
    ),
    /UPSTREAM_UNAVAILABLE/,
  );
  const h = await retrievePublicReference(
    { provider: "hadith", query: "4560", language: "ms" },
    async () => new Response(JSON.stringify({ id: "4560", hadeeth: "synthetic test" })),
  );
  assert.equal(h.publisher, "HadeethEnc hadith");
  console.log("Public reference adapter checks passed");
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
