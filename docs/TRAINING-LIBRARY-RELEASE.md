# AZKAR — Training library release

## Source audit (6 December 2026)
The authorized Jakim Training folder contains 109 files, 103 distinct SHA-256 hashes. Every file was inventoried, PDF text layers inspected, Markdown/TXT sampled, and Office archives checked. The four attached PDFs match local original SHA-256 hashes. Training material is not an official certification decision.

The canonical 195-page JAKIM-Aligned Halal Competency Training Playbook (Human Capital Edition, 2 October 2026) contains 25 volume bookmarks, six programme pillars and 19 core programmes, and describes a 514-item question bank. Its existing answer keys are study/practice materials, not a replacement for the existing 11 assessed AZKAR curricula and 66 server-graded questions. Original learning progress and IDs are preserved.

## Integration
- The checked-in training/library-catalog.json contains curated source paths, titles, learning categories, classifications and handling notes. scripts/training_library.py extends the private-corpus importer.
- Three original AZKAR workshops (risk controls/HCP, internal audit/CAPA, Maqasid/ethical governance) contain source-page references, exercises and proposed internal evaluation guidance.
- New PDFs are divided into bounded page-level learning units. The master playbook uses its 25 actual PDF volume bookmarks. Academy adds topic filtering, study/practice labels, source links and progress.
- New source IDs begin local-training- and are excluded from external Groq retrieval under the existing local-source filter. Raw third-party documents, full-text extracts, answer banks, company files, spreadsheets, learner records and embedding vectors stay in the authorized local corpus rather than the repository.
- The 2016 Ahmad Sahir Jais audit sample cites MS 1500:2009 and an older manual; the 7-page risk SOP contains blank annexures; the 2022 governance article is academic. These distinctions are preserved in the learning cards.
- oic-standards-halal.pdf is 34 pages but corrupt; MuPDF and Poppler cannot read its streams. It remains in the archive, without fabricated content. Image-only and partial text documents, alternate copies, company examples and commercial material have explicit original-only classifications.
- Restore/provision: run python scripts/import-authorized-corpus.py from a fresh checkout with the local four source folders present; run python scripts/verify-training-library.py knowledge/azkar-import-stage and scripts/verify-remediated-corpus.py before promotion. Use the existing fingerprint-verified incremental semantic-index build.

Copyright © 2026 Global Halal Supply Chain Limited HK. Third-party materials retain their own attribution and rights.

## OIC/SMIIC recovery route
The damaged file's exact title/edition could not be established. Identify it against the original publisher's [standards catalogue](https://smiic.org/en/standards) or [training catalogue](https://smiic.org/en/training). Obtain the applicable clean licensed publication or authorized training copy; do not substitute an unrelated standard on the basis of the filename.

The metadata-only file register is `training/source-audit-2026-12-06.json`. It records all 109 source files, 66 selected indexed originals, 24 alternate-format records and 19 other original-handling decisions. The isolated browser suite can be run against a staged corpus using `AZKAR_BROWSER_CORPUS`.
