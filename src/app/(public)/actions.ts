"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";

export interface SupplierRegistrationState {
  error: string | null;
  submitted: boolean;
}

export async function submitSupplierRegistrationAction(
  _previousState: SupplierRegistrationState,
  formData: FormData,
): Promise<SupplierRegistrationState> {
  const token = String(formData.get("token") ?? "");
  const submitterName = String(formData.get("submitterName") ?? "").trim();
  const submitterEmail = String(formData.get("submitterEmail") ?? "").trim();
  const companyName = String(formData.get("companyName") ?? "").trim();
  const accepted = formData.get("declaration") === "true";

  if (!submitterName || !submitterEmail || !companyName) {
    return { error: "Company, contact name and email are required.", submitted: false };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(submitterEmail)) {
    return { error: "Enter a valid email address.", submitted: false };
  }
  if (!accepted) {
    return { error: "Accept the declaration before submitting.", submitted: false };
  }

  try {
    await prisma.support_tickets.create({
      data: {
        subject: `Supplier registration — ${companyName}`,
        description: [
          `Company: ${companyName}`,
          `Contact: ${submitterName}`,
          `Email: ${submitterEmail}`,
          `Registration token: ${token}`,
        ].join("\n"),
        category: "SUPPLIER_REGISTRATION",
        priority: "NORMAL",
        status: "OPEN",
        module: "SUPPLIER_PORTAL",
        pageUrl: `/register/${token}`,
      },
    });
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "The registration could not be recorded. Please try again.",
      submitted: false,
    };
  }

  revalidatePath(`/register/${token}`);
  return { error: null, submitted: true };
}
