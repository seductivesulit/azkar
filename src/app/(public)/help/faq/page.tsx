import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "FAQ",
};

const FAQ = [
  {
    question: "What does the readiness score measure?",
    answer:
      "An estimate built from eight pillars — certificates, documents, audits, suppliers, raw materials, traceability, the halal management system and personnel. The official status is determined by JAKIM during the audit.",
  },
  {
    question: "Who must be the Halal Executive?",
    answer:
      "A permanently employed Muslim appointed by the organisation. Under MHMS 2020 the Halal Executive signs the Halal Policy and approves the internal halal audit, and the role is reserved to that person once designated.",
  },
  {
    question: "How often must internal halal audits happen?",
    answer:
      "At least once a year per premises, and twice a year for large industry (HAS) operations. Track the cycle from the Audits register.",
  },
  {
    question: "What is the difference between HAS and IHCS?",
    answer:
      "HAS applies to large industry and requires the full internal halal assurance system. IHCS applies to small industry and replaces the manual and committee with a simplified system aligned to the risk of the operation.",
  },
  {
    question: "How is document coverage calculated?",
    answer:
      "The six key HAS documents — manual, audit report, laboratory analysis, halal certificate, Sertu record and ingredient specification — each contribute to the coverage ratio, and missing mandatory documents are flagged.",
  },
];

export default function FaqPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight text-tq-ink">
        Frequently asked questions
      </h1>
      {FAQ.map((entry) => (
        <Card key={entry.question}>
          <CardHeader>
            <CardTitle>{entry.question}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-tq-mut">{entry.answer}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
