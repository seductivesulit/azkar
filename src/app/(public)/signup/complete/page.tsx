import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/primitives";
import { Alert } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Account created",
};

export default function SignupCompletePage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Your organisation is ready</CardTitle>
      </CardHeader>
      <CardContent>
        <Alert tone="success">
          Complete your organisation profile, designate a Halal Executive and enter your first
          certificate to unlock your JAKIM readiness score.
        </Alert>
      </CardContent>
    </Card>
  );
}
