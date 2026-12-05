export type Curriculum={id:string;title:string;roles:string;duration:string;objectives:string[];capstone:string;units:string[];questions:{id:string;prompt:string;choices:string[];correct:number;explanation:string}[]};
export const curriculumVersion="2026-12-06-v1";
export const curricula:Curriculum[]=[
  {
    "id": "executive",
    "title": "Halal Executive and IHC",
    "roles": "Executive, committee, management",
    "duration": "7-day internal study pathway; not HPB course duration",
    "objectives": [
      "Explain the certification authority and scope boundaries",
      "Determine HAS/IHCS applicability with source references",
      "Lead committee meetings and manage risks",
      "Plan internal audits, actions and management review"
    ],
    "capstone": "Develop a site-specific executive action plan with role assignments, policy, organization chart, committee terms, annual calendar and risk escalation.",
    "units": [
      "Governance and applicability",
      "Role and authority",
      "Audit and CAPA",
      "Management review"
    ],
    "questions": [
      {
        "id": "executive-1",
        "prompt": "A qualified HE has five years of management experience but no diploma. What is the correct evaluation?",
        "choices": [
          "Verify the experience alternative and all other applicable conditions",
          "Reject automatically for no diploma",
          "Accept without checking other conditions"
        ],
        "correct": 0,
        "explanation": "MHMS 2020 5(3)(a) includes an experience alternative; other conditions remain."
      },
      {
        "id": "executive-2",
        "prompt": "A committee member proposes using a high score to release an unidentified lot.",
        "choices": [
          "Release because the score is high",
          "Delete the discrepancy",
          "Hold and reconcile the lot before release"
        ],
        "correct": 2,
        "explanation": "Control of actual evidence takes priority over a numerical score."
      },
      {
        "id": "executive-3",
        "prompt": "How should committee decisions be documented?",
        "choices": [
          "Record decisions after audit without dates",
          "Record agenda, decisions, owner and follow-up",
          "Keep informal messages only"
        ],
        "correct": 1,
        "explanation": "Maintain contemporaneous committee evidence."
      },
      {
        "id": "executive-4",
        "prompt": "For HAS, what is the minimum internal audit frequency under the 2020 text?",
        "choices": [
          "Once per year at each branch/network",
          "Exactly twice per year for every business",
          "Only before renewal"
        ],
        "correct": 0,
        "explanation": "MHMS 5(5)(b); reconcile subsequent amendments."
      },
      {
        "id": "executive-5",
        "prompt": "An employee cannot perform the assigned HCP check.",
        "choices": [
          "Ignore missed checks",
          "Backdate a signature",
          "Escalate, contain and arrange qualified cover"
        ],
        "correct": 2,
        "explanation": "Operational competence and evidence integrity matter."
      },
      {
        "id": "executive-6",
        "prompt": "What makes HAS review useful?",
        "choices": [
          "A report without decisions",
          "Evaluation of HAS and committee effectiveness with management endorsement",
          "A copied certificate"
        ],
        "correct": 1,
        "explanation": "MHMS 5(10)."
      }
    ]
  },
  {
    "id": "has",
    "title": "HAS implementation",
    "roles": "Executive, committee, process owners",
    "duration": "Six guided learning sessions",
    "objectives": [
      "Build a site-specific HAS manual",
      "Identify HCPs with process and floor plans",
      "Control materials and traceability",
      "Evaluate effectiveness and close nonconformities"
    ],
    "capstone": "Prepare a complete manual outline, actual process map, HCP risk plan, material register and review record.",
    "units": [
      "Manual and policy",
      "Risk/HCP",
      "Material and traceability",
      "Verification"
    ],
    "questions": [
      {
        "id": "has-1",
        "prompt": "Which manual is defensible?",
        "choices": [
          "One matching actual operations and current procedures",
          "A generic manual copied unchanged",
          "A manual without approval"
        ],
        "correct": 0,
        "explanation": "MHMS 5(1)."
      },
      {
        "id": "has-2",
        "prompt": "What should HCP identification use?",
        "choices": [
          "Product brand only",
          "A generic checklist alone",
          "Process/service flow and floor plan"
        ],
        "correct": 2,
        "explanation": "MHMS 5(6.1)."
      },
      {
        "id": "has-3",
        "prompt": "A critical material changes supplier.",
        "choices": [
          "Update only at renewal",
          "Hold affected use pending source and change review",
          "Assume same trade name means same status"
        ],
        "correct": 1,
        "explanation": "Verify changed source and declarations."
      },
      {
        "id": "has-4",
        "prompt": "A control plan omits responsibility.",
        "choices": [
          "Specify method, frequency, owner, correction and record",
          "Keep it as is",
          "Use the auditor as permanent owner"
        ],
        "correct": 0,
        "explanation": "MHMS 5(6.2)."
      },
      {
        "id": "has-5",
        "prompt": "A mock recall fails reconciliation.",
        "choices": [
          "Mark success because exercise occurred",
          "Discard batch records",
          "Record the discrepancy, investigate and retest"
        ],
        "correct": 2,
        "explanation": "Test actual effectiveness."
      },
      {
        "id": "has-6",
        "prompt": "When should management review use verified evidence?",
        "choices": [
          "Never",
          "During review of effectiveness and actions",
          "Only after audit findings become public"
        ],
        "correct": 1,
        "explanation": "MHMS 5(10)."
      }
    ]
  },
  {
    "id": "ihcs",
    "title": "IHCS implementation",
    "roles": "Small/micro business operators and coordinators",
    "duration": "Four guided learning sessions",
    "objectives": [
      "Identify scheme and category",
      "Write policy and applicable risk/material procedures",
      "Establish traceability and records",
      "Prepare a proportionate evidence pack"
    ],
    "capstone": "Build an IHCS manual with operationally accurate policy, control procedure, traceability flow and a sample genuine or clearly labelled simulated record.",
    "units": [
      "Applicability",
      "Policy",
      "Control procedures",
      "Traceability"
    ],
    "questions": [
      {
        "id": "ihcs-1",
        "prompt": "What are the core IHCS components?",
        "choices": [
          "Only a policy poster",
          "A mandatory full HAS manual in every case",
          "Policy, materials and/or risk procedures, traceability"
        ],
        "correct": 2,
        "explanation": "MHMS 6 and scheme-specific 7."
      },
      {
        "id": "ihcs-2",
        "prompt": "Which controls apply to a small logistics business?",
        "choices": [
          "No controls",
          "Applicable risk procedures and traceability plus policy",
          "Food formulation rules only"
        ],
        "correct": 1,
        "explanation": "MHMS 7(4)(b)."
      },
      {
        "id": "ihcs-3",
        "prompt": "A premises category is unknown.",
        "choices": [
          "Resolve category and applicable guidance before selecting regime",
          "Choose IHCS by default",
          "Use certificate expiry as category"
        ],
        "correct": 0,
        "explanation": "Classification must be evidence-based."
      },
      {
        "id": "ihcs-4",
        "prompt": "A policy is not communicated.",
        "choices": [
          "File it without use",
          "Remove it",
          "Communicate and record implementation"
        ],
        "correct": 2,
        "explanation": "A documented policy is not sufficient by itself."
      },
      {
        "id": "ihcs-5",
        "prompt": "A delivery cannot be traced.",
        "choices": [
          "Use supplier name only",
          "Contain, reconcile source and destination, record action",
          "Guess lot identity"
        ],
        "correct": 1,
        "explanation": "Traceability requires identifiable records."
      },
      {
        "id": "ihcs-6",
        "prompt": "What does an illustrative record demonstrate?",
        "choices": [
          "How to record evidence, not actual historical compliance",
          "An official audit outcome",
          "Proof a control occurred"
        ],
        "correct": 0,
        "explanation": "Separate practice from genuine records."
      }
    ]
  },
  {
    "id": "portal",
    "title": "MYeHALAL and MyHALALINGREDIENTS preparation",
    "roles": "Application administrators, executive",
    "duration": "Five guided learning sessions",
    "objectives": [
      "Map company and premises identifiers",
      "Reconcile product/material data and evidence",
      "Prepare manual upload package and checklist",
      "Record actual submission externally and manage corrections"
    ],
    "capstone": "Prepare a reconciled applicant worksheet, product/service list, ingredient evidence index and portal submission checklist; do not enter live portal credentials into AZKAR.",
    "units": [
      "Applicant data",
      "Material/SKU mapping",
      "Manual submission",
      "Correction"
    ],
    "questions": [
      {
        "id": "portal-1",
        "prompt": "AZKAR generates a package. What follows?",
        "choices": [
          "Applicant verifies and manually submits in the official portal",
          "AZKAR awards certification",
          "AZKAR submits automatically"
        ],
        "correct": 0,
        "explanation": "AZKAR is a preparation platform."
      },
      {
        "id": "portal-2",
        "prompt": "A material name differs from the source document.",
        "choices": [
          "Accept a similar name",
          "Delete the source",
          "Reconcile manufacturer, specification and scope"
        ],
        "correct": 2,
        "explanation": "Verify exact material identity."
      },
      {
        "id": "portal-3",
        "prompt": "A portal screen changes.",
        "choices": [
          "Invent a field",
          "Check current official instructions",
          "Use old screenshots as binding law"
        ],
        "correct": 1,
        "explanation": "Portal workflows can change."
      },
      {
        "id": "portal-4",
        "prompt": "A required attachment is missing.",
        "choices": [
          "Mark pending and obtain the genuine attachment",
          "Generate a fake certificate",
          "Submit a blank as evidence"
        ],
        "correct": 0,
        "explanation": "No fabricated evidence."
      },
      {
        "id": "portal-5",
        "prompt": "A user supplies a portal password in a question.",
        "choices": [
          "Send it to AI provider",
          "Store it in notes",
          "Remove it and direct them to secure official access"
        ],
        "correct": 2,
        "explanation": "Credential minimization."
      },
      {
        "id": "portal-6",
        "prompt": "How record real submission?",
        "choices": [
          "Guess a reference",
          "Actual reference, date and truthful status after external submission",
          "Mark submitted immediately after export"
        ],
        "correct": 1,
        "explanation": "Separate preparation from authority activity."
      }
    ]
  },
  {
    "id": "audit",
    "title": "Internal Halal audit and food safety interface",
    "roles": "Internal auditors, executive, QA",
    "duration": "Six guided learning sessions",
    "objectives": [
      "Distinguish Halal and food safety audit objectives",
      "Plan scope, sampling and independence",
      "Triangulate records, interviews and observation",
      "Document findings, root cause and effectiveness"
    ],
    "capstone": "Complete a mock internal audit plan, working papers, interview notes, finding report and CAPA verification; label simulated observations.",
    "units": [
      "Audit scope",
      "Sampling",
      "Findings",
      "CAPA"
    ],
    "questions": [
      {
        "id": "audit-1",
        "prompt": "Can HACCP replace Halal risk control?",
        "choices": [
          "Only if supplier asks",
          "No; relevant controls may inform but Halal risk controls require distinct assessment",
          "Yes in all cases"
        ],
        "correct": 1,
        "explanation": "MHMS 5(6)(b) separates Halal risk determination."
      },
      {
        "id": "audit-2",
        "prompt": "An auditor assesses own process.",
        "choices": [
          "Arrange independent audit coverage",
          "Suppress conflict",
          "Let the operator approve their own finding"
        ],
        "correct": 0,
        "explanation": "Independent review protects integrity."
      },
      {
        "id": "audit-3",
        "prompt": "A record contradicts site observation.",
        "choices": [
          "Ignore observation",
          "Edit the record",
          "Record both and investigate objective evidence"
        ],
        "correct": 2,
        "explanation": "Triangulate evidence."
      },
      {
        "id": "audit-4",
        "prompt": "A corrective action is submitted.",
        "choices": [
          "Close if owner says done",
          "Verify implementation and effectiveness before closure",
          "Close solely on submission"
        ],
        "correct": 1,
        "explanation": "MHMS 5(5)(f), (h)."
      },
      {
        "id": "audit-5",
        "prompt": "A sample is insufficient.",
        "choices": [
          "Explain sampling limits and expand where warranted",
          "Claim complete verification",
          "Invent sampled records"
        ],
        "correct": 0,
        "explanation": "Evidence limitations must remain visible."
      },
      {
        "id": "audit-6",
        "prompt": "Who may conduct an internal audit under the baseline?",
        "choices": [
          "Anyone who attended an unrelated class",
          "Only external regulator in all cases",
          "Check applicable internal or third-party qualification conditions"
        ],
        "correct": 2,
        "explanation": "MHMS 5(5)(c), (j)."
      }
    ]
  },
  {
    "id": "external-audit",
    "title": "External audit preparation",
    "roles": "Executive, management, site leads",
    "duration": "Four guided learning sessions",
    "objectives": [
      "Prepare scope and controlled records",
      "Rehearse opening, interviews and walkthrough",
      "Handle evidence requests truthfully",
      "Record actual findings and response deadlines"
    ],
    "capstone": "Conduct a mock opening-to-closing audit with an independent reviewer and indexed genuine or clearly simulated evidence.",
    "units": [
      "Opening",
      "Evidence retrieval",
      "Walkthrough",
      "Closing"
    ],
    "questions": [
      {
        "id": "external-audit-1",
        "prompt": "A mock auditor asks for a missing document.",
        "choices": [
          "Hide the request",
          "Disclose the gap and record follow-up",
          "Backdate a document"
        ],
        "correct": 1,
        "explanation": "Truthful evidence handling."
      },
      {
        "id": "external-audit-2",
        "prompt": "A scope change occurs after application.",
        "choices": [
          "Reconcile applicable official requirements and declared scope",
          "Assume all activities included",
          "Update a mock file only"
        ],
        "correct": 0,
        "explanation": "Scope consistency."
      },
      {
        "id": "external-audit-3",
        "prompt": "A walkthrough reveals an undocumented activity.",
        "choices": [
          "Remove activity from records",
          "Ignore it",
          "Record, assess and update the actual process controls"
        ],
        "correct": 2,
        "explanation": "Actual operations govern control."
      },
      {
        "id": "external-audit-4",
        "prompt": "A regulator has not issued an outcome.",
        "choices": [
          "Use training result as certificate",
          "Record pending actual decision",
          "Claim award based on AZKAR score"
        ],
        "correct": 1,
        "explanation": "Official decision is external."
      },
      {
        "id": "external-audit-5",
        "prompt": "What belongs in closing meeting records?",
        "choices": [
          "Evidence-based findings, accountable owners and follow-up",
          "Unofficial approval guarantees",
          "Only congratulatory comments"
        ],
        "correct": 0,
        "explanation": "Record verifiable findings."
      },
      {
        "id": "external-audit-6",
        "prompt": "How handle confidential evidence?",
        "choices": [
          "Upload all credentials",
          "Publish all staff records",
          "Share only necessary authorized records"
        ],
        "correct": 2,
        "explanation": "Data minimization."
      }
    ]
  },
  {
    "id": "logistics",
    "title": "Halal logistics and warehousing",
    "roles": "Warehouse, transportation, retail and executive",
    "duration": "Six guided learning sessions",
    "objectives": [
      "Distinguish transport, warehousing and retail scopes",
      "Map flows, zones, prior loads and handling",
      "Assess third-party and additional activities",
      "Reconcile chain of custody and simulate incident response"
    ],
    "capstone": "Prepare a logistics scope matrix, inbound/outbound flow, segregation and prior-load controls, contractor review and traceability reconciliation.",
    "units": [
      "Scope",
      "Warehouse and transport",
      "Contractors",
      "Traceability"
    ],
    "questions": [
      {
        "id": "logistics-1",
        "prompt": "Which MS series is the discovery baseline?",
        "choices": [
          "MS 2400 parts 1, 2 and 3 according to actual scope",
          "MS 1500 alone for all logistics",
          "A certificate number alone"
        ],
        "correct": 0,
        "explanation": "MySOL lists the parts; use licensed applicable text."
      },
      {
        "id": "logistics-2",
        "prompt": "A previous vehicle load is unknown.",
        "choices": [
          "Assume clean",
          "Overwrite load history",
          "Hold and investigate before accepting use"
        ],
        "correct": 2,
        "explanation": "Control uncertain contamination risk."
      },
      {
        "id": "logistics-3",
        "prompt": "Cross-docking is newly introduced.",
        "choices": [
          "Remove from scope map",
          "Assess and document applicable additional risks",
          "Treat it as outside control"
        ],
        "correct": 1,
        "explanation": "MHMS 7(4) addresses additional activities."
      },
      {
        "id": "logistics-4",
        "prompt": "A subcontractor changes routes.",
        "choices": [
          "Review controls, responsibility and evidence",
          "Ignore because contract exists",
          "Use driver verbal assurance only"
        ],
        "correct": 0,
        "explanation": "Third-party risks require applicable controls."
      },
      {
        "id": "logistics-5",
        "prompt": "Two pallets have incompatible identity records.",
        "choices": [
          "Merge identifiers",
          "Release one randomly",
          "Hold, reconcile identifiers and chain of custody"
        ],
        "correct": 2,
        "explanation": "Traceability and segregation."
      },
      {
        "id": "logistics-6",
        "prompt": "A suspected contamination occurs.",
        "choices": [
          "Use a generic wipe without assessment",
          "Isolate affected goods and assess applicable cleaning/sertu requirements with competent authority guidance",
          "Declare all goods acceptable"
        ],
        "correct": 1,
        "explanation": "Contain and escalate."
      }
    ]
  },
  {
    "id": "certification",
    "title": "Halal certification preparation",
    "roles": "Applicant, administrator, executive",
    "duration": "Five guided learning sessions",
    "objectives": [
      "Identify application scheme and prerequisites",
      "Collect authentic supporting records",
      "Establish controls and review readiness",
      "Prepare manual filing and follow-up"
    ],
    "capstone": "Build a complete case dossier: profile, scope, checklist, evidence references, readiness gaps and manual submission index.",
    "units": [
      "Eligibility",
      "Evidence",
      "Readiness",
      "Submission"
    ],
    "questions": [
      {
        "id": "certification-1",
        "prompt": "A source is only a research summary.",
        "choices": [
          "Treat summary as official",
          "Invent clause numbers",
          "Verify primary source before making mandatory claim"
        ],
        "correct": 2,
        "explanation": "Source identity and version are essential."
      },
      {
        "id": "certification-2",
        "prompt": "Applicant has no certificate yet.",
        "choices": [
          "Claim active certificate",
          "Assess readiness independently of existing certificate status",
          "Fail solely because new applicant"
        ],
        "correct": 1,
        "explanation": "New application readiness is distinct."
      },
      {
        "id": "certification-3",
        "prompt": "A verified claim lacks file evidence.",
        "choices": [
          "Keep independent review incomplete",
          "Accept the claim automatically",
          "Fabricate support"
        ],
        "correct": 0,
        "explanation": "Evidence integrity."
      },
      {
        "id": "certification-4",
        "prompt": "What is a submission-ready record?",
        "choices": [
          "An empty template pack",
          "An AI-generated award",
          "Accurate applicable documents with current human review"
        ],
        "correct": 2,
        "explanation": "Actual attachments and review matter."
      },
      {
        "id": "certification-5",
        "prompt": "A major discrepancy remains.",
        "choices": [
          "Delete the checklist row",
          "Contain, correct and verify before treating the issue closed",
          "Hide it in aggregate score"
        ],
        "correct": 1,
        "explanation": "Gaps remain visible."
      },
      {
        "id": "certification-6",
        "prompt": "An application is rejected by the authority.",
        "choices": [
          "Record actual outcome, determine permitted corrective steps from official instructions",
          "Automatically appeal without basis",
          "Change certificate status to awarded"
        ],
        "correct": 0,
        "explanation": "Authority decisions remain external."
      }
    ]
  },
  {
    "id": "checklist",
    "title": "Audit checklist design",
    "roles": "Auditors and process owners",
    "duration": "Four guided learning sessions",
    "objectives": [
      "Map controls to verified references",
      "Construct scheme-appropriate questions",
      "Record evidence and justified applicability",
      "Use findings to verify effective action"
    ],
    "capstone": "Prepare a clause-linked checklist with applicability rationale, sample references, observations and independently reviewed findings.",
    "units": [
      "Clause mapping",
      "Question design",
      "Evidence",
      "Closure"
    ],
    "questions": [
      {
        "id": "checklist-1",
        "prompt": "A checklist cites a standard edition not held.",
        "choices": [
          "Mark unverified until licensed text is checked",
          "Invent clauses",
          "Use unrelated standard"
        ],
        "correct": 0,
        "explanation": "Authoritative clause validation."
      },
      {
        "id": "checklist-2",
        "prompt": "A requirement does not apply.",
        "choices": [
          "Delete without explanation",
          "Count as verified",
          "Record rationale and source, subject to review"
        ],
        "correct": 2,
        "explanation": "Justified exclusions."
      },
      {
        "id": "checklist-3",
        "prompt": "A question asks only 'compliant?'.",
        "choices": [
          "Ask leading questions",
          "Add observable criterion and evidence request",
          "Keep yes/no without evidence"
        ],
        "correct": 1,
        "explanation": "Operational verification."
      },
      {
        "id": "checklist-4",
        "prompt": "A reference changes.",
        "choices": [
          "Invalidate affected reviews and reassess",
          "Retain prior approval unconditionally",
          "Ignore amendment"
        ],
        "correct": 0,
        "explanation": "Version control."
      },
      {
        "id": "checklist-5",
        "prompt": "A finding is unresolved.",
        "choices": [
          "Suppress score impact",
          "Mark closed immediately",
          "Record owner, action and evidence requirement"
        ],
        "correct": 2,
        "explanation": "Traceable CAPA."
      },
      {
        "id": "checklist-6",
        "prompt": "An illustrative checklist is exported.",
        "choices": [
          "Sign on behalf of auditor",
          "Clearly identify it as an example",
          "Present as an official report"
        ],
        "correct": 1,
        "explanation": "Separate training output."
      }
    ]
  },
  {
    "id": "international",
    "title": "International Halal certification context",
    "roles": "Export, import and supplier assurance teams",
    "duration": "Four guided learning sessions",
    "objectives": [
      "Identify applicable market and competent authority",
      "Check recognition scope and validity",
      "Reconcile trade and product identities",
      "Escalate changes to authorized experts"
    ],
    "capstone": "Prepare a destination-specific source discovery and recognition checklist, without asserting automatic cross-border recognition.",
    "units": [
      "Authorities",
      "Recognition",
      "Product scope",
      "Change control"
    ],
    "questions": [
      {
        "id": "international-1",
        "prompt": "A foreign certificate is valid in its home country.",
        "choices": [
          "Assume global acceptance",
          "Change issuing body",
          "Check destination recognition and product/site scope"
        ],
        "correct": 2,
        "explanation": "Recognition is jurisdiction-specific."
      },
      {
        "id": "international-2",
        "prompt": "A recognized body's status changes.",
        "choices": [
          "Ignore it",
          "Check current authoritative register and implications",
          "Rely on old PDF forever"
        ],
        "correct": 1,
        "explanation": "Version-aware review."
      },
      {
        "id": "international-3",
        "prompt": "A product label differs from certificate scope.",
        "choices": [
          "Hold and reconcile before relying on certificate",
          "Assume same brand",
          "Alter certificate"
        ],
        "correct": 0,
        "explanation": "Identity matching."
      },
      {
        "id": "international-4",
        "prompt": "A customer asks whether approval is guaranteed.",
        "choices": [
          "Guarantee award",
          "Issue substitute certificate",
          "Explain requirements and actual authority decision process"
        ],
        "correct": 2,
        "explanation": "No simulated authority approval."
      },
      {
        "id": "international-5",
        "prompt": "A destination has different requirements.",
        "choices": [
          "Invent equivalence",
          "Record differences and confirm competent sources",
          "Use Malaysian baseline alone for every jurisdiction"
        ],
        "correct": 1,
        "explanation": "Jurisdiction-specific analysis."
      },
      {
        "id": "international-6",
        "prompt": "Supplier documentation contains sensitive data.",
        "choices": [
          "Use only necessary authorized evidence",
          "Send indiscriminately to external AI",
          "Publish publicly"
        ],
        "correct": 0,
        "explanation": "Confidentiality."
      }
    ]
  },
  {
    "id": "mhms-companion",
    "title": "MHMS implementation companion",
    "roles": "All Halal team members",
    "duration": "Six integrated guided sessions",
    "objectives": [
      "Navigate general and scheme-specific MHMS clauses",
      "Connect procedures to genuine implementation",
      "Verify record retention and change control",
      "Demonstrate continuous improvement"
    ],
    "capstone": "Construct a complete MHMS applicability and evidence matrix, including source edition, responsible person, record, verification and review trigger.",
    "units": [
      "Clause navigation",
      "Implementation",
      "Documentation",
      "Continuous improvement"
    ],
    "questions": [
      {
        "id": "mhms-companion-1",
        "prompt": "HAS and IHCS selection is unclear.",
        "choices": [
          "Assume all small businesses identical",
          "Verify section 7 category and current applicable requirements",
          "Select by preference"
        ],
        "correct": 1,
        "explanation": "Scheme/category matters."
      },
      {
        "id": "mhms-companion-2",
        "prompt": "An internal audit frequency is copied from an example.",
        "choices": [
          "Compare normative clause to example guidance",
          "Make example mandatory",
          "Ignore official minimum"
        ],
        "correct": 0,
        "explanation": "Distinguish examples and normative text."
      },
      {
        "id": "mhms-companion-3",
        "prompt": "Records are kept for one month under HAS.",
        "choices": [
          "Assume enough",
          "Delete past records",
          "Review against MHMS 5(13) and applicable current requirements"
        ],
        "correct": 2,
        "explanation": "MHMS 5(13) states three-year baseline retention."
      },
      {
        "id": "mhms-companion-4",
        "prompt": "A procedure no longer reflects operations.",
        "choices": [
          "Backdate approval",
          "Update through controlled revision and verify implementation",
          "Keep for audit appearances"
        ],
        "correct": 1,
        "explanation": "MHMS 5(1), documentation control."
      },
      {
        "id": "mhms-companion-5",
        "prompt": "An internal review is complete but source changes.",
        "choices": [
          "Re-evaluate affected controls",
          "Reuse old approval unchanged",
          "Remove source"
        ],
        "correct": 0,
        "explanation": "Edition and amendment control."
      },
      {
        "id": "mhms-companion-6",
        "prompt": "What proves continuous improvement?",
        "choices": [
          "A static training score",
          "An unsigned template",
          "Verified action effectiveness, review decisions and updated controls"
        ],
        "correct": 2,
        "explanation": "Demonstrated improvement."
      }
    ]
  }
];
export {practicalRubric} from "./azkar-curriculum-rubric";
import {practicalRubric} from "./azkar-curriculum-rubric";
export function publicCurriculum(id:string){const c=curricula.find(x=>x.id===id);if(!c)return null;return {...c,version:curriculumVersion,rubric:practicalRubric,questions:c.questions.map(({id,prompt,choices})=>({id,prompt,choices}))};}
export function gradeCurriculum(id:string,answers:unknown){const c=curricula.find(c=>c.id===id);if(!c||!answers||typeof answers!=="object"||Array.isArray(answers))throw Error("Invalid assessment");const a=answers as Record<string,unknown>;if(Object.keys(a).length!==c.questions.length||!c.questions.every(q=>Number.isInteger(a[q.id])&&Number(a[q.id])>=0&&Number(a[q.id])<q.choices.length))throw Error("Answer every question");const results=c.questions.map(q=>({id:q.id,correct:a[q.id]===q.correct,answer:q.choices[q.correct],explanation:q.explanation})),score=Math.round(100*results.filter(r=>r.correct).length/results.length);return {score,passed:score>=80,results};}
