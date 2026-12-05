import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Changelog",
};

const ENTRIES = [
  {
    version: "3.0.0",
    date: "2026-12-05",
    changes: [
      "Reconstruction edition built from the recovered route tree, data model, design tokens and API contracts.",
      "Session cookie contract reproduced with server-side refresh and refresh-token rotation.",
      "Dashboard widgets rebuilt against the captured accessibility tree.",
    ],
  },
];

export default function ChangelogPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight text-tq-ink">Changelog</h1>
      {ENTRIES.map((entry) => (
        <Card key={entry.version}>
          <CardHeader>
            <CardTitle>
              {entry.version} <span className="text-sm font-normal text-tq-mut">{entry.date}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-1 pl-5 text-sm text-tq-mut">
              {entry.changes.map((change) => (
                <li key={change}>{change}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
