const version = "0.1.0";

const schemes = {
  "food": "Food and beverage products",
  "cosmetics": "Cosmetics",
  "pharmaceuticals": "Pharmaceuticals",
  "consumer_goods": "Consumer goods",
  "medical_devices": "Medical devices",
  "food_premises": "Food premises",
  "slaughterhouse": "Slaughterhouse",
  "logistics": "Logistics",
  "oem": "Contract manufacturing"
};

const common = [
  [
    "POLICY",
    "Halal policy",
    "MHMS 2020, §§5–6 (baseline)",
    "Management",
    "H01",
    "Approved policy and communication records"
  ],
  [
    "MATERIALS",
    "Material origin and approval",
    "MHMS 2020 §5(7); applicable scheme criteria",
    "Procurement",
    "H03",
    "Original manufacturer, specifications and applicable supporting evidence"
  ],
  [
    "TRACE",
    "Traceability and custody",
    "MHMS 2020 §5(9); applicable scheme criteria",
    "Operations",
    "H04",
    "Lot records, movement and quantity reconciliation"
  ],
  [
    "RECORDS",
    "Controlled records",
    "MHMS 2020 §5(13); applicable scheme criteria",
    "Quality",
    "H02",
    "Current document index, controlled records and retention controls"
  ],
  [
    "PERSONNEL",
    "Personnel and appointments",
    "MPPHM (Domestic) 2020, as amended; scheme-specific criteria",
    "HR",
    "E01",
    "Shift roster, appointments and qualifications"
  ],
  [
    "TRAINING",
    "Training and competence",
    "MHMS 2020 §5(8); applicable scheme criteria",
    "Training",
    "E02",
    "Training records and observed competence"
  ],
  [
    "APPLICATION",
    "Application eligibility and scope",
    "MPPHM (Domestic) 2020, as amended",
    "Filing lead",
    "C01",
    "Applicable category, site scope, prerequisites and current source"
  ],
  [
    "SYSTEM",
    "Documented halal management system",
    "MHMS 2020 §§5–7 (baseline)",
    "Halal lead",
    "H01",
    "Applicable system and controlled manual"
  ]
];

const has = [
  [
    "EXEC",
    "Halal Executive",
    "MHMS 2020 §5(3)",
    "HR",
    "E01",
    "Appointment and qualification evidence"
  ],
  [
    "COMMITTEE",
    "Internal Halal Committee",
    "MHMS 2020 §5(4)",
    "Management",
    "I01",
    "Membership, appointment, meetings and actions"
  ],
  [
    "AUDIT",
    "Internal halal audit",
    "MHMS 2020 §5(5)",
    "Audit lead",
    "A01",
    "Audit programme, appointment, findings and retest"
  ],
  [
    "RISK",
    "Halal risk control",
    "MHMS 2020 §5(6)",
    "Halal lead",
    "H03",
    "Process map, HCP register and verification"
  ],
  [
    "RECALL",
    "Mock recall",
    "MHMS 2020 §5(9)",
    "Operations",
    "H04",
    "Timed exercise, reconciliation and corrective actions"
  ],
  [
    "REVIEW",
    "HAS review",
    "MHMS 2020 §5(10)",
    "Management",
    "H05",
    "Review records and decisions"
  ],
  [
    "LAB",
    "Laboratory analysis applicability",
    "MHMS 2020 §5(11); later applicable notices",
    "Quality",
    "H05",
    "Risk decision, sampling, method and laboratory scope"
  ],
  [
    "SERTU",
    "Sertu procedure and response",
    "MHMS 2020 §5(12); applicable authority guidance",
    "Quality",
    "F04",
    "Controlled procedure, escalation and incident records"
  ]
];

const sector = {
  "food": [
    "S01",
    "MS 1500:2019",
    "Formulation, processing aids, rework, sanitation and product labels"
  ],
  "cosmetics": [
    "S01",
    "MS 2634:2019",
    "Variant formulation, original manufacturer, cosmetic notification and manufacturing scope"
  ],
  "pharmaceuticals": [
    "S01",
    "MS 2424:2019",
    "Capsule and excipient origin, registration and manufacturing scope"
  ],
  "consumer_goods": [
    "C01",
    "MS 2738:2023",
    "Product composition, packaging and applicable transition"
  ],
  "medical_devices": [
    "C01",
    "MS 2636:2019",
    "Contact materials, coatings, adhesives and device regulatory scope"
  ],
  "food_premises": [
    "S02",
    "MPPHM (Domestic) 2020, as amended",
    "Premises, menu, ingredients, preparation and service boundaries"
  ],
  "slaughterhouse": [
    "S06",
    "MPPHM (Domestic) 2020, as amended; applicable slaughter requirements",
    "Facility, competent personnel, welfare and process controls"
  ],
  "logistics": [
    "S03",
    "MS 2400 series",
    "Transport, warehouse, retail scope, segregation, custody, subcontractors and incidents"
  ],
  "oem": [
    "C01",
    "MPPHM (Domestic) 2020, as amended; applicable product standard",
    "Contracted product scope, responsibilities, changes and traceability"
  ]
};

