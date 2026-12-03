"""Research-only deterministic protective supervisor; no actuator interface."""
from dataclasses import dataclass
from math import isfinite

@dataclass(frozen=True)
class Frame:
    time: float
    sensor_time: float
    distance: float
    closing_speed: float
    probability: float
    uncertainty: float
    consent: bool = False
    emergency: bool = False
    healthy: bool = True
    reset: bool = False

@dataclass(frozen=True)
class Decision:
    state: str
    reason: str
    motion_authorized: bool = False

class Supervisor:
    """Latched protective stop, explicit reset, temporal cue confirmation.
    Illustrative simulation parameters only, not validated safety limits.
    """
    def __init__(self):
        self.latched = True
        self.last_time = None
        self.candidate_since = None
        self.last_cue = None

    def step(self, f):
        def stop(reason):
            self.latched = True
            self.candidate_since = None
            return Decision("STOP", reason)
        if not all(isfinite(v) for v in (f.time,f.sensor_time,f.distance,f.closing_speed,f.probability,f.uncertainty)):
            return stop("NONFINITE")
        if self.last_time is not None and f.time <= self.last_time:
            return stop("CLOCK_ORDER")
        gap = self.last_time is not None and f.time-self.last_time > .25
        self.last_time = f.time
        if f.emergency or not f.healthy or gap or not 0 <= f.time-f.sensor_time <= .2:
            return stop("PROTECTIVE_FAULT")
        if not 0 <= f.probability <= 1 or not 0 <= f.uncertainty <= 1 or f.closing_speed < 0:
            return stop("INVALID_RANGE")
        # Illustrative separation envelope; no certified braking model.
        v = f.closing_speed
        if f.distance < 1.0 + .25*v + v*v/(2*.5):
            return stop("SEPARATION")
        if self.latched:
            if not f.reset:
                return Decision("STOP","LATCHED")
            self.latched = False
            return Decision("OBSERVE","RESET_ACCEPTED")
        if not f.consent or f.uncertainty > .2:
            self.candidate_since = None
            return Decision("ABSTAIN","CONSENT_OR_UNCERTAINTY")
        if f.probability < .8:
            self.candidate_since = None
            return Decision("OBSERVE","BELOW_THRESHOLD")
        if self.candidate_since is None:
            self.candidate_since = f.time
        if f.time-self.candidate_since < .5:
            return Decision("OBSERVE","CONFIRMING")
        if self.last_cue is not None and f.time-self.last_cue < 5:
            return Decision("OBSERVE","REFRACTORY")
        self.last_cue = f.time
        self.candidate_since = None
        return Decision("OFFER_CUE","CONFIRMED")
