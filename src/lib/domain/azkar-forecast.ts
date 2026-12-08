// Predicts missed initial internal task approval deadline, never Halal certification outcome.
export type Observation = {
  id: string;
  assignedAt: string;
  dueDate: string;
  priority: string;
  category: string;
  dependency: boolean;
  late: 0 | 1;
};
export type TaskFeatures = Omit<Observation, "id" | "late">;
export type RiskModel = {
  version: "late-approval-v1";
  weights: number[];
  training: number;
  holdout: number;
  lateTraining: number;
  lateHoldout: number;
  brier: number;
  baselineBrier: number;
  auc: number;
  cutoff: string;
  eligible: boolean;
};
const day = 86400000;
const sigmoid = (z: number) => 1 / (1 + Math.exp(-Math.max(-35, Math.min(35, z))));
export function deadline(due: string) {
  return Date.parse(due + "T23:59:59.999+08:00");
}
export function features(t: TaskFeatures) {
  const lead = Math.max(0, Math.min(90, (deadline(t.dueDate) - Date.parse(t.assignedAt)) / day));
  return [
    1,
    Math.log1p(lead) / Math.log(91),
    t.priority === "critical" ? 1 : 0,
    t.priority === "high" ? 1 : 0,
    t.dependency ? 1 : 0,
    ["CAPA", "Material change", "Process change"].includes(t.category) ? 1 : 0,
    ["Training", "Internal audit", "Regulatory review"].includes(t.category) ? 1 : 0,
  ];
}
export function predict(m: RiskModel, t: TaskFeatures) {
  if (!m.eligible) return null;
  return sigmoid(features(t).reduce((s, x, i) => s + x * m.weights[i], 0));
}
function auc(p: number[], y: number[]) {
  let wins = 0,
    pairs = 0;
  for (let i = 0; i < y.length; i++)
    if (y[i] === 1)
      for (let j = 0; j < y.length; j++)
        if (y[j] === 0) {
          pairs++;
          wins += p[i] > p[j] ? 1 : p[i] === p[j] ? 0.5 : 0;
        }
  return pairs ? wins / pairs : 0;
}
export function fitRiskModel(
  observations: Observation[],
  now: string,
): { status: string; reason: string; observed: number; model: RiskModel | null } {
  const nowMs = Date.parse(now);
  const dedup = new Map<string, Observation>();
  for (const o of observations) {
    if (
      !o.id ||
      ![0, 1].includes(o.late) ||
      !Number.isFinite(deadline(o.dueDate)) ||
      !Number.isFinite(Date.parse(o.assignedAt)) ||
      Date.parse(o.assignedAt) > deadline(o.dueDate) ||
      deadline(o.dueDate) >= nowMs
    )
      continue;
    if (dedup.has(o.id)) throw Error("Duplicate observation");
    dedup.set(o.id, o);
  }
  const sorted = [...dedup.values()].sort(
    (a, b) => a.assignedAt.localeCompare(b.assignedAt) || a.id.localeCompare(b.id),
  );
  const no = (reason: string) => ({
    status: "insufficient-or-unvalidated",
    reason,
    observed: sorted.length,
    model: null,
  });
  if (sorted.length < 120) return no("At least 120 matured, observed tasks required.");
  const cutoff = sorted[Math.floor(sorted.length * 0.7)].assignedAt,
    train = sorted.filter((o) => deadline(o.dueDate) < Date.parse(cutoff)),
    test = sorted.filter((o) => o.assignedAt >= cutoff);
  const positives = (a: Observation[]) => a.reduce((s, o) => s + o.late, 0);
  const pt = positives(train),
    pv = positives(test);
  if (
    train.length < 70 ||
    test.length < 30 ||
    Math.min(pt, train.length - pt) < 20 ||
    Math.min(pv, test.length - pv) < 10
  )
    return no(
      "Temporal separation or outcome diversity insufficient; no risk probability published.",
    );
  const X = train.map(features),
    w = Array(X[0].length).fill(0) as number[];
  for (let epoch = 0; epoch < 500; epoch++) {
    const g = w.map(() => 0);
    for (let i = 0; i < X.length; i++) {
      const p = sigmoid(X[i].reduce((s, x, j) => s + x * w[j], 0)),
        err = p - train[i].late;
      X[i].forEach((x, j) => (g[j] += x * err));
    }
    w.forEach((_, j) => {
      w[j] -= 0.18 * (g[j] / X.length + (j === 0 ? 0 : 0.015 * w[j]));
    });
  }
  const ps = test.map((o) => sigmoid(features(o).reduce((s, x, j) => s + x * w[j], 0))),
    ys = test.map((o) => o.late),
    prior = pt / train.length,
    brier = ps.reduce((s, p, i) => s + (p - ys[i]) ** 2, 0) / ys.length,
    baselineBrier = ys.reduce<number>((s, y) => s + (prior - y) ** 2, 0) / ys.length,
    area = auc(ps, ys);
  const eligible = brier < baselineBrier * 0.95 && area >= 0.65;
  const model: RiskModel = {
    version: "late-approval-v1",
    weights: w,
    training: train.length,
    holdout: test.length,
    lateTraining: pt,
    lateHoldout: pv,
    brier,
    baselineBrier,
    auc: area,
    cutoff,
    eligible,
  };
  return {
    status: eligible ? "shadow-validated" : "holdout-rejected",
    reason: eligible
      ? "Temporal holdout exceeds the prevalence baseline; decision support only, requires prospective review."
      : "Model failed the minimum holdout discrimination or Brier gate.",
    observed: sorted.length,
    model,
  };
}
