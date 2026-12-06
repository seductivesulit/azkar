# AZKAR branded regulatory and learning release

Copyright © 2026 Global Halal Supply Chain Limited HK. All rights reserved for the AZKAR application. Third-party source materials remain subject to their respective rights and licenses.

- Original supplied logo retained byte-for-byte; SHA-256 9983aa3bac51e1254745e5f6f7a2d112afc78bd03a5bf11f7fe136969a28f663. Derived emblem favicon and Apple touch icon.
- Corporate forest/ivory/champagne theme, responsive home, functional keyboard module search, mobile navigation dialog and grouped navigation.
- The four local directories contain 321 files with 274 unique content hashes. Import tool stages 50 curated knowledge sources (including 11 assessed playbooks and 8 supplementary learning resources); duplicate, archived and image-only records remain traceable in the protected inventory.
- Source reader verifies exact content digest. OCR, previews, standards pending license/edition review and historical sources are classified separately. Full licensed and OCR source passages are excluded from external AI model requests.
- No private corpus, source PDFs, extracted copyrighted standards, user database, embeddings, or keys are committed. To provision the same locally authorized corpus, run python scripts/import-authorized-corpus.py with the parent directory containing the four named source folders. Review the generated import-report.json before promoting the stage. Build the semantic index using AZKAR_KNOWLEDGE_DIR pointing at the stage; switch directories only after validating the manifest and retaining the previous corpus.
- The 2026 OCR amendment is not treated as automatically authoritative. Licensed/current clause sign-off, real-world model validation and independent human penetration testing remain separate acceptance requirements.

A complete text copy of a standard may enter the clause register only after an authorized reviewer records the applicable edition and license/authorization reference. OCR and preview records remain non-primary. The import script also supports a fresh checkout without a prior private corpus.

Original-file access is read-only, hash-verified, restricted to an explicit organization allowlist and source-root configuration. Set AZKAR_SOURCE_ROOT to the parent of the four authorized folders and AZKAR_SOURCE_REVIEW_ORGS to approved organization IDs (comma-separated). Files are served as attachments; no original content is published to GitHub.

## Source remediation refresh

Recovered circular extracts are classified as OCR references with original PDF SHA-256, page counts and matching page-marker status. The announcement index is a discovery aid only. Sanitized web captures retain original HTML fingerprints; the Scribd record is a public preview only. Raw HTML is not served, and recovered web captures are excluded from external model requests. Historical applicability and OCR accuracy still require review against the facsimile. Use `AZKAR_SEMANTIC_REUSE_DIR` pointing to an intact preceding corpus to reuse vectors only when its complete corpus fingerprint, model digest, passage fingerprints and vector dimensions match. `python scripts/verify-remediated-corpus.py knowledge/azkar-import-stage` verifies source hashes, page mapping and archive conversion records before promotion.
