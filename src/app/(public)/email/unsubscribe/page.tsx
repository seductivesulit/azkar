import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/primitives";
import { Alert } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Email preferences",
};

export default function UnsubscribePage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Email preferences</CardTitle>
      </CardHeader>
      <CardContent>
        <Alert tone="info">
          Notification emails are managed from Settings → Notifications. Compliance alerts remain
          available inside the workspace regardless of email delivery.
        </Alert>
      </CardContent>
    </Card>
  );
}
