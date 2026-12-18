import { useState } from "react";
import type { StudyPlanState } from "@/model/studyPlan";

/** Briefly shows "Gespeichert" whenever the (autosaved) plan changes. */
export function SaveIndicator({ state }: { state: StudyPlanState }) {
    const [lastState, setLastState] = useState(state);
    const [saves, setSaves] = useState(0);

    // Adjust state during render when the plan changes (no effect needed).
    if (state !== lastState) {
        setLastState(state);
        setSaves((n) => n + 1);
    }

    if (saves === 0) return null;
    return (
        // New key per save restarts the fade-out animation.
        <span key={saves} className="save-indicator" role="status">
            ✓ Automatisch gespeichert
        </span>
    );
}
