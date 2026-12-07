"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { countries } from "@/lib/domain/countries";
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
} from "@/components/ui/primitives";

export function SignupForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setError(null);

    const form = new FormData(event.currentTarget);
    const payload = {
      organizationName: String(form.get("organizationName") ?? ""),
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
      country: String(form.get("country") ?? "Malaysia"),
      industrySize: String(form.get("industrySize") ?? "LARGE_INDUSTRY_HAS"),
    };

    const response = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const body = (await response.json().catch(() => ({}))) as { error?: string };
      setError(
        body.error === "EMAIL_TAKEN"
          ? "That email address is already registered."
          : "Please check the form: every field is required and the password needs 8 characters."
      );
      setPending(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create your organisation</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="space-y-4">
          {error ? <Alert tone="danger">{error}</Alert> : null}

          <div>
            <Label htmlFor="organizationName">Organisation name</Label>
            <div className="mt-1.5">
              <Input id="organizationName" name="organizationName" required />
            </div>
          </div>

          <div>
            <Label htmlFor="name">Your name</Label>
            <div className="mt-1.5">
              <Input id="name" name="name" autoComplete="name" required />
            </div>
          </div>

          <div>
            <Label htmlFor="email">Work email</Label>
            <div className="mt-1.5">
              <Input id="email" name="email" type="email" autoComplete="email" required />
            </div>
          </div>

          <div>
            <Label htmlFor="password">Password</Label>
            <div className="mt-1.5">
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </div>
            <p className="mt-1 text-xs text-tq-mut">At least 8 characters.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="country">Country / territory of organisation</Label>
              <div className="mt-1.5">
                <Select id="country" name="country" defaultValue="Malaysia">
                  {countries.map(({code,name}) => <option key={code} value={name}>{name}</option>)}
                </Select>
              </div>
              <p className="mt-1 text-xs text-tq-mut">Registration location does not establish JAKIM certification eligibility.</p>
            </div>
            <div>
              <Label htmlFor="industrySize">Business size</Label>
              <div className="mt-1.5">
                <Select id="industrySize" name="industrySize" defaultValue="LARGE_INDUSTRY_HAS">
                  <option value="LARGE_INDUSTRY_HAS">Large industry (HAS)</option>
                  <option value="SMALL_INDUSTRY_IHCS">Small industry (IHCS)</option>
                </Select>
              </div>
            </div>
          </div>

          <Button type="submit" disabled={pending} className="w-full">
            {pending ? "Creating…" : "Create organisation"}
          </Button>
        </form>

        <p className="mt-6 text-sm text-tq-mut">
          Already registered?{" "}
          <Link href="/login" className="font-medium text-tq-ink hover:underline">
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