const sources = [
  {
    "id": "MHMS",
    "title": "Malaysian Halal Management System 2020",
    "status": "baseline_requires_currency_review",
    "locator": "Sections 5–7",
    "url": "https://www.halal.gov.my/"
  },
  {
    "id": "MPPHM",
    "title": "Manual Prosedur Pensijilan Halal Malaysia (Domestik) 2020",
    "status": "baseline_requires_amendment_reconciliation",
    "locator": "Applicable scheme and category",
    "url": "https://www.halal.gov.my/"
  },
  {
    "id": "PPSHM-2026-1",
    "title": "Circular 1/2026 — domestic manual amendments",
    "status": "public_reference_requires_operative_review",
    "locator": "Circular and annex",
    "url": "https://www.halal.gov.my/pdf/pekeliling/PPSHMBIL1-2026.pdf"
  },
  {
    "id": "PPSHM-2026-2",
    "title": "Circular 2/2026 — cancellation of HCA circular",
    "status": "public_reference_requires_operative_review",
    "locator": "Circular",
    "url": "https://www.halal.gov.my/pdf/pekeliling/PPSHMBIL2-2026.pdf"
  },
  {
    "id": "PPSHM-2025-1",
    "title": "Circular 1/2025 — ingredient self-monitoring",
    "status": "public_reference_requires_operative_review",
    "locator": "Circular and schedules",
    "url": "https://www.halal.gov.my/pdf/pekeliling/PEK.BILANGAN.1.2025.pdf"
  }
];

