# Live public reference verification — 7 December 2026

Tested from the authorized Windows workstation without API keys or paid accounts. These are publisher endpoint probes, not an authenticated AZKAR browser acceptance run.

| Endpoint | Test input | Observed result |
|---|---|---|
| QuranEnc translations | en | HTTP 200; JSON |
| QuranEnc verse | english_saheeh:5:3 | HTTP 200; JSON |
| HadeethEnc English | 4560 | HTTP 200; JSON includes hadith and grade |
| HadeethEnc Bahasa Malaysia | 4560 | HTTP 200; JSON includes hadith and grade |
| Open Food Facts | 3017620422003 | HTTP 200; JSON |
| PubChem | citric acid | HTTP 200; JSON |
| Malaysia Open Data | fuelprice | HTTP 200; JSON |

Initial hadith sample 4374 returned HTTP 404; corrected to the publisher record 4560. No authentication or paid subscription needed for these probes. Source: https://hadeethenc.com/en/browse/hadith/4560 ; https://github.com/islamhouse-dev/hadith-api ; https://quranenc.com/en/home/api . Provider terms and dataset licenses remain an operator release gate; preserve attribution and original translations. Do not treat third-party product metadata or religious references as certification evidence. No bulk ingestion was performed.
