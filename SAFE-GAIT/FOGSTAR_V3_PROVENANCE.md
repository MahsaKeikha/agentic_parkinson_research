# FoG-STAR v3 acquisition evidence

Source: https://zenodo.org/records/17838806 (DOI 10.5281/zenodo.17838806).
Acquisition: 2026-11-11T06:59:15.334553+00:00.
Actions run: https://github.com/MahsaKeikha/agentic_parkinson_research/actions/runs/42976139434
Artifact ID: 13836075254. Archive SHA-256 independently recomputed on 2026-11-28 and matched GitHub metadata: `615eef3213468afec23672b2fd25396a9ce23ffe83c05141ce4003cb4e8add09`.

| File | Bytes | Recorded publisher MD5 | Recorded SHA-256 |
|---|---:|---|---|
| README.txt | 4734 | 5b424641b0fcf2780037c0e9e838ae10 | f05cbd9d64169a2cd6a1afc56c2bb9813eec5e21e3f8a02ffcb11b874d3daf2b |
| clinical_data.csv | 698 | 8b9a2339c8fcb8eaa470bcb1784d31c5 | 91aa90f70e25d33d395077d21f2291de202809fecae0ff680f1522f942f5ead5 |
| sensor_data.csv | 119629580 | 952a37ab147da35e6d4e7a1e9bac44cb | 888875133fef386affddd0a5864f122d527d8d7bc588a69905cc0871bef53477 |

The acquisition manifest reports publisher MD5 matches; raw bytes were not independently rehashed during archive inspection. These are historical reproducibility pins, not independent publisher attestations.

The structural audit reports 22 sensor and clinical participants, 329027 sensor rows, 64327 positive and 264700 negative labels, 106 subject/session/task combinations, zero nonincreasing timestamp boundaries and 101 binary positive runs in file order. Published counts are 22 participants, 329027 rows and 101 expert episodes. Equality of episode counts does not establish episode correspondence. Expert episode reconciliation remains NOT VERIFIED and scientific release approval is false.

Before reporting full-dataset event performance, verify annotation semantics and recording boundaries against the official README, reconcile episode identity and boundaries, and retain the evaluation manifest and aggregate results. Do not substitute raw binary runs for independently established clinical episodes or treat acquisition as completed model evaluation.

## Independent publisher metadata review (2026-11-28)

The public version-v3 record at https://zenodo.org/records/17838806 was inspected directly. Its listed MD5 values for README.txt, clinical_data.csv and sensor_data.csv match all three archived values above. The publisher describes expert video-based FoG presence and severity annotations, binary fog labels (0/1), timestamps in milliseconds, 60 Hz sampling, and subjectID/sessionID/taskID identifiers. These establish annotation provenance, not independent episode-by-episode agreement. The publisher also provides FoG_Star_Analytics.ipynb (MD5 368c929873d995e57d3160248415bdbc), which should be inspected for event segmentation conventions before final evaluation. Raw bytes were not independently rehashed in this review. Do not claim clinical episode reconciliation is complete.

## Retrieved annotation documentation (2026-11-29)

Acquisition artifact 15276297864 contains README.txt, acquisition manifest, structure audit and publisher notebook code export. README section 3 explicitly identifies expert raters using synchronized video; section 1 specifies 10 fps video and 60 Hz IMU. The binary `fog` field is sample-level; `fog_severity` encodes shuffling, trembling or akinesia, not episode identity. Neither the documented sensor schema nor clinical metadata schema includes an independent episode identifier or onset/offset table. Thus contiguous positive runs within uninterrupted recordings are an operational reference derived from expert labels, not independently adjudicated episode boundaries. Report event metrics with that qualification, preserve recording boundaries, and do not split on severity changes. Independent reconciliation requires a separate expert event table or publisher confirmation. README requests citations to Borzi et al., Journal of Parkinson’s Disease 15(1), 163–181, and Demrozi et al., IEEE Transactions on Emerging Topics in Computing 11(4), 839–850 (2023); verify bibliographic details before release. No new model results are established by this review.
