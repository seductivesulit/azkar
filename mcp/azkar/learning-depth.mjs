// Authored orientation material, not licensed standards or accredited qualifications.
import {createHash} from 'node:crypto';
import {catalogue} from './scheme-depth.mjs';
const data={
  "food": {
    "title": "Food and beverage manufacturing",
    "terms": [
      [
        "Compound ingredient",
        "An input containing multiple constituents; assess underlying constituents and the actual manufacturing source."
      ],
      [
        "Processing aid",
        "A substance used during processing; consider its origin, function and contact even when not listed as a finished-product ingredient."
      ],
      [
        "Rework",
        "Material returned to production under a controlled identity, approved use and traceable quantity."
      ],
      [
        "Lot release",
        "An authorized disposition of a specific batch, not an automatic consequence of a general supplier approval."
      ]
    ],
    "comparison": [
      [
        "Recipe approval",
        "Executed batch",
        "Approval establishes intended inputs; the batch record demonstrates actual usage."
      ],
      [
        "Halal evidence",
        "Food-safety evidence",
        "Both may be necessary; a microbiology pass does not establish origin."
      ],
      [
        "Supplier",
        "Original manufacturer",
        "A distributor can change the producer without changing its own name."
      ]
    ],
    "flow": [
      "Define product and formula",
      "Approve constituent sources and aids",
      "Receive and isolate lots",
      "Issue, weigh and manufacture",
      "Reconcile rework, packaging and release",
      "Trace dispatch and exceptions"
    ],
    "scenario": "A bakery changes a tray-release lubricant during an urgent production run. The distributor name is unchanged but the original producer and carrier composition are unconfirmed. The affected batch is already staged.",
    "decision": [
      [
        "Manufacturer and actual product matched?",
        "No → hold the changed material and affected batches; request the new producer specification.",
        "Yes → verify intended use, source evidence and change authorization."
      ],
      [
        "Actual affected lots and dispatch identified?",
        "No → reconcile stock, production and dispatch before disposition.",
        "Yes → document independent review and any required authority escalation."
      ]
    ],
    "checklist": [
      "Controlled BOM and revision history",
      "Original producer and compound constituent evidence",
      "Aid/contact map and supplier change authorization",
      "Material issue and batch genealogy",
      "Line clearance, packaging and batch disposition",
      "Distribution reconciliation and incident record"
    ],
    "quiz": [
      [
        "What is the first defensible action when the new aid's origin is unresolved?",
        [
          "Release because it is not a recipe ingredient",
          "Hold affected material and batches pending review",
          "Use the old producer certificate"
        ],
        1,
        "An aid can affect integrity despite not appearing on a recipe."
      ],
      [
        "Which record links the changed aid to finished lots?",
        [
          "Actual issue/usage and batch genealogy",
          "Supplier marketing brochure",
          "Generic sanitation certificate"
        ],
        0,
        "Actual use must be traced."
      ],
      [
        "A negative microbiology result establishes halal origin?",
        [
          "Yes",
          "No; it addresses a different question",
          "Only for bakery products"
        ],
        1,
        "Safety and origin are distinct."
      ],
      [
        "What should happen to an unidentified rework lot?",
        [
          "Blend it into an approved formula",
          "Relabel it as the new batch",
          "Hold and investigate identity and disposition"
        ],
        2,
        "Unidentified rework undermines traceability."
      ],
      [
        "Which control closes the change?",
        [
          "New supplier invoice",
          "Independent scope/evidence review and authorized change disposition",
          "Marketing approval"
        ],
        1,
        "Closure requires evidence and a responsible decision."
      ]
    ]
  },
  "cosmetics": {
    "title": "Cosmetics and personal care",
    "terms": [
      [
        "Variant",
        "A distinct product configuration such as shade, scent or composition that can alter material-source evidence."
      ],
      [
        "INCI",
        "Standard ingredient naming convention used in cosmetic labeling; a name alone does not identify manufacturing origin."
      ],
      [
        "Bulk/fill boundary",
        "The separation between bulk manufacture and filling, which can involve different sites and custody."
      ],
      [
        "Cosmetic GMP",
        "Manufacturing quality controls that complement, rather than replace, halal-specific evidence."
      ]
    ],
    "comparison": [
      [
        "Same base",
        "Same variant",
        "Different pigment or carrier can create a separate evidence question."
      ],
      [
        "Notification",
        "Halal certificate scope",
        "Regulatory product status and halal scope must be evaluated separately."
      ],
      [
        "INCI name",
        "Producer specification",
        "Chemical identity does not establish animal, plant, synthetic or process origin."
      ]
    ],
    "flow": [
      "Resolve classification and variant family",
      "Approve composition and producer evidence",
      "Control bulk manufacture",
      "Verify transfer and filling site",
      "Check artwork and product scope",
      "Manage stability and changes"
    ],
    "scenario": "A lipstick manufacturer adds a new red shade. The INCI label looks similar to an existing shade, but the pigment dispersion contains a different carrier from a new manufacturer.",
    "decision": [
      [
        "Exact pigment and carrier composition confirmed?",
        "No → request constituent evidence and hold the variant claim.",
        "Yes → compare the new variant against controlled formulation and source records."
      ],
      [
        "Filling site and claim scope match?",
        "No → reconcile contract filling and product scope.",
        "Yes → obtain applicable approvals and controlled release."
      ]
    ],
    "checklist": [
      "Product classification/notification evidence",
      "Variant matrix and formula revision",
      "Pigment, fragrance and carrier composition",
      "Bulk/filling site and transfer record",
      "GMP, shared equipment clearance and change controls",
      "Artwork and claim scope"
    ],
    "quiz": [
      [
        "Does an approved base formula automatically cover every shade?",
        [
          "Yes",
          "No; evaluate the distinct variant",
          "Only if label color is similar"
        ],
        1,
        "Shade-specific pigment and carrier origin can differ."
      ],
      [
        "Which record resolves origin better than INCI alone?",
        [
          "Original producer specification and composition evidence",
          "Retail barcode",
          "Advertising brochure"
        ],
        0,
        "INCI identifies a name, not the producer's full process."
      ],
      [
        "A new filling contractor changes which boundary?",
        [
          "Only branding",
          "Bulk-to-fill custody and manufacturing scope",
          "No boundary"
        ],
        1,
        "Actual site and custody must be assessed."
      ],
      [
        "What should be checked after a fragrance substitution?",
        [
          "Only fragrance intensity",
          "Constituents, origin, scope and controlled change",
          "Only bottle dimensions"
        ],
        1,
        "Proprietary mixtures require source and change review."
      ],
      [
        "Is cosmetic notification a substitute for halal scope verification?",
        [
          "Yes",
          "Only for exported goods",
          "No"
        ],
        2,
        "These are separate regulatory and certification questions."
      ]
    ]
  },
  "pharmaceuticals": {
    "title": "Pharmaceuticals and biotechnology",
    "terms": [
      [
        "API",
        "Active pharmaceutical ingredient; assess original manufacturing site, synthesis or biological process and relevant inputs."
      ],
      [
        "Excipient",
        "Non-active formulation ingredient used for delivery, stability or manufacturing; its origin may remain significant."
      ],
      [
        "Capsule variant",
        "A specific shell composition and supplier configuration requiring its own traceable evidence."
      ],
      [
        "Pharmacovigilance",
        "Monitoring and management of medicine safety issues, separate from halal disposition."
      ]
    ],
    "comparison": [
      [
        "API",
        "Excipient",
        "Different function, but both can require origin and process evaluation."
      ],
      [
        "Quality release",
        "Halal evidence review",
        "A pharmaceutical quality release does not establish halal evidence completeness."
      ],
      [
        "Accredited test",
        "Product-wide conclusion",
        "Method scope, sample identity and limits constrain interpretation."
      ]
    ],
    "flow": [
      "Resolve product and licensed site scope",
      "Map API, excipients and biological inputs",
      "Verify shell/variant and outsourced steps",
      "Execute controlled batch and deviations",
      "Reconcile quality release and halal evidence",
      "Manage distribution, changes and safety events"
    ],
    "scenario": "A capsule-shell supplier changes manufacturer and offers a plant-based shell. The team assumes the new shell is automatically exempt from monitoring and proposes using it in the next batch.",
    "decision": [
      [
        "Exact variant, manufacturer and composition established?",
        "No → hold material and escalate the change.",
        "Yes → evaluate the current applicable monitoring schedule and regulatory variation."
      ],
      [
        "Required laboratory method and sample scope confirmed?",
        "No → obtain authorized method and schedule review.",
        "Yes → record results, limitations and independent disposition."
      ]
    ],
    "checklist": [
      "Product classification and applicable registration",
      "API/excipient source map",
      "Capsule variant specification and original manufacturer",
      "Current monitoring schedule applicability",
      "Batch record, deviations and release evidence",
      "Distribution and pharmacovigilance interface"
    ],
    "quiz": [
      [
        "A plant-derived shell may be excluded from all monitoring automatically?",
        [
          "Yes",
          "No; check the operative schedule for the variant",
          "Yes if the distributor says so"
        ],
        1,
        "Applicability depends on the actual current requirements."
      ],
      [
        "What ties a capsule shell to a finished batch?",
        [
          "Supplier logo",
          "Executed material issue and batch record",
          "Product name only"
        ],
        1,
        "The lot genealogy is the evidence chain."
      ],
      [
        "Does GMP release settle an unresolved source question?",
        [
          "No",
          "Yes",
          "Only for sterile products"
        ],
        0,
        "Quality and halal evidence review are distinct."
      ],
      [
        "How should a contract test report be evaluated?",
        [
          "Accept any accredited logo",
          "Check exact method, scope, sample and limitations",
          "Use results from another variant"
        ],
        1,
        "A report must apply to the sampled matrix and question."
      ],
      [
        "What should happen to a safety concern?",
        [
          "Delay until halal review is complete",
          "Escalate through applicable safety channels separately",
          "Ignore if halal evidence is complete"
        ],
        1,
        "Patient safety responsibilities remain separate."
      ]
    ]
  },
  "food_premises": {
    "title": "Foodservice, hospitality and catering",
    "terms": [
      [
        "Premises boundary",
        "The actual certified or proposed site, kitchen and activities under assessment."
      ],
      [
        "Central kitchen",
        "A supplying production location whose scope and transfers must be evaluated separately from receiving outlets."
      ],
      [
        "Menu matrix",
        "Controlled list of menu items, recipes and constituent evidence."
      ],
      [
        "Off-site custody",
        "Control of prepared food through loading, transport, event service and returns."
      ]
    ],
    "comparison": [
      [
        "Hotel brand",
        "Certified kitchen scope",
        "A brand or building may contain multiple kitchens and service activities."
      ],
      [
        "Menu approval",
        "Temporary menu change",
        "A special event or emergency purchase must be controlled separately."
      ],
      [
        "Outlet",
        "Central kitchen",
        "Separate sites and custody interfaces may apply."
      ]
    ],
    "flow": [
      "Map entity, outlet and kitchen scope",
      "Approve menu and supplier inputs",
      "Receive and store",
      "Prepare and serve",
      "Control off-site/delivery custody",
      "Record returns, exceptions and change"
    ],
    "scenario": "A hotel advertises a banquet using a certified kitchen, but the event chef buys an unapproved sauce and prepares some dishes in a different kitchen due to capacity constraints.",
    "decision": [
      [
        "Actual kitchen and approved menu match scope?",
        "No → stop the unsupported claim and isolate the affected service.",
        "Yes → verify the actual ingredients and staff/shift records."
      ],
      [
        "Off-site or alternate preparation controlled?",
        "No → escalate site and custody scope before service.",
        "Yes → reconcile event records and authorized disposition."
      ]
    ],
    "checklist": [
      "Site, kitchen and outlet map",
      "Menu matrix and temporary menu approvals",
      "Supplier evidence and receipt records",
      "Staff and shift competence evidence",
      "Preparation, service and cleaning checks",
      "Event custody and leftovers disposition"
    ],
    "quiz": [
      [
        "Does one certified kitchen cover every hotel kitchen?",
        [
          "Yes",
          "No; verify the exact scope",
          "Only during banquets"
        ],
        1,
        "Certification scope is specific."
      ],
      [
        "What is the appropriate response to an emergency unapproved sauce purchase?",
        [
          "Use and reconcile later",
          "Hold and investigate before use",
          "Approve based on price"
        ],
        1,
        "Purchasing controls apply to emergency substitutions."
      ],
      [
        "Which record distinguishes central kitchen and receiving outlet?",
        [
          "Transfer and receipt records with source scope",
          "Social media listing",
          "Shared brand logo"
        ],
        0,
        "The actual custody and site are needed."
      ],
      [
        "Which control matters at an off-site catering event?",
        [
          "Event custody and service boundary",
          "Only table decoration",
          "Only guest count"
        ],
        0,
        "Transport and service can introduce additional risks."
      ],
      [
        "What evidence supports a new menu item?",
        [
          "Menu photo",
          "Recipe, approved material evidence and change record",
          "Customer review"
        ],
        1,
        "Menu approval should be linked to ingredients and changes."
      ]
    ]
  },
  "consumer_goods": {
    "title": "Consumer goods and material authentication",
    "terms": [
      [
        "BOM",
        "Bill of materials identifying components and assemblies, including hidden layers."
      ],
      [
        "Bristle/source assessment",
        "Evaluation of the actual material origin and supplier/process chain; appearance alone is not proof."
      ],
      [
        "Composite material",
        "A product formed from multiple layers or constituents such as films, adhesives and coatings."
      ],
      [
        "Method limitation",
        "A scientific test's restricted scope, matrix, detection or interpretation boundary."
      ]
    ],
    "comparison": [
      [
        "Finished article",
        "Subcomponent",
        "A final product may conceal relevant inputs."
      ],
      [
        "Visual inspection",
        "Species authentication",
        "Appearance can flag a question but cannot establish species."
      ],
      [
        "Recycled feedstock",
        "Virgin material",
        "Recovery history and mixed source risks differ."
      ]
    ],
    "flow": [
      "Classify product and current standard",
      "Map BOM and hidden layers",
      "Confirm origin and manufacturer",
      "Review contact aids and recovery process",
      "Validate method and lot genealogy",
      "Release claim and control changes"
    ],
    "scenario": "A toothbrush maker changes the bristle supplier and uses a natural-looking material. A generic laboratory report from a different processed matrix is offered to establish acceptability.",
    "decision": [
      [
        "Actual bristle source, species and producer confirmed?",
        "No → hold the material claim and request evidence.",
        "Yes → assess the full processed-material chain."
      ],
      [
        "Test method covers the actual matrix and question?",
        "No → seek qualified scientific review; do not extrapolate.",
        "Yes → interpret within report limitations and scope."
      ]
    ],
    "checklist": [
      "Current classification and applicable standard",
      "BOM and subcomponent genealogy",
      "Animal-derived material evidence",
      "Adhesives, inks and contact aids",
      "Method applicability and test report",
      "Assembly-to-finished-lot traceability"
    ],
    "quiz": [
      [
        "Natural-looking bristles establish species?",
        [
          "Yes",
          "No",
          "Only when white"
        ],
        1,
        "Appearance is insufficient."
      ],
      [
        "Which record identifies hidden laminate components?",
        [
          "Full layer/BOM specification",
          "Front package artwork",
          "Warehouse count"
        ],
        0,
        "A layer-level specification reveals hidden inputs."
      ],
      [
        "A report from a different matrix can always be reused?",
        [
          "Yes",
          "No; verify method scope and sample",
          "Only if same lab"
        ],
        1,
        "Laboratory evidence is constrained by the actual sample and method."
      ],
      [
        "What does recycled material require?",
        [
          "Feedstock and contamination history",
          "Only unit price",
          "No source evidence"
        ],
        0,
        "The recovery process may introduce mixed sources."
      ],
      [
        "What closes an adhesive change?",
        [
          "Approved source and change review linked to actual lots",
          "A new catalog photo",
          "A supplier's delivery receipt alone"
        ],
        0,
        "Controlled evidence and actual use matter."
      ]
    ]
  },
  "logistics": {
    "title": "Halal logistics, warehousing and custody",
    "terms": [
      [
        "Chain of custody",
        "Documented transfers of identifiable goods and responsibility between custodians."
      ],
      [
        "Controlled lot/zone",
        "A physical and operational storage boundary with corresponding movement controls; a label alone is insufficient."
      ],
      [
        "WMS",
        "Warehouse management system used to enforce location, stock status and movement restrictions."
      ],
      [
        "Exception hold",
        "A controlled status preventing movement or release until a discrepancy is investigated and disposition is authorized."
      ]
    ],
    "comparison": [
      [
        "Transportation",
        "Warehousing",
        "Vehicle history and route transfers differ from storage boundaries and bin movement."
      ],
      [
        "Physical segregation",
        "Digital status",
        "Both must agree; a WMS label cannot substitute for physical controls."
      ],
      [
        "Seal intact",
        "Custody complete",
        "A seal observation alone does not reconstruct every transfer or establish product status."
      ]
    ],
    "flow": [
      "Accept customer and service scope",
      "Verify goods, vehicle and consignment",
      "Receive and reconcile seal/lot",
      "Enforce zone and WMS put-away",
      "Pick, stage and check dispatch",
      "Trace delivery, returns and exceptions"
    ],
    "scenario": "A cold-chain pallet arrives with a seal mismatch. The WMS proposes a bin in a different operational zone because the assigned bay is full. A subcontracted vehicle is waiting for onward dispatch.",
    "decision": [
      [
        "Consignment identity and seal reconciled?",
        "No → isolate goods and record discrepancy before put-away or transfer.",
        "Yes → check the approved site, lot and destination zone."
      ],
      [
        "WMS movement and physical location both authorized?",
        "No → reject override, retain hold and investigate capacity.",
        "Yes → reconcile custody, temperature and handover before disposition."
      ]
    ],
    "checklist": [
      "Customer and service scope agreement",
      "Consignment, source and vehicle history",
      "Seal discrepancy and receiving record",
      "Physical layout and WMS zone rule",
      "Temperature specification and excursion logs",
      "Subcontractor approval and outbound custody"
    ],
    "quiz": [
      [
        "A WMS bin label alone establishes premises eligibility?",
        [
          "Yes",
          "No; verify physical and applicable scope",
          "Only for cold rooms"
        ],
        1,
        "Digital status must match actual premises and scope."
      ],
      [
        "A seal mismatch should first trigger what?",
        [
          "Dispatch to preserve schedule",
          "Controlled hold and reconciliation",
          "Change the seal without recording"
        ],
        1,
        "A mismatch requires investigation."
      ],
      [
        "What tests a put-away rule?",
        [
          "Observe attempted prohibited movement and rejection",
          "View the warehouse logo",
          "Count all pallets only"
        ],
        0,
        "A practical negative test verifies the control."
      ],
      [
        "Who may replace a subcontracted vehicle without checks?",
        [
          "Any dispatcher",
          "No automatic substitution; qualify and record actual vehicle",
          "The driver alone"
        ],
        1,
        "Substitution changes custody and contamination risks."
      ],
      [
        "Which data supports a split-pallet withdrawal?",
        [
          "Parent and child IDs, quantities and recipients",
          "One total warehouse count",
          "Invoice number only"
        ],
        0,
        "Genealogy and reconciliation are required."
      ]
    ]
  },
  "slaughterhouse": {
    "title": "Slaughterhouse and downstream assurance",
    "terms": [
      [
        "Cohort",
        "Identifiable group of animals with shared receiving or production records."
      ],
      [
        "Ante-mortem disposition",
        "Veterinary assessment and decision concerning animals before processing."
      ],
      [
        "Post-mortem disposition",
        "Inspection and decision about outputs following processing."
      ],
      [
        "Excluded output",
        "Animals or products withheld from the approved process or supply chain under controlled identification and disposition."
      ]
    ],
    "comparison": [
      [
        "Veterinary approval",
        "Halal process authorization",
        "Separate controls and authorities; neither substitutes for the other."
      ],
      [
        "Cohort identity",
        "Carcass/lot identity",
        "A traceable relationship is needed through processing."
      ],
      [
        "Yield variance",
        "Evidence of disposition",
        "A quantity discrepancy requires reconciliation, not an automatic conclusion."
      ]
    ],
    "flow": [
      "Confirm facility, species and authorized scope",
      "Receive animals and verify origin",
      "Record welfare and inspection decisions",
      "Monitor approved process and exceptions",
      "Identify carcass, exclusions and by-products",
      "Reconcile chilling, yield and dispatch"
    ],
    "scenario": "During a supervised exercise, inspection identifies excluded output from one production interval. The downstream packing record does not clearly identify which cartons belong to that interval.",
    "decision": [
      [
        "Excluded output segregated and identifiable?",
        "No → hold the affected scope and escalate immediately.",
        "Yes → reconcile cohort and carcass/lot identity."
      ],
      [
        "Downstream genealogy and quantities fully reconciled?",
        "No → retain affected goods on hold and investigate.",
        "Yes → obtain applicable veterinary and halal-authority disposition as needed."
      ]
    ],
    "checklist": [
      "Facility, species and process authorization",
      "Personnel credentials by shift",
      "Animal receiving and welfare records",
      "Inspection and process exception records",
      "Excluded output and by-product disposition",
      "Yield, cold chain and dispatch genealogy"
    ],
    "quiz": [
      [
        "What should happen when excluded output cannot be traced downstream?",
        [
          "Hold potentially affected goods and investigate",
          "Assume all packed cartons are unaffected",
          "Change labels only"
        ],
        0,
        "Unresolved genealogy prevents defensible disposition."
      ],
      [
        "Does veterinary approval alone establish halal process authorization?",
        [
          "Yes",
          "No",
          "Only for large plants"
        ],
        1,
        "The two authority interfaces are distinct."
      ],
      [
        "Which evidence connects packed lots to the production interval?",
        [
          "Cohort/carcass-to-lot genealogy",
          "Retail label design",
          "Daily revenue"
        ],
        0,
        "Batch genealogy supports segregation and withdrawal."
      ],
      [
        "What should be done with an unresolved method question?",
        [
          "Infer permission from equipment name",
          "Seek current authorized procedure and authority conditions",
          "Copy a different facility's process"
        ],
        1,
        "Method authorization is scope-specific."
      ],
      [
        "Which check supports exclusion reconciliation?",
        [
          "Counts, yields, holds and documented disposition",
          "Number of staff",
          "Building age"
        ],
        0,
        "Reconcile physical output and recorded decisions."
      ]
    ]
  },
  "oem": {
    "title": "Contract manufacturing and product-owner assurance",
    "terms": [
      [
        "OEM service scope",
        "The manufacturing service and actual activities under assessment, distinct from individual client-product scope."
      ],
      [
        "Client product owner",
        "The party responsible for the specified product and applicable claim or application responsibilities."
      ],
      [
        "Technical agreement",
        "Controlled allocation of manufacturing, quality, change and evidence responsibilities."
      ],
      [
        "Cross-client genealogy",
        "Traceability of shared inputs and equipment across affected client batches."
      ]
    ],
    "comparison": [
      [
        "OEM service certification",
        "Client product certification",
        "Do not infer product claims from service certification alone."
      ],
      [
        "Customer-supplied materials",
        "Manufacturer-sourced materials",
        "Approval responsibilities differ contractually but actual source evidence still matters."
      ],
      [
        "Client approval",
        "Authority decision",
        "Contractual acceptance cannot replace applicable certification authorization."
      ]
    ],
    "flow": [
      "Resolve service and underlying product scheme",
      "Define client responsibilities and formula",
      "Approve actual source materials",
      "Schedule and control shared equipment",
      "Verify client packaging and release",
      "Trace changes, complaints and cross-client withdrawal"
    ],
    "scenario": "An OEM plant receives a client-supplied ingredient with incomplete origin evidence. A second client uses the same production line; their products are scheduled immediately afterward.",
    "decision": [
      [
        "Client material and producer evidence approved?",
        "No → hold the material and obtain the required evidence.",
        "Yes → confirm the actual client formulation and underlying product scope."
      ],
      [
        "Shared line clearance and affected client lots reconciled?",
        "No → retain hold and investigate cross-client impact.",
        "Yes → document applicable release and claim authorizations separately."
      ]
    ],
    "checklist": [
      "Service scope and underlying product classification",
      "Client agreement and responsibility matrix",
      "Client BOM and material-source evidence",
      "Shared-line clearance and scheduling",
      "Client artwork/label approval",
      "Cross-client lot and recall genealogy"
    ],
    "quiz": [
      [
        "Does an OEM service certificate automatically cover client SKUs?",
        [
          "Yes",
          "No; verify client-product scope separately",
          "Only for long-term clients"
        ],
        1,
        "The service and product claim are distinct."
      ],
      [
        "Client-supplied material can bypass source approval?",
        [
          "Yes",
          "No; evaluate actual origin and responsibilities",
          "Only for small batches"
        ],
        1,
        "Contract sourcing does not eliminate evidence obligations."
      ],
      [
        "Which record resolves cross-client affected batches?",
        [
          "Work orders and shared input/line genealogy",
          "Customer contract value",
          "Client logo"
        ],
        0,
        "Genealogy reveals shared exposure."
      ],
      [
        "Which controls are inherited by OEM?",
        [
          "Underlying product-specific candidate controls",
          "None",
          "Only retail display"
        ],
        0,
        "The underlying product still matters."
      ],
      [
        "Who can establish a formal certificate award?",
        [
          "Client procurement team",
          "OEM operator alone",
          "Relevant authorized certification body"
        ],
        2,
        "Internal agreements do not confer authority."
      ]
    ]
  },
  "medical_devices": {
    "title": "Medical-device material and quality assurance",
    "terms": [
      [
        "Device family",
        "A group of models with defined common characteristics; individual variants may introduce different materials or processes."
      ],
      [
        "UDI/serial genealogy",
        "Identifiers connecting component or production lots to specific devices and distribution records where applicable."
      ],
      [
        "Sterile barrier",
        "Packaging or system intended to maintain validated sterility; material review must not compromise device safety."
      ],
      [
        "Field safety action",
        "Applicable post-market corrective action addressing device safety risks, separate from internal halal disposition."
      ]
    ],
    "comparison": [
      [
        "Registration",
        "Halal scope",
        "Product regulatory status and halal certification scope are different questions."
      ],
      [
        "Device coating",
        "Base material",
        "A coating can introduce a distinct origin and process question."
      ],
      [
        "Sterilization validation",
        "Material-origin evidence",
        "Different validation domains; preserve both."
      ]
    ],
    "flow": [
      "Classify device, model and actual establishment role",
      "Map components, coatings and contact aids",
      "Approve source and engineering changes",
      "Verify assembly and outsourced processes",
      "Reconcile sterile barrier and lot release",
      "Trace distribution and field safety actions"
    ],
    "scenario": "A device manufacturer changes an adhesive used in a sterile-packaging system. The product model is unchanged, but the adhesive supplier and composition are different.",
    "decision": [
      [
        "Changed material and actual contact boundary established?",
        "No → hold the proposed change for qualified review.",
        "Yes → examine source evidence and engineering impact."
      ],
      [
        "Safety/sterility validation and applicable regulatory change addressed?",
        "No → escalate to authorized device quality and regulatory personnel.",
        "Yes → reconcile lot genealogy and separate authorized disposition."
      ]
    ],
    "checklist": [
      "Actual model/classification and establishment scope",
      "Component BOM, coatings and adhesive evidence",
      "Engineering change and supplier approval",
      "Outsourced process and contact-aid records",
      "Validated sterilization/packaging interface",
      "UDI/serial or lot genealogy and field action records"
    ],
    "quiz": [
      [
        "The model number is unchanged; does this remove material review?",
        [
          "Yes",
          "No; changed adhesive requires evaluation",
          "Only if packaging looks the same"
        ],
        1,
        "A component change can alter relevant evidence."
      ],
      [
        "Can halal review override validated sterile-barrier safety controls?",
        [
          "Yes",
          "No",
          "Only in training"
        ],
        1,
        "Safety and regulatory requirements must remain protected."
      ],
      [
        "What record supports field action identification?",
        [
          "Device/lot/serial genealogy and recipient records",
          "Marketing campaign",
          "Facility address only"
        ],
        0,
        "Trace actual distributed devices."
      ],
      [
        "What is the right response to an unresolved biological material source?",
        [
          "Infer from product category",
          "Obtain qualified origin/process evidence and escalate",
          "Use another model's declaration"
        ],
        1,
        "Actual material and process must be assessed."
      ],
      [
        "Registration alone establishes halal scope?",
        [
          "Yes",
          "No",
          "Only for imported devices"
        ],
        1,
        "Registration and halal certification are distinct."
      ]
    ]
  }
};
const scheme={type:'string',enum:Object.keys(data)};
const obj=(properties,required=Object.keys(properties))=>({type:'object',properties,required,additionalProperties:false});
export const lessonTools=[
 {name:'list_scheme_lessons',description:'List authored nine-scheme orientation lessons and their training status.',inputSchema:obj({})},
 {name:'get_scheme_lesson',description:'Retrieve a scheme-specific lesson, definitions, comparison, process map, decision exercise, checklist and ungraded questions.',inputSchema:obj({scheme})},
 {name:'grade_scheme_lesson',description:'Grade a synthetic knowledge exercise with explanatory feedback. No formal competency award.',inputSchema:obj({scheme,answers:{type:'array',items:{type:'integer',minimum:0,maximum:2},minItems:5,maxItems:5}})}
].map(t=>({...t,annotations:{readOnlyHint:true,idempotentHint:true,destructiveHint:false,openWorldHint:false}}));
const version=s=>createHash('sha256').update(JSON.stringify(data[s])).digest('hex');
export function lessonCall(name,a){
 if(name==='list_scheme_lessons')return {items:Object.entries(data).map(([scheme,x])=>({scheme,title:x.title,questions:x.quiz.length,version:version(scheme),status:'authored_orientation_pending_expert_review'}))};
 const x=data[a.scheme];if(!x)throw Error('Unknown scheme lesson');
 if(name==='get_scheme_lesson'){const {quiz,...lesson}=x;return {...lesson,scheme:a.scheme,version:version(a.scheme),reference:catalogue[a.scheme].ref,status:'authored_orientation_pending_expert_review',questions:quiz.map(([question,options],index)=>({id:index+1,question,options})),objective:'Explain the scheme boundary, reconcile evidence, perform a practical control test and identify escalation points.',notice:'Synthetic teaching example; baseline references require operative-source and expert reconciliation. This lesson does not establish legal eligibility or competence.'}}
 if(name==='grade_scheme_lesson'){
 if(!Array.isArray(a.answers)||a.answers.length!==x.quiz.length||a.answers.some(n=>!Number.isInteger(n)||n<0||n>2))throw Error('Answer every question with a valid option');
 const feedback=x.quiz.map(([question,options,correct,explanation],i)=>({question,selected:options[a.answers[i]],correct:options[correct],passed:a.answers[i]===correct,explanation}));
 const score=feedback.filter(f=>f.passed).length;return {scheme:a.scheme,version:version(a.scheme),score,total:feedback.length,percent:score/feedback.length*100,trainingKnowledgeTargetMet:score>=4,feedback,formalCompetencyAwarded:false,notice:'Internal knowledge practice only. Observed practical performance and independent assessment remain required.'}
 }
 throw Error('Unknown lesson tool');
}