const schemas = {
  "start_readiness_assessment": {
    "type": "object",
    "properties": {
      "profile": {
        "type": "object",
        "properties": {
          "scheme": {
            "type": "string",
            "enum": [
              "food",
              "cosmetics",
              "pharmaceuticals",
              "consumer_goods",
              "medical_devices",
              "food_premises",
              "slaughterhouse",
              "logistics",
              "oem"
            ]
          },
          "site": {
            "type": "string",
            "minLength": 1,
            "maxLength": 100
          },
          "route": {
            "type": "string",
            "enum": [
              "domestic",
              "foreign",
              "unresolved"
            ]
          },
          "system": {
            "type": "string",
            "enum": [
              "IHCS",
              "HAS",
              "unresolved"
            ]
          },
          "application": {
            "type": "string",
            "enum": [
              "first",
              "renewal",
              "expired",
              "unresolved"
            ]
          },
          "category": {
            "type": "string",
            "minLength": 1,
            "maxLength": 100
          }
        },
        "required": [
          "scheme",
          "site",
          "route",
          "system",
          "application"
        ],
        "additionalProperties": false
      }
    },
    "required": [
      "profile"
    ],
    "additionalProperties": false
  },
  "resolve_applicable_requirements": {
    "type": "object",
    "properties": {
      "profile": {
        "type": "object",
        "properties": {
          "scheme": {
            "type": "string",
            "enum": [
              "food",
              "cosmetics",
              "pharmaceuticals",
              "consumer_goods",
              "medical_devices",
              "food_premises",
              "slaughterhouse",
              "logistics",
              "oem"
            ]
          },
          "site": {
            "type": "string",
            "minLength": 1,
            "maxLength": 100
          },
          "route": {
            "type": "string",
            "enum": [
              "domestic",
              "foreign",
              "unresolved"
            ]
          },
          "system": {
            "type": "string",
            "enum": [
              "IHCS",
              "HAS",
              "unresolved"
            ]
          },
          "application": {
            "type": "string",
            "enum": [
              "first",
              "renewal",
              "expired",
              "unresolved"
            ]
          },
          "category": {
            "type": "string",
            "minLength": 1,
            "maxLength": 100
          }
        },
        "required": [
          "scheme",
          "site",
          "route",
          "system",
          "application"
        ],
        "additionalProperties": false
      }
    },
    "required": [
      "profile"
    ],
    "additionalProperties": false
  },
  "score_readiness_assessment": {
    "type": "object",
    "properties": {
      "profile": {
        "type": "object",
        "properties": {
          "scheme": {
            "type": "string",
            "enum": [
              "food",
              "cosmetics",
              "pharmaceuticals",
              "consumer_goods",
              "medical_devices",
              "food_premises",
              "slaughterhouse",
              "logistics",
              "oem"
            ]
          },
          "site": {
            "type": "string",
            "minLength": 1,
            "maxLength": 100
          },
          "route": {
            "type": "string",
            "enum": [
              "domestic",
              "foreign",
              "unresolved"
            ]
          },
          "system": {
            "type": "string",
            "enum": [
              "IHCS",
              "HAS",
              "unresolved"
            ]
          },
          "application": {
            "type": "string",
            "enum": [
              "first",
              "renewal",
              "expired",
              "unresolved"
            ]
          },
          "category": {
            "type": "string",
            "minLength": 1,
            "maxLength": 100
          }
        },
        "required": [
          "scheme",
          "site",
          "route",
          "system",
          "application"
        ],
        "additionalProperties": false
      },
      "answers": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "controlId": {
              "type": "string",
              "minLength": 1,
              "maxLength": 60
            },
            "state": {
              "type": "string",
              "enum": [
                "yes",
                "partial",
                "no",
                "na",
                "unknown"
              ]
            },
            "evidenceIds": {
              "type": "array",
              "items": {
                "type": "string",
                "minLength": 1,
                "maxLength": 120
              },
              "maxItems": 20
            }
          },
          "required": [
            "controlId",
            "state"
          ],
          "additionalProperties": false
        },
        "maxItems": 100
      },
      "openBlockingNcrs": {
        "type": "integer",
        "minimum": 0,
        "maximum": 100000
      }
    },
    "required": [
      "profile",
      "answers"
    ],
    "additionalProperties": false
  },
  "explain_requirement": {
    "type": "object",
    "properties": {
      "controlId": {
        "type": "string",
        "minLength": 1,
        "maxLength": 60
      },
      "profile": {
        "type": "object",
        "properties": {
          "scheme": {
            "type": "string",
            "enum": [
              "food",
              "cosmetics",
              "pharmaceuticals",
              "consumer_goods",
              "medical_devices",
              "food_premises",
              "slaughterhouse",
              "logistics",
              "oem"
            ]
          },
          "site": {
            "type": "string",
            "minLength": 1,
            "maxLength": 100
          },
          "route": {
            "type": "string",
            "enum": [
              "domestic",
              "foreign",
              "unresolved"
            ]
          },
          "system": {
            "type": "string",
            "enum": [
              "IHCS",
              "HAS",
              "unresolved"
            ]
          },
          "application": {
            "type": "string",
            "enum": [
              "first",
              "renewal",
              "expired",
              "unresolved"
            ]
          },
          "category": {
            "type": "string",
            "minLength": 1,
            "maxLength": 100
          }
        },
        "required": [
          "scheme",
          "site",
          "route",
          "system",
          "application"
        ],
        "additionalProperties": false
      }
    },
    "required": [
      "controlId",
      "profile"
    ],
    "additionalProperties": false
  },
  "generate_learning_pathway": {
    "type": "object",
    "properties": {
      "profile": {
        "type": "object",
        "properties": {
          "scheme": {
            "type": "string",
            "enum": [
              "food",
              "cosmetics",
              "pharmaceuticals",
              "consumer_goods",
              "medical_devices",
              "food_premises",
              "slaughterhouse",
              "logistics",
              "oem"
            ]
          },
          "site": {
            "type": "string",
            "minLength": 1,
            "maxLength": 100
          },
          "route": {
            "type": "string",
            "enum": [
              "domestic",
              "foreign",
              "unresolved"
            ]
          },
          "system": {
            "type": "string",
            "enum": [
              "IHCS",
              "HAS",
              "unresolved"
            ]
          },
          "application": {
            "type": "string",
            "enum": [
              "first",
              "renewal",
              "expired",
              "unresolved"
            ]
          },
          "category": {
            "type": "string",
            "minLength": 1,
            "maxLength": 100
          }
        },
        "required": [
          "scheme",
          "site",
          "route",
          "system",
          "application"
        ],
        "additionalProperties": false
      },
      "answers": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "controlId": {
              "type": "string",
              "minLength": 1,
              "maxLength": 60
            },
            "state": {
              "type": "string",
              "enum": [
                "yes",
                "partial",
                "no",
                "na",
                "unknown"
              ]
            },
            "evidenceIds": {
              "type": "array",
              "items": {
                "type": "string",
                "minLength": 1,
                "maxLength": 120
              },
              "maxItems": 20
            }
          },
          "required": [
            "controlId",
            "state"
          ],
          "additionalProperties": false
        },
        "maxItems": 100
      }
    },
    "required": [
      "profile",
      "answers"
    ],
    "additionalProperties": false
  },
  "generate_capa_plan": {
    "type": "object",
    "properties": {
      "profile": {
        "type": "object",
        "properties": {
          "scheme": {
            "type": "string",
            "enum": [
              "food",
              "cosmetics",
              "pharmaceuticals",
              "consumer_goods",
              "medical_devices",
              "food_premises",
              "slaughterhouse",
              "logistics",
              "oem"
            ]
          },
          "site": {
            "type": "string",
            "minLength": 1,
            "maxLength": 100
          },
          "route": {
            "type": "string",
            "enum": [
              "domestic",
              "foreign",
              "unresolved"
            ]
          },
          "system": {
            "type": "string",
            "enum": [
              "IHCS",
              "HAS",
              "unresolved"
            ]
          },
          "application": {
            "type": "string",
            "enum": [
              "first",
              "renewal",
              "expired",
              "unresolved"
            ]
          },
          "category": {
            "type": "string",
            "minLength": 1,
            "maxLength": 100
          }
        },
        "required": [
          "scheme",
          "site",
          "route",
          "system",
          "application"
        ],
        "additionalProperties": false
      },
      "answers": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "controlId": {
              "type": "string",
              "minLength": 1,
              "maxLength": 60
            },
            "state": {
              "type": "string",
              "enum": [
                "yes",
                "partial",
                "no",
                "na",
                "unknown"
              ]
            },
            "evidenceIds": {
              "type": "array",
              "items": {
                "type": "string",
                "minLength": 1,
                "maxLength": 120
              },
              "maxItems": 20
            }
          },
          "required": [
            "controlId",
            "state"
          ],
          "additionalProperties": false
        },
        "maxItems": 100
      }
    },
    "required": [
      "profile",
      "answers"
    ],
    "additionalProperties": false
  },
  "search_regulatory_sources": {
    "type": "object",
    "properties": {
      "query": {
        "type": "string",
        "minLength": 1,
        "maxLength": 200
      }
    },
    "required": [
      "query"
    ],
    "additionalProperties": false
  },
  "evaluate_material_evidence": {
    "type": "object",
    "properties": {
      "material": {
        "type": "string",
        "minLength": 1,
        "maxLength": 100
      },
      "originalManufacturerIdentified": {
        "type": "boolean"
      },
      "scopeMatched": {
        "type": "boolean"
      },
      "lotMatched": {
        "type": "boolean"
      },
      "custodySatisfied": {
        "type": "boolean"
      },
      "evidenceIds": {
        "type": "array",
        "items": {
          "type": "string",
          "minLength": 1,
          "maxLength": 120
        },
        "maxItems": 20
      }
    },
    "required": [
      "material",
      "originalManufacturerIdentified",
      "scopeMatched",
      "lotMatched",
      "custodySatisfied",
      "evidenceIds"
    ],
    "additionalProperties": false
  },
  "run_mock_recall": {
    "type": "object",
    "properties": {
      "produced": {
        "type": "integer",
        "minimum": 0,
        "maximum": 1000000000
      },
      "held": {
        "type": "integer",
        "minimum": 0,
        "maximum": 1000000000
      },
      "distributed": {
        "type": "integer",
        "minimum": 0,
        "maximum": 1000000000
      },
      "disposed": {
        "type": "integer",
        "minimum": 0,
        "maximum": 1000000000
      },
      "customersIdentified": {
        "type": "boolean"
      }
    },
    "required": [
      "produced",
      "held",
      "distributed",
      "disposed",
      "customersIdentified"
    ],
    "additionalProperties": false
  },
  "calculate_renewal_dates": {
    "type": "object",
    "properties": {
      "expiry": {
        "type": "string",
        "minLength": 1,
        "maxLength": 10
      },
      "asOf": {
        "type": "string",
        "minLength": 1,
        "maxLength": 10
      },
      "confirmedEarliest": {
        "type": "string",
        "minLength": 1,
        "maxLength": 10
      },
      "confirmedLatest": {
        "type": "string",
        "minLength": 1,
        "maxLength": 10
      }
    },
    "required": [
      "expiry",
      "asOf"
    ],
    "additionalProperties": false
  }
};

