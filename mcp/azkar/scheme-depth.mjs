// AZKAR authored operational screening controls; not verbatim standards or verified legal rules.
const data={
  "catalogue": {
    "food": {
      "ref": "MPPHM 2020 §18(1); MHMS §7(1); MS 1500:2019 (edition/applicability review)",
      "unit": "S01",
      "rows": [
        [
          "registration",
          "Food premises registration",
          "Regulatory",
          "Registration for actual processing site",
          "Match address and activity to current registration"
        ],
        [
          "classification",
          "Food or food-drug classification",
          "Regulatory",
          "Product specification, claims, classification decision",
          "Challenge borderline supplement claims"
        ],
        [
          "formula",
          "Controlled recipe and variants",
          "R&D",
          "Approved BOM, variant list, revision history",
          "Reconcile actual weighed inputs with formula"
        ],
        [
          "compound",
          "Compound ingredient composition",
          "Procurement",
          "Subingredient and original producer declarations",
          "Trace a compound seasoning to every constituent"
        ],
        [
          "aids",
          "Processing aids and contact substances",
          "Quality",
          "Enzymes, release agents, lubricants and source evidence",
          "Trace a release agent used on selected run"
        ],
        [
          "animal",
          "Animal-derived ingredient source",
          "Procurement",
          "Species, source, manufacturing scope and applicable certification",
          "Reconcile gelatin lot to producer scope"
        ],
        [
          "fermentation",
          "Fermentation and solvent assessment",
          "R&D",
          "Process description, medium, solvent, residue and ruling where needed",
          "Challenge flavour carrier substitution"
        ],
        [
          "supplier",
          "Supplier change control",
          "Procurement",
          "Approved supplier and revision authorization",
          "Block alternate producer not approved"
        ],
        [
          "receiving",
          "Lot receipt and isolation",
          "Warehouse",
          "PO, delivery, batch, inspection and hold log",
          "Attempt receipt of unapproved lot"
        ],
        [
          "storage",
          "Material segregation and storage",
          "Warehouse",
          "Zone map, stock status, movement log",
          "Locate held ingredient and test physical isolation"
        ],
        [
          "line",
          "Line clearance and changeover",
          "Production",
          "Previous run, cleaning and release records",
          "Observe changeover before startup"
        ],
        [
          "weigh",
          "Weighing and material issue",
          "Production",
          "Weigh records and lot identity",
          "Trace minor ingredient from stock to batch"
        ],
        [
          "rework",
          "Rework approval and traceability",
          "Production",
          "Origin, formulation compatibility, quantity and disposition",
          "Challenge unidentified returned product"
        ],
        [
          "sanitation",
          "Cleaning and hygiene verification",
          "Quality",
          "Sanitation plan, chemical list, inspection results",
          "Observe pre-operational release"
        ],
        [
          "handler",
          "Food handler competence and health records",
          "HR",
          "Training and applicable vaccination records",
          "Sample personnel across shifts"
        ],
        [
          "pack",
          "Packaging and label approval",
          "Quality",
          "Artwork, food-contact material and scope approvals",
          "Compare printed variant to approved record"
        ],
        [
          "release",
          "Finished lot disposition",
          "Quality",
          "Batch record, deviations and release authorization",
          "Test unreleased batch dispatch"
        ],
        [
          "cold",
          "Product-specific storage conditions",
          "Operations",
          "Validated specification, logger and excursions",
          "Challenge out-of-limit lot"
        ],
        [
          "dispatch",
          "Distribution and returned goods",
          "Logistics",
          "Consignment, receiver, returns and disposition",
          "Reconcile returned lot to customer"
        ],
        [
          "safety",
          "Food safety interface",
          "Quality",
          "Applicable hygiene/GMP/HACCP controls",
          "Distinguish halal risk from safety hazard"
        ],
        [
          "monitor",
          "Targeted ingredient monitoring",
          "Quality",
          "Current Circular 1/2025 schedule applicability, sampling and reports",
          "Check capsule, gelatin, collagen or marshmallow variant against operative schedule"
        ]
      ]
    },
    "cosmetics": {
      "ref": "MPPHM 2020 §18(2); MHMS §7(1); MS 2634:2019",
      "unit": "S08",
      "rows": [
        [
          "notification",
          "Product notification or applicable export route",
          "Regulatory",
          "Notification status, classification and manufacturer details",
          "Match exact shade and producing site"
        ],
        [
          "eligibility",
          "Product-category and claim eligibility",
          "Regulatory",
          "Authority decision for borderline claims or exclusions",
          "Challenge unsupported nail or hair product classification"
        ],
        [
          "formula",
          "Variant-level formula control",
          "R&D",
          "INCI list, quantities, shade and fragrance variation",
          "Compare two shades and carrier sources"
        ],
        [
          "pigment",
          "Pigment, dye and carrier origin",
          "Procurement",
          "Producer, composition and carrier evidence",
          "Trace colorant to original manufacturer"
        ],
        [
          "animal",
          "Animal-derived ingredients",
          "Quality",
          "Species, tissue, source and processing evidence",
          "Check collagen and fatty derivative origin"
        ],
        [
          "alcohol",
          "Solvent and alcohol assessment",
          "R&D",
          "Source, function and process evidence; applicable ruling",
          "Escalate unresolved ethanol source"
        ],
        [
          "fragrance",
          "Fragrance and proprietary mixture",
          "Procurement",
          "Confidential constituent declaration and supplier scope",
          "Review change in fragrance formulation"
        ],
        [
          "micro",
          "Culture media and biotech inputs",
          "R&D",
          "Growth medium, processing aids and origin dossier",
          "Trace enzyme or ferment ingredient"
        ],
        [
          "pack",
          "Primary packaging and applicators",
          "Quality",
          "Contact layers, adhesives, brushes and supplier evidence",
          "Check applicator change"
        ],
        [
          "gmp",
          "Cosmetic GMP interface",
          "Quality",
          "Manufacturing license/notification evidence where applicable, GMP records",
          "Observe batch record and environmental controls"
        ],
        [
          "bulk",
          "Bulk manufacture and filling sites",
          "Production",
          "Bulk lot, transfer, filler site and scope",
          "Trace bulk from contract plant to finished SKU"
        ],
        [
          "line",
          "Shared equipment clearance",
          "Production",
          "Previous product, cleaning and line release",
          "Challenge shared filling equipment"
        ],
        [
          "water",
          "Water and utility control",
          "Engineering",
          "Water specification and maintenance records",
          "Trace affected batches after maintenance"
        ],
        [
          "rework",
          "Bulk and returned-product disposition",
          "Quality",
          "Rework approval, identity and reconciliation",
          "Hold anonymous residual bulk"
        ],
        [
          "lab",
          "Relevant lab method and sample matrix",
          "Quality",
          "Method scope, sample ID and report limitations",
          "Check cosmetic-specific matrix"
        ],
        [
          "label",
          "Artwork and claim control",
          "Regulatory",
          "Notification-linked artwork and halal mark scope",
          "Challenge marketing claim for unapproved variant"
        ],
        [
          "complaints",
          "Adverse events and complaints",
          "Quality",
          "Complaint, investigation and lot trace",
          "Escalate safety issue separately"
        ],
        [
          "stability",
          "Stability and specification changes",
          "R&D",
          "Change assessment and stability evidence",
          "Challenge reformulation after approval"
        ]
      ]
    },
    "pharmaceuticals": {
      "ref": "MPPHM 2020 §18(3); MHMS §7(1); MS 2424:2019",
      "unit": "S07",
      "rows": [
        [
          "classification",
          "Product eligibility and regulatory classification",
          "Regulatory",
          "NPRA/PBKD classification, product registration and scope",
          "Check exact dosage form and indication"
        ],
        [
          "license",
          "Manufacturing licence and GMP scope",
          "Regulatory",
          "Current authorizations and facility scope",
          "Match actual site to licensed operation"
        ],
        [
          "api",
          "Active ingredient origin",
          "Procurement",
          "API manufacturer, synthesis or biological origin and change records",
          "Trace API supplier site change"
        ],
        [
          "excipient",
          "Excipient origin and processing",
          "R&D",
          "Composition, source and processing aids",
          "Challenge magnesium stearate or glycerol source"
        ],
        [
          "capsule",
          "Capsule shell and variant source",
          "Quality",
          "Shell producer, formulation, species and variant evidence",
          "Match actual shell lot to dossier"
        ],
        [
          "monitor",
          "Capsule and gelatin/collagen monitoring",
          "Quality",
          "Circular 1/2025 schedule decision, sample and accredited report",
          "Check plant capsule variant rather than assume exclusion"
        ],
        [
          "biologic",
          "Biological and fermentation inputs",
          "R&D",
          "Cell substrate, medium, enzyme and process declarations",
          "Escalate incomplete proprietary media"
        ],
        [
          "solvent",
          "Solvents and processing aids",
          "R&D",
          "Manufacturing process and residual specifications",
          "Review solvent substitution"
        ],
        [
          "contract",
          "Contract testing and manufacture",
          "Quality",
          "Technical agreement, authorized site and scope",
          "Check outsourced step against product dossier"
        ],
        [
          "batch",
          "Master batch and executed records",
          "Production",
          "Approved master record, deviations, actual quantities",
          "Reconcile excipient lot to released batch"
        ],
        [
          "line",
          "Line clearance and contamination control",
          "Production",
          "Cleaning, changeover and verification records",
          "Challenge previous product residue"
        ],
        [
          "sterile",
          "Sterile process and contact materials",
          "Quality",
          "Validated process and contact-material evidence if applicable",
          "Assess process change separately from halal evidence"
        ],
        [
          "pack",
          "Container closure and packaging",
          "Quality",
          "Component specification and source changes",
          "Trace stopper or coating change"
        ],
        [
          "release",
          "Quality release and halal evidence reconciliation",
          "Quality",
          "Batch disposition and unresolved halal holds",
          "Challenge release with missing scope evidence"
        ],
        [
          "stability",
          "Stability and post-approval change",
          "Regulatory",
          "Variation records and stability assessment",
          "Check API manufacturer variation"
        ],
        [
          "distribution",
          "Storage and distribution",
          "Logistics",
          "Temperature specification, excursion and handover",
          "Evaluate cold-chain break"
        ],
        [
          "recall",
          "Recall and pharmacovigilance interfaces",
          "Quality",
          "Recall plan, complaint and safety reporting",
          "Trace affected batch without overriding safety authority"
        ]
      ]
    },
    "consumer_goods": {
      "ref": "MPPHM 2020 §18(5), 2026 amendment review; MS 2738:2023; MS 2803:2025 where relevant",
      "unit": "S10",
      "rows": [
        [
          "scope",
          "Eligible consumer good classification",
          "Regulatory",
          "Product category and current authority scope decision",
          "Distinguish final consumer good from process input"
        ],
        [
          "transition",
          "Standard transition review",
          "Regulatory",
          "Applicable amended manual and licensed standard revision",
          "Check legacy packaging reference against MS 2738"
        ],
        [
          "bom",
          "Full material and assembly inventory",
          "Engineering",
          "BOM, subassembly and supplier mapping",
          "Trace hidden component in finished article"
        ],
        [
          "bone",
          "Animal bone, skin and hair source",
          "Procurement",
          "Species, tissue and processing chain",
          "Trace bristle origin to manufacturer"
        ],
        [
          "leather",
          "Leather and highly processed material assessment",
          "Quality",
          "Treatment, source and applicable test method",
          "Challenge assumption based on appearance"
        ],
        [
          "adhesive",
          "Adhesive, binder and coating origin",
          "Engineering",
          "Technical data, composition and supplier evidence",
          "Trace adhesive used in laminate"
        ],
        [
          "lubricant",
          "Manufacturing lubricants and release aids",
          "Production",
          "Contact map and product specifications",
          "Inspect release agent at moulding"
        ],
        [
          "packlayers",
          "Packaging-layer traceability",
          "Quality",
          "Layer structure, ink, film, adhesive and producer evidence",
          "Reconcile changed laminate layer"
        ],
        [
          "waterchem",
          "Water-treatment chemical applicability",
          "Regulatory",
          "Chemical function, source and current classification",
          "Check legacy water chemical reference"
        ],
        [
          "reuse",
          "Recycled material and recovery process",
          "Quality",
          "Feedstock origin, contamination assessment and disposition",
          "Challenge mixed-source recycled material"
        ],
        [
          "line",
          "Shared equipment and storage segregation",
          "Production",
          "Previous run, zoning and cleaning",
          "Observe changeover"
        ],
        [
          "supplier",
          "Subcomponent supplier changes",
          "Procurement",
          "Approved supplier, spec and change authorization",
          "Test alternate brush supplier"
        ],
        [
          "test",
          "Species identification or authentication method",
          "Quality",
          "Accredited scope, matrix and method limits",
          "Reject extrapolation to excluded processed material"
        ],
        [
          "label",
          "Mark and product claim verification",
          "Regulatory",
          "Approved artwork and actual product scope",
          "Compare retail SKU to certificate scope"
        ],
        [
          "trace",
          "Assembly and finished-lot traceability",
          "Operations",
          "Component lots, work orders and shipments",
          "Reconstruct affected batch after component defect"
        ]
      ]
    },
    "medical_devices": {
      "ref": "MPPHM 2020 §18(9); MHMS §7(1); MS 2636:2019; Medical Device Act 2012",
      "unit": "S09",
      "rows": [
        [
          "classification",
          "Device classification and eligibility",
          "Regulatory",
          "MDA classification, registration or exemption basis",
          "Check exact model and intended use"
        ],
        [
          "establishment",
          "Establishment role and licence",
          "Regulatory",
          "Manufacturer/importer/distributor role and authorization",
          "Match scope to actual activity"
        ],
        [
          "model",
          "Device family and variant mapping",
          "Quality",
          "Model matrix and technical file",
          "Trace variant outside declared family"
        ],
        [
          "bom",
          "Component and material inventory",
          "Engineering",
          "BOM, supplier site and material declarations",
          "Identify hidden contact component"
        ],
        [
          "coating",
          "Coatings and surface treatment",
          "Engineering",
          "Composition, processing and source",
          "Challenge coating supplier change"
        ],
        [
          "adhesive",
          "Adhesives, polymers and plasticizers",
          "Engineering",
          "Supplier evidence and material specification",
          "Trace bonding agent to lot"
        ],
        [
          "animal",
          "Animal-derived tissue or reagents",
          "Quality",
          "Species, origin, processing and regulatory basis",
          "Escalate biological component uncertainty"
        ],
        [
          "processing",
          "Manufacturing and contact aids",
          "Production",
          "Process map and contact chemicals",
          "Observe mould release use"
        ],
        [
          "outsourcing",
          "Outsourced processes",
          "Quality",
          "Approved provider and scope records",
          "Reconcile contract sterilization site"
        ],
        [
          "sterilization",
          "Sterilization and packaging interface",
          "Quality",
          "Validated process and sterile barrier records",
          "Check change without compromising device safety"
        ],
        [
          "qms",
          "Device quality-system interface",
          "Quality",
          "Applicable QMS, nonconformity and change control",
          "Trace engineering change into release"
        ],
        [
          "clean",
          "Contamination prevention",
          "Production",
          "Cleaning, zoning and line clearance",
          "Challenge shared assembly line"
        ],
        [
          "lot",
          "UDI/lot/serial traceability",
          "Operations",
          "Component-to-device genealogy and shipment",
          "Trace affected serial to recipient"
        ],
        [
          "label",
          "Label and marketing claims",
          "Regulatory",
          "Approved label, registration and halal scope",
          "Reject scope expansion by marketing"
        ],
        [
          "vigilance",
          "Complaints and field safety action",
          "Quality",
          "Complaint, investigation and applicable reporting",
          "Reconcile field correction with halal hold"
        ]
      ]
    },
    "food_premises": {
      "ref": "MPPHM 2020 §18(4); MHMS §7(2); MS 1500:2019",
      "unit": "S02",
      "rows": [
        [
          "premises",
          "Premises category and site scope",
          "Filing",
          "Outlet list, floor plan, licensing and category",
          "Check chain versus individual location"
        ],
        [
          "menu",
          "Menu and recipe declaration",
          "Chef",
          "Menu matrix, recipes, ingredient approvals",
          "Trace off-menu condiment"
        ],
        [
          "kitchen",
          "Kitchen and central supply boundary",
          "Operations",
          "Kitchen sources and outlet delivery records",
          "Check central kitchen supplier scope"
        ],
        [
          "staff",
          "Shift staffing and role coverage",
          "HR",
          "Roster, appointments and qualification evidence",
          "Observe night-shift coverage"
        ],
        [
          "handlers",
          "Food handler records",
          "HR",
          "Training and applicable vaccination documentation",
          "Sample part-time handler records"
        ],
        [
          "receiving",
          "Incoming ingredient control",
          "Kitchen",
          "Supplier, lot, receipt and hold records",
          "Reject emergency unapproved purchase"
        ],
        [
          "storage",
          "Separate storage and utensils",
          "Kitchen",
          "Zoning, utensil inventory and storage checks",
          "Challenge unidentified containers"
        ],
        [
          "prep",
          "Preparation and service separation",
          "Chef",
          "Workflow, equipment and service boundaries",
          "Observe shared buffet utensil risk"
        ],
        [
          "sanitation",
          "Cleaning and pest control",
          "Quality",
          "Cleaning schedule, chemicals and inspection",
          "Inspect opening checks"
        ],
        [
          "water",
          "Water, ice and beverage inputs",
          "Kitchen",
          "Approved sources and specifications",
          "Trace ice supplier"
        ],
        [
          "allmenus",
          "Menu changes and special events",
          "Chef",
          "Temporary menu authorization and evidence",
          "Check seasonal special before service"
        ],
        [
          "takeaway",
          "Takeaway and delivery handling",
          "Operations",
          "Packaging, dispatch and platform listing",
          "Compare advertised claim to actual outlet"
        ],
        [
          "returns",
          "Leftovers and returns",
          "Kitchen",
          "Disposition and time/temperature records",
          "Reject unidentified reused stock"
        ],
        [
          "catering",
          "Off-site catering custody",
          "Operations",
          "Event order, loading, handover and service controls",
          "Trace event food to approved kitchen"
        ],
        [
          "hotel",
          "Hotel kitchen and service boundary",
          "Management",
          "Kitchen roster, outlet map and separate scope claims",
          "Check banquet versus certified kitchen"
        ],
        [
          "court",
          "Managed food court operator controls",
          "Management",
          "Tenancy records, scope, oversight and escalation",
          "Challenge tenant substitution"
        ],
        [
          "mobile",
          "Mobile/kiosk supply and operating boundary",
          "Operations",
          "Base kitchen, vehicle/kiosk and movement records",
          "Check location and supplier change"
        ],
        [
          "chain",
          "Chain outlet governance",
          "Management",
          "Outlet list, common procedures and branch implementation",
          "Challenge newly opened outlet"
        ]
      ]
    },
    "slaughterhouse": {
      "ref": "MPPHM 2020 §§18(7),59; MHMS §7(3); applicable MS 1500, DVS and state requirements",
      "unit": "S06",
      "rows": [
        [
          "scope",
          "Facility and species eligibility",
          "Regulatory",
          "Plant licence, species and authorized process scope",
          "Match actual animal cohort to plant approval"
        ],
        [
          "dvs",
          "Veterinary approval and inspection",
          "Veterinary lead",
          "Applicable veterinary scheme or supporting authority records",
          "Check current plant approval"
        ],
        [
          "personnel",
          "Slaughterer and halal checker credentials",
          "HR",
          "State-specific appointment and competence records",
          "Match credentials to actual shift"
        ],
        [
          "animal",
          "Animal origin and movement",
          "Receiving",
          "Origin, health and movement documentation",
          "Trace animal cohort to source"
        ],
        [
          "welfare",
          "Animal welfare and lairage",
          "Veterinary lead",
          "Welfare inspection and handling records",
          "Observe segregation of unfit animals"
        ],
        [
          "antemortem",
          "Ante-mortem disposition",
          "Veterinary lead",
          "Inspection results and exclusion records",
          "Reconcile unfit animals"
        ],
        [
          "method",
          "Authorized slaughter method and equipment",
          "Halal lead",
          "Applicable approved procedure and authority conditions",
          "Verify process against controlled authorization; no assumed permission"
        ],
        [
          "monitor",
          "Slaughter monitoring and exceptions",
          "Halal checker",
          "Observation and exception records",
          "Trace affected interval to excluded output"
        ],
        [
          "postmortem",
          "Post-mortem disposition",
          "Veterinary lead",
          "Inspection, condemned product and disposition",
          "Reconcile exclusions"
        ],
        [
          "identity",
          "Carcass identity and genealogy",
          "Production",
          "Animal/cohort-to-carcass identifiers",
          "Trace carcass to cohort"
        ],
        [
          "segregation",
          "Excluded output segregation",
          "Production",
          "Hold and disposal evidence",
          "Challenge commingling at transfer"
        ],
        [
          "cutting",
          "Cutting, deboning and processing scope",
          "Production",
          "Line and yield records",
          "Reconcile downstream lot"
        ],
        [
          "byproduct",
          "By-products and offal disposition",
          "Operations",
          "Separate lot, handling and release records",
          "Trace offal to cohort"
        ],
        [
          "cold",
          "Chilling and transport conditions",
          "Quality",
          "Product specifications and monitoring",
          "Investigate excursion"
        ],
        [
          "sanitation",
          "Equipment hygiene and contamination response",
          "Quality",
          "Sanitation and incident records",
          "Verify line release after incident"
        ],
        [
          "yield",
          "Mass balance and shipment trace",
          "Operations",
          "Cohort counts, yields, holds and dispatch",
          "Reconcile produced and distributed quantities"
        ],
        [
          "claims",
          "Certificate and label scope",
          "Regulatory",
          "Approved products and labels",
          "Check species/product claim"
        ]
      ]
    },
    "logistics": {
      "ref": "MPPHM 2020 §18(6); MHMS §7(4); MS 2400 series",
      "unit": "S03",
      "rows": [
        [
          "scope",
          "Service and facility scope",
          "Management",
          "Site, services, licensed premises and customer scope",
          "Map transport, warehouse, retail and outsourced legs"
        ],
        [
          "contract",
          "Customer acceptance and contractual controls",
          "Commercial",
          "Service contract, goods categories and responsibility matrix",
          "Check new customer with mixed goods"
        ],
        [
          "thirdparty",
          "Third-party qualification",
          "Procurement",
          "Approved contractor, service scope and controls",
          "Challenge emergency substitute carrier"
        ],
        [
          "goods",
          "Goods eligibility and identity",
          "Receiving",
          "Product status, source, scope and consignment record",
          "Reject unidentified mixed consignment"
        ],
        [
          "premises",
          "Premises-wide contamination restriction",
          "Quality",
          "Site-wide inventory, layout and inspection",
          "Do not treat a rack label as whole-premises authorization"
        ],
        [
          "personnel",
          "Shift personnel and appointments",
          "HR",
          "Staff and role records by site and shift",
          "Check actual night-shift roster"
        ],
        [
          "risk",
          "Custody and interface risk assessment",
          "Quality",
          "Route map, handover risks and controls",
          "Challenge missing custody event"
        ],
        [
          "incident",
          "Contamination and incident response",
          "Quality",
          "Isolation, classification, authority decision and release record",
          "Test hold propagation to outbound queue"
        ],
        [
          "recall",
          "Consignment trace and withdrawal",
          "Operations",
          "Movement history, recipient and quantity reconciliation",
          "Trace split pallet across custodians"
        ],
        [
          "change",
          "Scope and infrastructure change",
          "Management",
          "Change authorization and updated risk assessment",
          "Review new dock or subcontracted site"
        ],
        [
          "security",
          "Access and tamper evidence",
          "Operations",
          "Access log and shipment integrity records",
          "Investigate unauthorized seal change"
        ],
        [
          "temperature",
          "Product-specific temperature conditions",
          "Quality",
          "Agreed specification, calibrated device and excursion records",
          "Reconcile logger and lot"
        ],
        [
          "transport.vehicle",
          "Vehicle eligibility and previous load",
          "Fleet",
          "Vehicle list, previous cargo, inspection and approval",
          "Challenge unexpected substitute vehicle"
        ],
        [
          "transport.clean",
          "Vehicle cleaning and release",
          "Fleet",
          "Cleaning history, inspection and release decision",
          "Check previous load residue"
        ],
        [
          "transport.route",
          "Route and transshipment",
          "Dispatch",
          "Route, stops, subcontractors and handover records",
          "Reconcile unplanned transshipment"
        ],
        [
          "transport.load",
          "Loading separation and securing",
          "Dispatch",
          "Load plan, identity, segregation and inspection",
          "Challenge mixed load"
        ],
        [
          "transport.seal",
          "Seal and chain-of-custody transfer",
          "Dispatch",
          "Seal identity, custody events and exception records",
          "Reconcile broken seal"
        ],
        [
          "transport.breakdown",
          "Breakdown and emergency transfer",
          "Fleet",
          "Contingency plan, replacement approval and custody record",
          "Test emergency vehicle transfer"
        ],
        [
          "transport.delivery",
          "Delivery acceptance",
          "Dispatch",
          "Proof of delivery and discrepancy disposition",
          "Reconcile shortage or rejected consignment"
        ],
        [
          "warehouse.zoning",
          "Certified lot physical boundaries",
          "Warehouse",
          "Site plan, barriers, bin IDs and scope",
          "Inspect physical separation of certified area"
        ],
        [
          "warehouse.inbound",
          "Receiving dock and inspection",
          "Warehouse",
          "Appointment, consignment, seal and acceptance record",
          "Trace inbound exception"
        ],
        [
          "warehouse.putaway",
          "Put-away and bin status enforcement",
          "Warehouse",
          "WMS zone rules, location and override logs",
          "Attempt prohibited bin movement"
        ],
        [
          "warehouse.storage",
          "Stored goods identification and segregation",
          "Warehouse",
          "Labels, stock classification and aisle checks",
          "Locate certified vs uncertified halal goods"
        ],
        [
          "warehouse.inventory",
          "Inventory and pallet genealogy",
          "Warehouse",
          "Cycle counts, splits, merges and lot movements",
          "Reconcile split pallet"
        ],
        [
          "warehouse.pick",
          "Pick pack and staging",
          "Warehouse",
          "Pick task, lot, staging location and release status",
          "Challenge pick from held stock"
        ],
        [
          "warehouse.crossdock",
          "Cross-dock and temporary staging",
          "Warehouse",
          "Dock assignment and custody transfers",
          "Trace shipment without storage scan"
        ],
        [
          "warehouse.cold",
          "Cold room segregation and conditions",
          "Warehouse",
          "Zone, temperature mapping and excursion logs",
          "Challenge failed logger"
        ],
        [
          "warehouse.returns",
          "Returns, damage and quarantine",
          "Warehouse",
          "Return identity, status and disposition",
          "Test damaged pallet isolation"
        ],
        [
          "warehouse.maintenance",
          "Cleaning, pest and maintenance controls",
          "Engineering",
          "Work permits, chemicals and release inspection",
          "Check post-maintenance release"
        ],
        [
          "warehouse.outbound",
          "Outbound dispatch reconciliation",
          "Warehouse",
          "Order, pallet, vehicle and custody evidence",
          "Trace mispicked lot"
        ],
        [
          "retail.scope",
          "Retail/distributor operational boundary",
          "Retail",
          "Store plan, activity and certificate scope",
          "Check distributor versus food retail conditions"
        ],
        [
          "retail.display",
          "Display and stock segregation",
          "Retail",
          "Shelf plan and stock records",
          "Observe unauthorized shelf move"
        ],
        [
          "retail.receive",
          "Retail receiving",
          "Retail",
          "Delivery acceptance and source documents",
          "Reject unapproved substitute"
        ],
        [
          "retail.spill",
          "Spill and contamination response",
          "Retail",
          "Incident, affected stock and clearance",
          "Challenge spill across boundary"
        ],
        [
          "retail.claim",
          "Product claims and display labels",
          "Retail",
          "Product certification status and approved claim",
          "Check misleading shelf signage"
        ],
        [
          "retail.online",
          "Online fulfilment and picking",
          "Retail",
          "Order mapping, fulfilment scope and returns",
          "Compare online listing to actual SKU"
        ],
        [
          "retail.withdraw",
          "Retail withdrawal and customer contact",
          "Retail",
          "Affected stock and customer notification",
          "Test blocked SKU checkout"
        ]
      ]
    },
    "oem": {
      "ref": "MPPHM 2020 §18(8); MHMS §7(5); underlying product standard",
      "unit": "S19",
      "rows": [
        [
          "service",
          "OEM service certification scope",
          "Management",
          "Current service certificate and scope decision",
          "Distinguish service scope from client SKU claim"
        ],
        [
          "customer",
          "Client acceptance and responsibilities",
          "Commercial",
          "Customer agreement, scope and responsibility allocation",
          "Challenge customer with undeclared product"
        ],
        [
          "product",
          "Client product certification boundary",
          "Regulatory",
          "Actual product owner, application and certificate scope",
          "Reject automatic transfer of service certification"
        ],
        [
          "formula",
          "Client formula and intellectual property control",
          "R&D",
          "Controlled customer BOM and change authorization",
          "Trace client-approved recipe revision"
        ],
        [
          "materials",
          "Customer-supplied materials",
          "Procurement",
          "Original manufacturer and evidence approval",
          "Challenge client-supplied unapproved input"
        ],
        [
          "segregation",
          "Customer and production segregation",
          "Production",
          "Scheduling, line clearance and material identity",
          "Check consecutive client runs"
        ],
        [
          "subcontract",
          "Subcontracted manufacturing",
          "Quality",
          "Approved providers and actual site scopes",
          "Challenge outsourced process step"
        ],
        [
          "changes",
          "Change and substitution notification",
          "Quality",
          "Client and regulatory decision records",
          "Block unauthorized reformulation"
        ],
        [
          "labels",
          "Client artwork and mark authorization",
          "Regulatory",
          "Artwork approval and product scope evidence",
          "Check wrong client packaging"
        ],
        [
          "trace",
          "Client batch and distribution genealogy",
          "Operations",
          "Work order, materials, lot and delivery records",
          "Trace shared input across affected clients"
        ],
        [
          "release",
          "Release responsibilities",
          "Quality",
          "Client and manufacturer approval criteria",
          "Challenge missing client approval"
        ],
        [
          "complaints",
          "Complaint, recall and client escalation",
          "Quality",
          "Notification, affected scope and corrective actions",
          "Test multi-client recall"
        ],
        [
          "termination",
          "Contract termination and records",
          "Management",
          "Remaining stock, labels, documents and disposition",
          "Prevent use of obsolete customer label"
        ]
      ]
    }
  },
  "lifecycle": [
    [
      "LIF-SCOPE",
      "Exact scope and applicability",
      "Filing",
      "Entity, category, site, products/services and exclusions",
      "Compare facility activity to scope statement",
      "C01"
    ],
    [
      "LIF-LICENCE",
      "Legal registration and permits",
      "Regulatory",
      "Current registrations, licences and applicable statutory approvals",
      "Match actual site and activity to permit",
      "C01"
    ],
    [
      "LIF-CURRENCY",
      "Operative legal and standard editions",
      "Regulatory",
      "Version register, amendments, effective dates and licensed text",
      "Identify stale or conflicting source before reliance",
      "R01"
    ],
    [
      "LIF-ELIGIBILITY",
      "Application route and prerequisites",
      "Filing",
      "Current route decision and evidence of applicable prerequisites",
      "Check new, renewal, expired and change route independently",
      "C03"
    ],
    [
      "LIF-PORTAL",
      "MYeHALAL and ingredient reconciliation",
      "Filing",
      "Current authorized workflow, product/ingredient mapping and filing record",
      "Reconcile controlled source list against application",
      "P02"
    ],
    [
      "LIF-AUDIT",
      "Audit preparation and evidence",
      "Audit",
      "Scope, sample plan, records and site access",
      "Follow one transaction end to end",
      "A01"
    ],
    [
      "LIF-NCR",
      "Nonconformity and corrective action",
      "Quality",
      "Finding, containment, root cause, action and retest",
      "Challenge premature closure",
      "E02"
    ],
    [
      "LIF-CLAIM",
      "Certificate and mark scope",
      "Regulatory",
      "Authority decision, exact scope and label approval",
      "Check claim for unlisted site or product",
      "C04"
    ],
    [
      "LIF-CHANGE",
      "Scope, ingredient and site changes",
      "Management",
      "Change request, authority instruction and version record",
      "Hold new activity until applicable decision",
      "E03"
    ],
    [
      "LIF-RENEWAL",
      "Renewal and expiry",
      "Filing",
      "Actual certificate and confirmed filing dates",
      "Test late filing and expired status separately",
      "E03"
    ],
    [
      "LIF-SURVEILLANCE",
      "Surveillance and continuous compliance",
      "Halal lead",
      "Monitoring, incidents and authority correspondence",
      "Trace surveillance finding through action",
      "E02"
    ],
    [
      "LIF-RESTORE",
      "Suspension, withdrawal and restoration",
      "Management",
      "Authority notice, restrictions and formal restoration decision",
      "Prevent internal closure from lifting external restriction",
      "C04"
    ]
  ],
  "profiles": {
    "food": [
      {
        "category": "micro",
        "system": "IHCS"
      },
      {
        "category": "small",
        "system": "IHCS"
      },
      {
        "category": "medium_large",
        "system": "HAS"
      }
    ],
    "cosmetics": [
      {
        "category": "micro",
        "system": "IHCS"
      },
      {
        "category": "small",
        "system": "IHCS"
      },
      {
        "category": "medium_large",
        "system": "HAS"
      }
    ],
    "pharmaceuticals": [
      {
        "category": "micro",
        "system": "IHCS"
      },
      {
        "category": "small",
        "system": "IHCS"
      },
      {
        "category": "medium_large",
        "system": "HAS"
      }
    ],
    "consumer_goods": [
      {
        "category": "micro",
        "system": "IHCS"
      },
      {
        "category": "small",
        "system": "IHCS"
      },
      {
        "category": "medium_large",
        "system": "HAS"
      }
    ],
    "medical_devices": [
      {
        "category": "micro",
        "system": "IHCS"
      },
      {
        "category": "small",
        "system": "IHCS"
      },
      {
        "category": "medium_large",
        "system": "HAS"
      }
    ],
    "food_premises": [
      {
        "category": "restaurant_cafe_1_2",
        "system": "IHCS"
      },
      {
        "category": "chain",
        "system": "HAS"
      },
      {
        "category": "hotel",
        "system": "HAS"
      },
      {
        "category": "catering_medium_large",
        "system": "HAS"
      },
      {
        "category": "catering_small",
        "system": "IHCS"
      },
      {
        "category": "managed_food_court",
        "system": "HAS"
      },
      {
        "category": "kiosk_1_2",
        "system": "IHCS"
      },
      {
        "category": "mobile_1_2",
        "system": "IHCS"
      }
    ],
    "slaughterhouse": [
      {
        "category": "small",
        "system": "IHCS"
      },
      {
        "category": "medium_large",
        "system": "HAS"
      }
    ],
    "logistics": [
      {
        "category": "micro",
        "subcategory": "integrated",
        "system": "IHCS"
      },
      {
        "category": "micro",
        "subcategory": "transport",
        "system": "IHCS"
      },
      {
        "category": "micro",
        "subcategory": "warehouse",
        "system": "IHCS"
      },
      {
        "category": "micro",
        "subcategory": "retail",
        "system": "IHCS"
      },
      {
        "category": "small",
        "subcategory": "integrated",
        "system": "IHCS"
      },
      {
        "category": "small",
        "subcategory": "transport",
        "system": "IHCS"
      },
      {
        "category": "small",
        "subcategory": "warehouse",
        "system": "IHCS"
      },
      {
        "category": "small",
        "subcategory": "retail",
        "system": "IHCS"
      },
      {
        "category": "medium_large",
        "subcategory": "integrated",
        "system": "HAS"
      },
      {
        "category": "medium_large",
        "subcategory": "transport",
        "system": "HAS"
      },
      {
        "category": "medium_large",
        "subcategory": "warehouse",
        "system": "HAS"
      },
      {
        "category": "medium_large",
        "subcategory": "retail",
        "system": "HAS"
      }
    ],
    "oem": [
      {
        "category": "micro",
        "subcategory": "food",
        "system": "IHCS"
      },
      {
        "category": "micro",
        "subcategory": "cosmetics",
        "system": "IHCS"
      },
      {
        "category": "micro",
        "subcategory": "pharmaceuticals",
        "system": "IHCS"
      },
      {
        "category": "micro",
        "subcategory": "consumer_goods",
        "system": "IHCS"
      },
      {
        "category": "micro",
        "subcategory": "medical_devices",
        "system": "IHCS"
      },
      {
        "category": "micro",
        "subcategory": "slaughterhouse",
        "system": "IHCS"
      },
      {
        "category": "small",
        "subcategory": "food",
        "system": "IHCS"
      },
      {
        "category": "small",
        "subcategory": "cosmetics",
        "system": "IHCS"
      },
      {
        "category": "small",
        "subcategory": "pharmaceuticals",
        "system": "IHCS"
      },
      {
        "category": "small",
        "subcategory": "consumer_goods",
        "system": "IHCS"
      },
      {
        "category": "small",
        "subcategory": "medical_devices",
        "system": "IHCS"
      },
      {
        "category": "small",
        "subcategory": "slaughterhouse",
        "system": "IHCS"
      },
      {
        "category": "medium_large",
        "subcategory": "food",
        "system": "HAS"
      },
      {
        "category": "medium_large",
        "subcategory": "cosmetics",
        "system": "HAS"
      },
      {
        "category": "medium_large",
        "subcategory": "pharmaceuticals",
        "system": "HAS"
      },
      {
        "category": "medium_large",
        "subcategory": "consumer_goods",
        "system": "HAS"
      },
      {
        "category": "medium_large",
        "subcategory": "medical_devices",
        "system": "HAS"
      },
      {
        "category": "medium_large",
        "subcategory": "slaughterhouse",
        "system": "HAS"
      }
    ]
  }
};
export const {catalogue,lifecycle,profiles}=data;
const manualUrl="https://jaips.perlis.gov.my/phocadownload/MPPHM%20Domestik%202020%20JAKIM-JAIN.pdf";
const sourcePortal="https://www.halal.gov.my/";
const amendmentUrl="https://www.halal.gov.my/pdf/pekeliling/PPSHMBIL1-2026.pdf";
const ingredientCircular="https://www.halal.gov.my/pdf/pekeliling/PEK.BILANGAN.1.2025.pdf";
const schemeSection={food:1,cosmetics:2,pharmaceuticals:3,food_premises:4,consumer_goods:5,logistics:6,slaughterhouse:7,oem:8,medical_devices:9};
const mhmsSection={food:1,cosmetics:1,pharmaceuticals:1,consumer_goods:1,medical_devices:1,food_premises:2,slaughterhouse:3,logistics:4,oem:5};
const premisesScope={
 restaurant_cafe_1_2:"Individual restaurant or cafe; check actual outlet count, common brand and kitchen.",
 chain:"Chain of outlets; map branch-specific obligations and common management controls.",
 hotel:"Hotel kitchen, banquet, outlet and service boundaries; do not equate hospitality recognition with food certification.",
 catering_medium_large:"Catering operations, off-site service, transport and branch governance.",
 catering_small:"Small catering operation; verify kitchen scope and applicable supervisor requirements.",
 managed_food_court:"Operator, tenant and shared-facility boundaries; verify each tenant's actual activities.",
 kiosk_1_2:"Kiosk and supplying kitchen; confirm count, brand and actual processing.",
 mobile_1_2:"Mobile premises and supplying base; verify location, licensing and movement."
};
export function schemeProfile(p){
 const matches=profiles[p.scheme].filter(x=>x.category===p.category&&(x.subcategory??null)===(p.subcategory??null));
 if(matches.length!==1)return null;
 const x=matches[0];
 return {...x,profileStatus:"provisional_baseline_not_verified",scopeReview:p.scheme==="food_premises"?premisesScope[x.category]:p.scheme==="logistics"?"Confirm actual service type, physical premises, custody boundaries and additional services.":p.scheme==="oem"?"Confirm contract manufacturing scope and exact underlying product scheme; no automatic client product certification.":"Confirm actual industry classification, activity and site; turnover alone is insufficient.",manualLocator:"MPPHM 2020 §18("+schemeSection[p.scheme]+")",managementLocator:"MHMS 2020 §7("+mhmsSection[p.scheme]+")",sourceUrls:[manualUrl,amendmentUrl,sourcePortal]};
}
function refFor(s,key){
 if(s==="logistics"){
  if(key.startsWith("transport."))return "MPPHM 2020 §18(6)(j); MHMS §7(4); MS 2400-1:2019";
  if(key.startsWith("warehouse."))return "MPPHM 2020 §18(6)(k); MHMS §7(4); MS 2400-2:2019";
  if(key.startsWith("retail."))return "MPPHM 2020 §18(6)(l); MHMS §7(4); MS 2400-3:2019";
 }
 if((s==="food"||s==="pharmaceuticals")&&key==="monitor")return catalogue[s].ref+"; JAKIM Circular 1/2025 and applicable schedules";
 return catalogue[s].ref;
}
function applicabilityNote(s,key,p){
 if(s==="food_premises"){
  const keys={hotel:["hotel"],catering:["catering_medium_large","catering_small"],court:["managed_food_court"],mobile:["mobile_1_2","kiosk_1_2"],chain:["chain"]};
  if(keys[key])return keys[key].includes(p.category)?"declared_category_match_requires_review":"conditional_activity_check_do_not_self_exclude";
 }
 return "candidate_pending_source_and_scope_review";
}
export function schemeDepth(p){
 const scope=schemeProfile(p);
 const out=lifecycle.map(([id,title,owner,evidence,test,unit])=>({id,title,owner,reference:"MPPHM 2020 and applicable effective instructions (reconciliation pending)",academyUnitCandidate:unit,expectedEvidence:evidence,practicalTest:test,controlClass:"proposed_operational_screening",sourceUrls:[manualUrl,amendmentUrl,sourcePortal],sourceQualification:"baseline_and_amendments_require_operative_review"}));
 function add(s,prefix){
  const c=catalogue[s];
  for(const [key,title,owner,evidence,test] of c.rows){
   if(s==="logistics"&&scope&&scope.subcategory!=="integrated"&&key.includes(".")&&!key.startsWith(scope.subcategory+"."))continue;
   out.push({id:prefix+key.toUpperCase().replaceAll(".","-"),title,owner,reference:refFor(s,key),academyUnitCandidate:s==="logistics"&&key.startsWith("warehouse.")?"S04":s==="logistics"&&key.startsWith("retail.")?"S05":c.unit,expectedEvidence:evidence,practicalTest:test,controlClass:"proposed_operational_screening",sourceUrls:[manualUrl,amendmentUrl,sourcePortal,...((s==="food"||s==="pharmaceuticals")&&key==="monitor"?[ingredientCircular]:[])],sourceQualification:"baseline_locator_not_a_verified_operative_clause",applicability:applicabilityNote(s,key,p)});
  }
 }
 add(p.scheme,"SC-");
 if(p.scheme==="oem")for(const s of scope?[scope.subcategory]:["food","cosmetics","pharmaceuticals","consumer_goods","medical_devices","slaughterhouse"])add(s,"OEM-"+s.toUpperCase()+"-");
 return out.map(c=>({applicability:"candidate_pending_source_and_scope_review",...c,excludeByUser:false}));
}
