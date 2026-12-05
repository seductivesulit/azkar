import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Contact",
};

export default function ContactPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight text-tq-ink">Contact</h1>
      <Card>
        <CardHeader>
          <CardTitle>Support</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-tq-mut">
            Use the Feedback Center in the bottom-right corner of the workspace to report a problem or
            request a feature. For certification questions, contact JAKIM directly — the readiness
            score shown in AZKAR is informative only.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
