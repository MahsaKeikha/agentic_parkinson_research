# SAFE-GAIT Physical AI

## Scope
Extend wearable freezing-of-gait research into embodied perception, uncertainty-aware planning and supervised assistive robotics. Preserve the existing manuscript's scope and distinguish proposed robotics capabilities from implemented or validated results.

## Architecture
1. Perception: wearable IMU, optional depth sensing, robot odometry and time synchronization.
2. State estimation: gait phase, possible freezing, human pose, sensor health and uncertainty.
3. Decision layer: risk-aware finite-state supervisor with observe, offer cue, abstain and request human assistance actions.
4. Embodiment: non-contact mobile robot with audiovisual cueing, conservative navigation and independent protective stop.
5. Independent safety layer: bounded speed, separation monitoring, watchdog, emergency stop, stale-data rejection and safe state on communication loss.

## Initial implementation
Use ROS 2 interfaces and simulation-first development. Define timestamped observations, uncertainty, validity and action contracts. Build synthetic gait and sensor-fault replay, a deterministic supervisor, and unit tests before connecting any hardware. Compare against fixed-threshold and no-abstention baselines. Do not interpret simulation as clinical evidence.

## Evaluation
Measure detection and cue timing, missed events, false cues per hour, abstention, coverage, stop latency, separation violations, fault recovery and human override. Evaluate domain shift, occlusion, stale data, network loss and contradictory modalities. Preserve participant separation and report uncertainty. Distinguish offline replay, simulation, bench testing and prospective human evaluation.

## Safety and governance
No autonomous physical contact, lifting, fall catching, medication decisions or diagnosis in initial scope. A qualified clinician must define any patient-facing cueing protocol. Human studies require appropriate ethics review, consent and risk assessment. Review applicable ISO 13482 and medical-device requirements without claiming compliance. Independent hardware safety mechanisms must not depend on an AI model.

## Deliverables
- Architecture and interface specification
- ROS 2 simulation prototype and fault-injection test suite
- Reproducible offline and simulated experiments
- Hardware selection and integration plan after requirements review
- Separate robotics manuscript and website section with evidence-status labels

## Open decisions
Robot platform, sensing hardware, operating environment, clinical collaborators, budget and intended regulatory classification are not yet selected. A non-contact mobile embodiment is a proposed starting point, not a final hardware commitment.

## Implemented runtime assurance milestone

- [Temporal supervisor](temporal_supervisor.py): latched startup and fault stop, explicit reset, monotonic clock checks, observation age, illustrative speed-dependent separation, consent, uncertainty, temporal confirmation and cue refractory interval.
- [Regression suite](test_temporal_supervisor.py): five test methods covering startup, faults, timing, confirmation and consent. [Successful CI run](https://github.com/MahsaKeikha/agentic_parkinson_research/actions/runs/47155657768).
- [Interactive engineering laboratory](https://mahsakeikha.github.io/agentic_parkinson_research/physical-ai.html#runtime-assurance): browser-based visualization of the separation inequality, not a complete state-machine implementation.

The prototype always denies motion authorization. Timing checks operate only when step is invoked, so an external independent watchdog is required for real hardware. Braking assumptions and separation limits are illustrative. Next engineering milestones: typed ROS 2 messages, independent watchdog integration, synthetic trajectory replay, sensor disagreement handling, scenario coverage, and hardware-specific risk assessment.
