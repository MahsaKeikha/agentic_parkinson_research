"""Exposure-boundary sensitivity analysis, separate from archived v3 estimates."""
from events import Episode, episodes, event_summary

def clip_alerts(alerts, exposure):
    """Clip half-open alert intervals to annotated exposure; preserve fragments."""
    return [Episode(max(a.start,e.start),min(a.end,e.end))
            for a in alerts for e in exposure
            if max(a.start,e.start)<min(a.end,e.end)]

def compare(reference, alerts, times, labels, period):
    import numpy as np
    exposure=episodes(times,np.isin(labels,[0,1]).astype(float),period)
    seconds=float(np.isin(labels,[0,1]).sum()*period)
    if not seconds:
        raise ValueError("No annotated exposure")
    clipped=clip_alerts(alerts,exposure)
    return {"legacy":event_summary(reference,alerts,seconds),
            "clipped":event_summary(reference,clipped,seconds),
            "original_alerts":len(alerts),"clipped_fragments":len(clipped),
            "exposure_intervals":[[e.start,e.end] for e in exposure],
            "note":"Fragments counted separately; sensitivity analysis, not replacement of archived results."}

def test_boundary():
    a=[Episode(1,4),Episode(5,6)]
    e=[Episode(0,2),Episode(3,4)]
    assert clip_alerts(a,e)==[Episode(1,2),Episode(3,4)]
    assert clip_alerts([Episode(2,3)],e)==[]

if __name__=="__main__":
    test_boundary()
    print("Synthetic boundary checks passed")
