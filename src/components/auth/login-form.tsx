"use client";

import { useState, useSyncExternalStore } from "react";
import { safeInternalPath } from "@/lib/domain/safe-navigation";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
} from "@/components/ui/primitives";

const subscribeHydration = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

export function LoginForm() {
  const hydrated = useSyncExternalStore(subscribeHydration, clientReady, serverReady);
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const redirectTo = safeInternalPath(searchParams.get("redirectTo"));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setPending(true);
    setError(null);

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const body = (await response.json().catch(() => ({}))) as { error?: string };
      setError(
        body.error === "INVALID_CREDENTIALS"
          ? "Invalid email or password."
          : "Sign-in failed. Please try again.",
      );
      setPending(false);
      return;
    }

    router.push(redirectTo);
    router.refresh();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sign in to AZKAR</CardTitle>
      </CardHeader>
      <CardContent>
        <form method="post" onSubmit={submit} className="space-y-4">
          {error ? <Alert tone="danger">{error}</Alert> : null}

          <div>
            <Label htmlFor="email">Work email</Label>
            <div className="mt-1.5">
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <Link href="/forgot-password" className="text-xs text-tq-mut hover:text-tq-ink">
                Forgot password?
              </Link>
            </div>
            <div className="mt-1.5">
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>
          </div>

          <Button type="submit" disabled={!hydrated || pending} className="w-full">
            {pending ? "Signing in…" : "Sign in"}
          </Button>
        </form>

        <p className="mt-6 text-sm text-tq-mut">
          No organisation yet?{" "}
          <Link href="/signup" className="font-medium text-tq-ink hover:underline">
            Create an account
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