const descriptions = {
  "start_readiness_assessment": "Start a provisional internal readiness assessment. No records are persisted.",
  "resolve_applicable_requirements": "Return candidate controls and explicit applicability review gates. Not a legal determination.",
  "score_readiness_assessment": "Score self-declarations without permitting mandatory N/A exclusions or claiming verified readiness.",
  "explain_requirement": "Explain a candidate control, source locator and expected evidence.",
  "generate_learning_pathway": "Return candidate Academy unit references for unresolved controls.",
  "generate_capa_plan": "Return suggested corrective tasks; no changes to real records.",
  "search_regulatory_sources": "Search the embedded public-source metadata, not the licensed regulatory corpus.",
  "evaluate_material_evidence": "Evaluate declared material evidence completeness; never authorize material release.",
  "run_mock_recall": "Run a training quantity reconciliation, not a production recall.",
  "calculate_renewal_dates": "Compare dates supplied from an independently confirmed filing instruction; never invent a filing window."
};

const toolList = [
  {
    "name": "start_readiness_assessment",
    "description": "Start a provisional internal readiness assessment. No records are persisted.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "profile": {
          "type": "object",
          "properties": {
            "scheme": {
              "type": "string",
              "enum": [
                "food",
                "cosmetics",
                "pharmaceuticals",
                "consumer_goods",
                "medical_devices",
                "food_premises",
                "slaughterhouse",
                "logistics",
                "oem"
              ]
            },
            "site": {
              "type": "string",
              "minLength": 1,
              "maxLength": 100
            },
            "route": {
              "type": "string",
              "enum": [
                "domestic",
                "foreign",
                "unresolved"
              ]
            },
            "system": {
              "type": "string",
              "enum": [
                "IHCS",
                "HAS",
                "unresolved"
              ]
            },
            "application": {
              "type": "string",
              "enum": [
                "first",
                "renewal",
                "expired",
                "unresolved"
              ]
            },
            "category": {
              "type": "string",
              "minLength": 1,
              "maxLength": 100
            }
          },
          "required": [
            "scheme",
            "site",
            "route",
            "system",
            "application"
          ],
          "additionalProperties": false
        }
      },
      "required": [
        "profile"
      ],
      "additionalProperties": false
    },
    "annotations": {
      "readOnlyHint": true,
      "destructiveHint": false,
      "openWorldHint": false
    }
  },
  {
    "name": "resolve_applicable_requirements",
    "description": "Return candidate controls and explicit applicability review gates. Not a legal determination.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "profile": {
          "type": "object",
          "properties": {
            "scheme": {
              "type": "string",
              "enum": [
                "food",
                "cosmetics",
                "pharmaceuticals",
                "consumer_goods",
                "medical_devices",
                "food_premises",
                "slaughterhouse",
                "logistics",
                "oem"
              ]
            },
            "site": {
              "type": "string",
              "minLength": 1,
              "maxLength": 100
            },
            "route": {
              "type": "string",
              "enum": [
                "domestic",
                "foreign",
                "unresolved"
              ]
            },
            "system": {
              "type": "string",
              "enum": [
                "IHCS",
                "HAS",
                "unresolved"
              ]
            },
            "application": {
              "type": "string",
              "enum": [
                "first",
                "renewal",
                "expired",
                "unresolved"
              ]
            },
            "category": {
              "type": "string",
              "minLength": 1,
              "maxLength": 100
            }
          },
          "required": [
            "scheme",
            "site",
            "route",
            "system",
            "application"
          ],
          "additionalProperties": false
        }
      },
      "required": [
        "profile"
      ],
      "additionalProperties": false
    },
    "annotations": {
      "readOnlyHint": true,
      "destructiveHint": false,
      "openWorldHint": false
    }
  },
  {
    "name": "score_readiness_assessment",
    "description": "Score self-declarations without permitting mandatory N/A exclusions or claiming verified readiness.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "profile": {
          "type": "object",
          "properties": {
            "scheme": {
              "type": "string",
              "enum": [
                "food",
                "cosmetics",
                "pharmaceuticals",
                "consumer_goods",
                "medical_devices",
                "food_premises",
                "slaughterhouse",
                "logistics",
                "oem"
              ]
            },
            "site": {
              "type": "string",
              "minLength": 1,
              "maxLength": 100
            },
            "route": {
              "type": "string",
              "enum": [
                "domestic",
                "foreign",
                "unresolved"
              ]
            },
            "system": {
              "type": "string",
              "enum": [
                "IHCS",
                "HAS",
                "unresolved"
              ]
            },
            "application": {
              "type": "string",
              "enum": [
                "first",
                "renewal",
                "expired",
                "unresolved"
              ]
            },
            "category": {
              "type": "string",
              "minLength": 1,
              "maxLength": 100
            }
          },
          "required": [
            "scheme",
            "site",
            "route",
            "system",
            "application"
          ],
          "additionalProperties": false
        },
        "answers": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "controlId": {
                "type": "string",
                "minLength": 1,
                "maxLength": 60
              },
              "state": {
                "type": "string",
                "enum": [
                  "yes",
                  "partial",
                  "no",
                  "na",
                  "unknown"
                ]
              },
              "evidenceIds": {
                "type": "array",
                "items": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 120
                },
                "maxItems": 20
              }
            },
            "required": [
              "controlId",
              "state"
            ],
            "additionalProperties": false
          },
          "maxItems": 100
        },
        "openBlockingNcrs": {
          "type": "integer",
          "minimum": 0,
          "maximum": 100000
        }
      },
      "required": [
        "profile",
        "answers"
      ],
      "additionalProperties": false
    },
    "annotations": {
      "readOnlyHint": true,
      "destructiveHint": false,
      "openWorldHint": false
    }
  },
  {
    "name": "explain_requirement",
    "description": "Explain a candidate control, source locator and expected evidence.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "controlId": {
          "type": "string",
          "minLength": 1,
          "maxLength": 60
        },
        "profile": {
          "type": "object",
          "properties": {
            "scheme": {
              "type": "string",
              "enum": [
                "food",
                "cosmetics",
                "pharmaceuticals",
                "consumer_goods",
                "medical_devices",
                "food_premises",
                "slaughterhouse",
                "logistics",
                "oem"
              ]
            },
            "site": {
              "type": "string",
              "minLength": 1,
              "maxLength": 100
            },
            "route": {
              "type": "string",
              "enum": [
                "domestic",
                "foreign",
                "unresolved"
              ]
            },
            "system": {
              "type": "string",
              "enum": [
                "IHCS",
                "HAS",
                "unresolved"
              ]
            },
            "application": {
              "type": "string",
              "enum": [
                "first",
                "renewal",
                "expired",
                "unresolved"
              ]
            },
            "category": {
              "type": "string",
              "minLength": 1,
              "maxLength": 100
            }
          },
          "required": [
            "scheme",
            "site",
            "route",
            "system",
            "application"
          ],
          "additionalProperties": false
        }
      },
      "required": [
        "controlId",
        "profile"
      ],
      "additionalProperties": false
    },
    "annotations": {
      "readOnlyHint": true,
      "destructiveHint": false,
      "openWorldHint": false
    }
  },
  {
    "name": "generate_learning_pathway",
    "description": "Return candidate Academy unit references for unresolved controls.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "profile": {
          "type": "object",
          "properties": {
            "scheme": {
              "type": "string",
              "enum": [
                "food",
                "cosmetics",
                "pharmaceuticals",
                "consumer_goods",
                "medical_devices",
                "food_premises",
                "slaughterhouse",
                "logistics",
                "oem"
              ]
            },
            "site": {
              "type": "string",
              "minLength": 1,
              "maxLength": 100
            },
            "route": {
              "type": "string",
              "enum": [
                "domestic",
                "foreign",
                "unresolved"
              ]
            },
            "system": {
              "type": "string",
              "enum": [
                "IHCS",
                "HAS",
                "unresolved"
              ]
            },
            "application": {
              "type": "string",
              "enum": [
                "first",
                "renewal",
                "expired",
                "unresolved"
              ]
            },
            "category": {
              "type": "string",
              "minLength": 1,
              "maxLength": 100
            }
          },
          "required": [
            "scheme",
            "site",
            "route",
            "system",
            "application"
          ],
          "additionalProperties": false
        },
        "answers": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "controlId": {
                "type": "string",
                "minLength": 1,
                "maxLength": 60
              },
              "state": {
                "type": "string",
                "enum": [
                  "yes",
                  "partial",
                  "no",
                  "na",
                  "unknown"
                ]
              },
              "evidenceIds": {
                "type": "array",
                "items": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 120
                },
                "maxItems": 20
              }
            },
            "required": [
              "controlId",
              "state"
            ],
            "additionalProperties": false
          },
          "maxItems": 100
        }
      },
      "required": [
        "profile",
        "answers"
      ],
      "additionalProperties": false
    },
    "annotations": {
      "readOnlyHint": true,
      "destructiveHint": false,
      "openWorldHint": false
    }
  },
  {
    "name": "generate_capa_plan",
    "description": "Return suggested corrective tasks; no changes to real records.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "profile": {
          "type": "object",
          "properties": {
            "scheme": {
              "type": "string",
              "enum": [
                "food",
                "cosmetics",
                "pharmaceuticals",
                "consumer_goods",
                "medical_devices",
                "food_premises",
                "slaughterhouse",
                "logistics",
                "oem"
              ]
            },
            "site": {
              "type": "string",
              "minLength": 1,
              "maxLength": 100
            },
            "route": {
              "type": "string",
              "enum": [
                "domestic",
                "foreign",
                "unresolved"
              ]
            },
            "system": {
              "type": "string",
              "enum": [
                "IHCS",
                "HAS",
                "unresolved"
              ]
            },
            "application": {
              "type": "string",
              "enum": [
                "first",
                "renewal",
                "expired",
                "unresolved"
              ]
            },
            "category": {
              "type": "string",
              "minLength": 1,
              "maxLength": 100
            }
          },
          "required": [
            "scheme",
            "site",
            "route",
            "system",
            "application"
          ],
          "additionalProperties": false
        },
        "answers": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "controlId": {
                "type": "string",
                "minLength": 1,
                "maxLength": 60
              },
              "state": {
                "type": "string",
                "enum": [
                  "yes",
                  "partial",
                  "no",
                  "na",
                  "unknown"
                ]
              },
              "evidenceIds": {
                "type": "array",
                "items": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 120
                },
                "maxItems": 20
              }
            },
            "required": [
              "controlId",
              "state"
            ],
            "additionalProperties": false
          },
          "maxItems": 100
        }
      },
      "required": [
        "profile",
        "answers"
      ],
      "additionalProperties": false
    },
    "annotations": {
      "readOnlyHint": true,
      "destructiveHint": false,
      "openWorldHint": false
    }
  },
  {
    "name": "search_regulatory_sources",
    "description": "Search the embedded public-source metadata, not the licensed regulatory corpus.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "query": {
          "type": "string",
          "minLength": 1,
          "maxLength": 200
        }
      },
      "required": [
        "query"
      ],
      "additionalProperties": false
    },
    "annotations": {
      "readOnlyHint": true,
      "destructiveHint": false,
      "openWorldHint": false
    }
  },
  {
    "name": "evaluate_material_evidence",
    "description": "Evaluate declared material evidence completeness; never authorize material release.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "material": {
          "type": "string",
          "minLength": 1,
          "maxLength": 100
        },
        "originalManufacturerIdentified": {
          "type": "boolean"
        },
        "scopeMatched": {
          "type": "boolean"
        },
        "lotMatched": {
          "type": "boolean"
        },
        "custodySatisfied": {
          "type": "boolean"
        },
        "evidenceIds": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1,
            "maxLength": 120
          },
          "maxItems": 20
        }
      },
      "required": [
        "material",
        "originalManufacturerIdentified",
        "scopeMatched",
        "lotMatched",
        "custodySatisfied",
        "evidenceIds"
      ],
      "additionalProperties": false
    },
    "annotations": {
      "readOnlyHint": true,
      "destructiveHint": false,
      "openWorldHint": false
    }
  },
  {
    "name": "run_mock_recall",
    "description": "Run a training quantity reconciliation, not a production recall.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "produced": {
          "type": "integer",
          "minimum": 0,
          "maximum": 1000000000
        },
        "held": {
          "type": "integer",
          "minimum": 0,
          "maximum": 1000000000
        },
        "distributed": {
          "type": "integer",
          "minimum": 0,
          "maximum": 1000000000
        },
        "disposed": {
          "type": "integer",
          "minimum": 0,
          "maximum": 1000000000
        },
        "customersIdentified": {
          "type": "boolean"
        }
      },
      "required": [
        "produced",
        "held",
        "distributed",
        "disposed",
        "customersIdentified"
      ],
      "additionalProperties": false
    },
    "annotations": {
      "readOnlyHint": true,
      "destructiveHint": false,
      "openWorldHint": false
    }
  },
  {
    "name": "calculate_renewal_dates",
    "description": "Compare dates supplied from an independently confirmed filing instruction; never invent a filing window.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "expiry": {
          "type": "string",
          "minLength": 1,
          "maxLength": 10
        },
        "asOf": {
          "type": "string",
          "minLength": 1,
          "maxLength": 10
        },
        "confirmedEarliest": {
          "type": "string",
          "minLength": 1,
          "maxLength": 10
        },
        "confirmedLatest": {
          "type": "string",
          "minLength": 1,
          "maxLength": 10
        }
      },
      "required": [
        "expiry",
        "asOf"
      ],
      "additionalProperties": false
    },
    "annotations": {
      "readOnlyHint": true,
      "destructiveHint": false,
      "openWorldHint": false
    }
  }
];

