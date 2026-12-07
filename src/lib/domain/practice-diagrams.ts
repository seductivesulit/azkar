export const practiceDiagrams = {
  "supplier-scope": {
    "path": "/academy/diagrams/supplier-scope.svg",
    "title": "Reconcile supplier evidence before material release",
    "caption": "A current certificate is not proof of site coverage. Compare all four records before authorized disposition.",
    "alt": "Five stages connect the approved material register, delivery, certificate, hold and authorized disposition."
  },
  "warehouse-reconciliation": {
    "path": "/academy/diagrams/warehouse-reconciliation.svg",
    "title": "Account for all 120 cartons",
    "caption": "Held goods remain accountable. Expected available stock is 30 cartons; physical available stock is 28.",
    "alt": "120 cartons received, 80 dispatched, 10 held, 28 physically available, leaving two unexplained cartons."
  },
  "capa-effectiveness": {
    "path": "/academy/diagrams/capa-effectiveness.svg",
    "title": "Separate action completion from effectiveness",
    "caption": "Implementing a control does not demonstrate effectiveness. Keep the finding open until the defined verification evidence is available.",
    "alt": "A five-stage corrective-action cycle shows the finding, containment, cause investigation, implementation and effectiveness review."
  },
  "document-revision-control": {
    "path": "/academy/diagrams/document-revision-control.svg",
    "title": "Identify the applicable approved revision",
    "caption": "Revision 03 is effective from 12 November; the higher-numbered revision 04 is still a draft.",
    "alt": "Revision 02 is superseded, revision 03 is effective, revision 04 is draft, and inspection triggers remediation."
  },
  "recall-lot-scope": {
    "path": "/academy/diagrams/recall-lot-scope.svg",
    "title": "Trace lot M-50 through the batch genealogy",
    "caption": "B3 is in scope because B2 contributed rework. Preserve unresolved quantities and destinations.",
    "alt": "Material lot M-50 feeds B1 and B2; B2 rework feeds B3. Reconcile all three batches."
  }
} as const;
