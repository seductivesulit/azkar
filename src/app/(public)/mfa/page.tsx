import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/primitives";
import { Alert } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Two-factor authentication",
};

export default function MfaPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Two-factor authentication</CardTitle>
      </CardHeader>
      <CardContent>
        <Alert tone="info">
          Multi-factor authentication is configured per account by your organisation administrator.
        </Alert>
      </CardContent>
    </Card>
  );
}