function validate(s,v,path="$"){
  const fail=()=>{throw new Error("Invalid input at "+path)};
  if(s.type==="object"){if(!v||typeof v!=="object"||Array.isArray(v))fail();for(const k of s.required||[])if(!Object.hasOwn(v,k))fail();for(const [k,x] of Object.entries(v)){if(!Object.hasOwn(s.properties,k))fail();validate(s.properties[k],x,path+"."+k)}}
  else if(s.type==="array"){if(!Array.isArray(v)||v.length>s.maxItems)fail();v.forEach((x,i)=>validate(s.items,x,path+"["+i+"]"))}
  else if(s.type==="string"){if(typeof v!=="string"||(s.enum&&!s.enum.includes(v))||v.length<(s.minLength??0)||v.length>(s.maxLength??Infinity))fail()}
  else if(s.type==="boolean"){if(typeof v!=="boolean")fail()}
  else if(s.type==="integer"){if(!Number.isSafeInteger(v)||v<s.minimum||v>s.maximum)fail()}
}

function controls(p){
 const rows=[...common,...(p.system==="IHCS"?[]:has)];
 const [unit,ref,detail]=sector[p.scheme];
 rows.push(["SECTOR","Scheme-specific scope and controls",ref,"Sector lead",unit,detail]);
 return rows.map(([id,title,reference,owner,unit,evidence])=>({id,title,reference,owner,academyUnitCandidate:unit,expectedEvidence:evidence,applicability:"candidate_pending_source_and_scope_review",excludeByUser:false}));
}

