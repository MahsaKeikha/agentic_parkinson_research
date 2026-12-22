# ROS 2 simulation interface contract

Status: proposed interface specification, not a running ROS 2 node.

Use a single simulation clock and a mutually exclusive supervisor callback group. No actuator topics or services are exposed.

## Observation message

```
builtin_interfaces/Time stamp
float64 distance_m
float64 closing_speed_mps
float64 freezing_probability
float64 uncertainty
bool consent
bool emergency
bool healthy
```

## Decision message

```
builtin_interfaces/Time stamp
string state
string reason
bool motion_authorized
```

The last field must always be false. A separate reset request must be consumed once, never retained as a durable observation field. Reset is accepted only on a fresh healthy observation satisfying all protective constraints.

## Execution and failure semantics

Use a periodic 10 Hz simulation timer, keep-last depth one observation subscription, volatile durability, and explicit timestamp checks. Deadline and liveliness events are diagnostic inputs, not substitutes for freshness checks. Missing observations must produce a stop decision. Clock rewind requires a new latched supervisor instance and explicit reset. Never mix wall time and simulation time.

The existing temporal supervisor detects gaps only when invoked. A future physical system requires an independent hardware watchdog and independently validated protective functions.

## Acceptance tests

Replay nominal, stale, missing, reordered, nonfinite and contradictory observations; inject emergency activation and consent withdrawal. Verify no motion authorization, persistent stop until a fresh explicit reset, and reproducible traces. Test clock pause and rewind separately. ROS middleware execution and hardware safety are not yet verified.
