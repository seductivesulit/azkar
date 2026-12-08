import assert from "node:assert/strict";
import { countries, countryCodes, isCountryName } from "../src/lib/domain/countries";
assert.equal(countryCodes.length, 249);
assert.equal(new Set(countryCodes).size, 249);
assert.equal(new Set(countries.map((c) => c.name)).size, 249);
for (const name of [
  "Malaysia",
  "Singapore",
  "Indonesia",
  "Thailand",
  "China",
  "Hong Kong",
  "Kazakhstan",
  "United Arab Emirates",
  "Saudi Arabia",
  "United Kingdom",
  "United States",
])
  assert(isCountryName(name), name);
assert(!isCountryName(""));
assert(!isCountryName("not a country"));
console.log("PASS global country/territory registration catalogue: " + countries.length);