function gates(p){return ["Current operative sources and exact scheme/category must be reconciled by authorized reviewer","Site-specific applicability and actual evidence must be independently verified",...(p.route!=="domestic"?["Foreign or unresolved route requires separate authority assessment"]:[]),...(p.system==="unresolved"?["Applicable HAS/IHCS system not confirmed"]:[]),...(p.application==="unresolved"?["Application route not confirmed"]:[]),...(p.application==="expired"?["Expired certificate: separate status and application-path review required"]:[])];}

function evaluate(p,answers,ncrs){
 const cs=controls(p), by=new Map();
 for(const a of answers){if(!cs.some(c=>c.id===a.controlId)||by.has(a.controlId))throw new Error("Unknown or duplicate control ID");by.set(a.controlId,a)}
 const results=cs.map(c=>{const a=by.get(c.id);const state=a?.state??"unknown";const evidenceCount=new Set(a?.evidenceIds??[]).size;return {...c,state,evidenceCount,assessment:state==="yes"?(evidenceCount?"declared_with_unverified_reference":"declared_without_evidence"):state==="na"?"applicability_review_required":"gap_or_unanswered"}});
 const declared=results.filter(r=>r.assessment==="declared_with_unverified_reference").length;
 const gaps=results.filter(r=>r.assessment!=="declared_with_unverified_reference");
 return {version,level:"HOLD_FOR_INDEPENDENT_REVIEW",scheme:schemes[p.scheme],candidateControls:results.length,declaredWithReferences:declared,declaredCoveragePercent:Math.round(declared/results.length*100),verifiedControls:0,verifiedReadiness:null,openBlockingNcrs:ncrs??null,gates:[...gates(p),...(ncrs===undefined?["Blocking NCR status not supplied"]:ncrs>0?["Open blocking NCRs"]:[])],results,gaps};
}

