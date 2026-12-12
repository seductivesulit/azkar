import "server-only";
import { prisma } from "../../db";
import { createAiLedger } from "./quota-store";
export const { reserveQuota, auditEvaluation } = createAiLedger(prisma);
