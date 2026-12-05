import type { Metadata } from "next";
import { Alert, Card, CardContent, CardHeader, CardTitle } from "@/components/ui/primitives";
import { SupplierRegistrationForm } from "@/components/public/supplier-registration-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Supplier registration",
};

export default async function SupplierRegistrationPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-tq-ink">Supplier registration</h1>
        <p className="mt-1 text-sm text-tq-mut">
          Register your company to receive halal document requests from AZKAR customers.
        </p>
      </div>

      <Alert tone="info">
        This registration link is personal. Share it only with the person who manages your halal
        documentation.
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>Your company</CardTitle>
        </CardHeader>
        <CardContent>
          <SupplierRegistrationForm token={token} />
        </CardContent>
      </Card>
    </div>
  );
}
