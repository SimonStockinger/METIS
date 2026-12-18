import type { StudyPlanDispatch } from "@/controller/state/actions";

type Props = {
    targetEcts: number | undefined;
    dispatch: StudyPlanDispatch;
};

/** Edits the plan's total ECTS target; clearing the field removes it. */
export function TargetEctsInput({ targetEcts, dispatch }: Props) {
    return (
        <label className="target-ects-input">
            <span className="toolbar-view-settings-label">Ziel:</span>
            <input
                type="number"
                min={1}
                step={1}
                placeholder="z. B. 180"
                value={targetEcts ?? ""}
                onChange={(e) => {
                    const value = e.target.value;
                    const parsed = Number(value);
                    if (value === "") {
                        dispatch({
                            type: "SET_TARGET_ECTS",
                            targetEcts: undefined,
                        });
                    } else if (Number.isFinite(parsed) && parsed > 0) {
                        dispatch({ type: "SET_TARGET_ECTS", targetEcts: parsed });
                    }
                }}
            />
            <span className="toolbar-view-settings-label">ECTS</span>
        </label>
    );
}