function date(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s)||!Number.isFinite(Date.parse(s+"T00:00:00Z"))||new Date(s+"T00:00:00Z").toISOString().slice(0,10)!==s)throw new Error("Invalid calendar date");return s}

function invoke(name,args){
 if(!Object.hasOwn(schemas,name))throw new Error("Unknown tool");
 validate(schemas[name],args);
 const p=args.profile;
 switch(name){
 case "start_readiness_assessment":case "resolve_applicable_requirements":return {version,scheme:schemes[p.scheme],profile:p,controls:controls(p),gates:gates(p),level:"PROVISIONAL"};
 case "score_readiness_assessment":return evaluate(p,args.answers,args.openBlockingNcrs);
 case "explain_requirement":{const c=controls(p).find(x=>x.id===args.controlId);if(!c)throw new Error("Unknown control");return c}
 case "generate_learning_pathway":return {version,units:[...new Set(evaluate(p,args.answers).gaps.map(x=>x.academyUnitCandidate))],status:"candidate_links_verify_against_academy"};
 case "generate_capa_plan":return {version,status:"proposed_not_approved",tasks:evaluate(p,args.answers).gaps.map(g=>({controlId:g.id,owner:g.owner,action:"Investigate and implement: "+g.title,evidence:g.expectedEvidence,closure:"Independent applicability and effectiveness retest"}))};
 case "search_regulatory_sources":{const q=args.query.toLowerCase().trim();return {version,coverage:"metadata_only",sources:sources.filter(s=>JSON.stringify(s).toLowerCase().includes(q))}}
 case "evaluate_material_evidence":{const gaps=["originalManufacturerIdentified","scopeMatched","lotMatched","custodySatisfied"].filter(k=>!args[k]);if(!args.evidenceIds.length)gaps.push("evidenceIds");return {material:args.material,status:"HOLD_FOR_AUTHORIZED_RELEASE",gaps,referenceCount:new Set(args.evidenceIds).size}}
 case "run_mock_recall":{const accounted=args.held+args.distributed+args.disposed;return {status:"training_only",accounted,variance:args.produced-accounted,reconciled:args.produced>0&&accounted===args.produced&&args.customersIdentified}}
 case "calculate_renewal_dates":{const expiry=date(args.expiry),asOf=date(args.asOf);if(Boolean(args.confirmedEarliest)!==Boolean(args.confirmedLatest))throw new Error("Both confirmed dates required");let stage="window_unconfirmed";if(args.confirmedEarliest){const early=date(args.confirmedEarliest),late=date(args.confirmedLatest);if(early>late||late>=expiry)throw new Error("Invalid filing window");stage=asOf<early?"before_window":asOf>late?"filing_date_passed":"within_window"}if(asOf>=expiry)stage="expiry_reached_verify_authority_status";return {expiry,asOf,stage,sourceStatus:"caller_supplied_dates_not_verified",level:"HOLD_FOR_AUTHORITY_AND_FILING_REVIEW"}}
 }
}

