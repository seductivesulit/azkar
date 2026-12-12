import assert from "node:assert/strict";
import { fitRiskModel, predict, type Observation } from "../src/lib/domain/azkar-forecast";
assert.equal(fitRiskModel([], "2030-01-01").model, null);
const data: Observation[] = Array.from({ length: 220 }, (_, i) => {
  const d = new Date(Date.UTC(2020, 0, 1 + i * 4)),
    due = new Date(d.getTime() + 86400000 * 2);
  return {
    id: String(i),
    assignedAt: d.toISOString(),
    dueDate: due.toISOString().slice(0, 10),
    priority: i % 2 ? "critical" : "low",
    category: "General",
    dependency: false,
    late: (i % 2) as 0 | 1,
  };
});
const fit = fitRiskModel(data, "2030-01-01");
assert(fit.model?.eligible);
assert(fit.model.auc > 0.9);
assert(fit.model.brier < fit.model.baselineBrier);
assert((predict(fit.model, data[1]) ?? 0) > (predict(fit.model, data[0]) ?? 1));
assert.equal(
  fitRiskModel(
    data.map((o) => ({ ...o, late: 0 })),
    "2030-01-01",
  ).model,
  null,
);
console.log(
  "PASS predictive model temporal split, calibration proxy, discrimination, prediction and abstention (synthetic fixture only)",
);
