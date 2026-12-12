import assert from "node:assert/strict";
import {
  institutionalOperator,
  validateDeclaration,
} from "../src/lib/domain/institutional-governance";
assert.equal(institutionalOperator.domicile, "Hong Kong");
assert.equal(institutionalOperator.institutionalOrigin, "Malaysia");
assert.equal(institutionalOperator.fhcb, false);
assert.deepEqual(
  validateDeclaration("Hong Kong", {
    operatingCountry: "China",
    targetMarket: "Malaysia",
    pathway: "DIRECT_JAKIM",
  }),
  { operatingCountry: "China", targetMarket: "Malaysia", pathway: "DIRECT_JAKIM" },
);
assert.equal(validateDeclaration("Kazakhstan", {}).pathway, "DIRECT_JAKIM");
assert.throws(() => validateDeclaration("Malaysia", { pathway: "FHCB" }));
assert.throws(() => validateDeclaration("China", { targetMarket: "not a country" }));
console.log("PASS international institutional governance and declared pathway validation");
