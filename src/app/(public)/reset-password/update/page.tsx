import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { Card, CardContent } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Update password",
};

export default function ResetPasswordUpdatePage() {
  return (
    <Suspense
      fallback={
        <Card>
          <CardContent className="h-48" />
        </Card>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
