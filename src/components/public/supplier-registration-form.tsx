"use client";

import { useActionState } from "react";
import { Alert, Button, Input, Label, Textarea } from "@/components/ui/primitives";
import {
  submitSupplierRegistrationAction,
  type SupplierRegistrationState,
} from "@/app/(public)/actions";

const INITIAL_STATE: SupplierRegistrationState = { error: null, submitted: false };

export function SupplierRegistrationForm({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState(
    submitSupplierRegistrationAction,
    INITIAL_STATE,
  );

  if (state.submitted) {
    return (
      <Alert tone="success">
        Your registration request has been recorded. AZKAR will contact you to complete the supplier
        onboarding.
      </Alert>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="token" value={token} />

      {state.error ? <Alert tone="danger">{state.error}</Alert> : null}

      <div className="flex flex-col gap-1">
        <Label htmlFor="companyName">Company name</Label>
        <Input id="companyName" name="companyName" type="text" required />
      </div>
      <div className="flex flex-col gap-1">
        <Label htmlFor="submitterName">Contact name</Label>
        <Input id="submitterName" name="submitterName" type="text" required />
      </div>
      <div className="flex flex-col gap-1">
        <Label htmlFor="submitterEmail">Contact email</Label>
        <Input id="submitterEmail" name="submitterEmail" type="email" required />
      </div>
      <div className="flex flex-col gap-1">
        <Label htmlFor="message">Message</Label>
        <Textarea id="message" name="message" rows={4} />
      </div>
      <label className="flex items-start gap-2 text-sm text-tq-mut">
        <input type="checkbox" name="declaration" value="true" className="mt-1" />
        <span>
          I confirm that the information provided is accurate and that I am authorised to act for
          the company named above.
        </span>
      </label>

      <Button type="submit" disabled={pending}>
        {pending ? "Sending…" : "Submit registration"}
      </Button>
    </form>
  );
}
