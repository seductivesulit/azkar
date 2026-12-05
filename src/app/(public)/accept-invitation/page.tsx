import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/primitives";
import { Alert } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Accept invitation",
};

export default function AcceptInvitationPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Accept your invitation</CardTitle>
      </CardHeader>
      <CardContent>
        <Alert tone="info">
          Invitations are issued by an organisation administrator. Open the invitation link from your
          email to join the workspace.
        </Alert>
      </CardContent>
    </Card>
  );
}
