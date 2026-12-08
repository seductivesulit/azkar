import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { Card, CardContent } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <Card>
          <CardContent className="h-64" />
        </Card>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