function dispatcher(){
 let initialized=false,ready=false;
 return function dispatch(m){
 const id=m?.id;
 const error=(code,message)=>({jsonrpc:"2.0",id:id??null,error:{code,message}});
 const result=r=>({jsonrpc:"2.0",id,result:r});
 if(!m||typeof m!=="object"||Array.isArray(m)||m.jsonrpc!=="2.0"||typeof m.method!=="string"||(id!==undefined&&typeof id!=="string"&&typeof id!=="number"))return error(-32600,"Invalid request");
 if(id===undefined){if(m.method==="notifications/initialized"&&initialized)ready=true;return undefined}
 if(m.method==="initialize"){if(initialized)return error(-32600,"Already initialized");if(typeof m.params?.protocolVersion!=="string")return error(-32602,"Missing protocol version");initialized=true;const supported=["2025-03-26","2025-06-18","2025-11-25"];return result({protocolVersion:supported.includes(m.params.protocolVersion)?m.params.protocolVersion:"2025-11-25",capabilities:{tools:{listChanged:false}},serverInfo:{name:"azkar-native-mcp",version},instructions:"Internal training and self-assessment only. Never treat declarations or metadata as verified regulatory approval."})}
 if(m.method==="ping")return result({});
 if(!ready)return error(-32000,"Initialize first");
 if(m.method==="tools/list")return result({tools:toolList});
 if(m.method==="tools/call"){try{const data=invoke(m.params?.name,m.params?.arguments??{});return result({content:[{type:"text",text:JSON.stringify(data)}],structuredContent:data})}catch(e){return result({isError:true,content:[{type:"text",text:e.message}]})}}
 return error(-32601,"Method not found");
 }
}
export { invoke, dispatcher, controls, evaluate, toolList };
