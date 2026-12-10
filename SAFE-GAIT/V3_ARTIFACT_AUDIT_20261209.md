# Full v3 artifact audit, 2026-12-09

Run 47014639000, artifact 15676237782, source commit a283ecb053975e98a6d003dd7cf9681396cb60c5.

Downloaded ZIP: 12088 bytes, 10 entries, CRC checks passed. SHA-256 f334683eae95fd326824eca74af9b52679f6d47b773c6f0173d3132076eed79b matches GitHub metadata. All four result file hashes and the clustered uncertainty file hash match the archived run manifest. Raw sensor and clinical files are not included, so their hashes were not independently checked.

All four policies have 22 participant rows, 101 reference episodes, 4917 windows and 5483.783333 seconds exposure. Participant sums agree with aggregates; TP + FN = reference and TP + FP = alerts for every participant.

| Policy | TP | FN | FP | Sensitivity | False alerts/hour | Abstention |
|---|---:|---:|---:|---:|---:|---:|
| No gate | 3 | 98 | 8 | 2.97% | 5.252 | 0% |
| Retention 0.8 | 0 | 101 | 6 | 0% | 3.939 | 26.07% |
| Retention 0.9 | 0 | 101 | 6 | 0% | 3.939 | 18.67% |
| Retention 0.95 | 0 | 101 | 7 | 0% | 4.595 | 0.47% |

All three ungated true positives occur in one participant. The archived participant bootstrap interval for ungated recall is 0 to 9.68%; a degenerate zero interval for gated recall does not establish zero population sensitivity. The gate suppresses all observed true positives and cannot be presented as a successful clinical detector.

Source inspection at the run commit confirms classifier and distance gate fit on Daphnet features only in cross_dataset_events.py. Target labels are used to select windows with at least 90% annotated samples, so this is retrospective annotation-conditioned evaluation, not deployable streaming inference. The cohort was previously inspected.

The artifact does not contain interval-level alerts or expert episode timestamps. Equal episode counts do not prove annotation correspondence. Nominal one-second alert intervals can extend outside annotated exposure. Corrected event estimates require raw inputs, interval export, explicit exposure intersection and independent expert annotation reconciliation. Preserve these archived estimates rather than silently replacing them. No manuscript release or clinical deployment.

Evidence: https://github.com/MahsaKeikha/agentic_parkinson_research/actions/runs/47014639000/artifacts/15676237782
