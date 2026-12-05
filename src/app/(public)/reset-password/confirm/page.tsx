import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/primitives";
import { Alert } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Reset password",
};

export default function ResetPasswordConfirmPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Confirm your reset link</CardTitle>
      </CardHeader>
      <CardContent>
        <Alert tone="info">
          Open the link from your reset email on this device to choose a new password.
        </Alert>
      </CardContent>
    </Card>
  );
}
