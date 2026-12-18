import { useState } from "react";
import exportStudyPlan from "@/controller/persistence/exportStudyPlan";
import type { StudyPlanState } from "@/model/studyPlan";
import type { StudyPlanDispatch } from "@/controller/state/actions";
import { initialState } from "@/controller/state/initialState";
import { Modal } from "@/view/components/forms/Modal";
import { LoadPlanForm } from "@/view/components/forms/LoadPlanForm";
import { SaveIndicator } from "@/view/components/SaveIndicator";
import { useNotify } from "@/view/hooks/notify";

type Props = {
    state: StudyPlanState;
    dispatch: StudyPlanDispatch;
    canUndo: boolean;
    canRedo: boolean;
};

const isMac =
    typeof navigator !== "undefined" && /Mac|iP(hone|ad)/.test(navigator.platform);
const MOD = isMac ? "⌘" : "Strg";

function StudyPlanTopToolbar({ state, dispatch, canUndo, canRedo }: Props) {
    const [isLoadOpen, setIsLoadOpen] = useState(false);
    const notify = useNotify();

    const handleNewPlan = () => {
        dispatch({ type: "LOAD_STUDY_PLAN", state: initialState });
        notify("Neuer leerer Plan angelegt.");
    };

    return (
        <div className="top-toolbar">
            <div className="toolbar-row">
                <button type="button" onClick={handleNewPlan}>
                    Neuer Plan
                </button>
                <button type="button" onClick={() => setIsLoadOpen(true)}>
                    Plan Laden
                </button>
                <button type="button" onClick={() => exportStudyPlan(state)}>
                    Plan speichern
                </button>

                <span className="toolbar-separator" aria-hidden="true" />

                <button
                    type="button"
                    className="history-button"
                    onClick={() => dispatch({ type: "UNDO" })}
                    disabled={!canUndo}
                    title={`Rückgängig (${MOD}+Z)`}
                    aria-label="Rückgängig"
                >
                    ↶
                </button>
                <button
                    type="button"
                    className="history-button"
                    onClick={() => dispatch({ type: "REDO" })}
                    disabled={!canRedo}
                    title={`Wiederholen (${MOD}+Shift+Z)`}
                    aria-label="Wiederholen"
                >
                    ↷
                </button>

                <SaveIndicator state={state} />
            </div>

            <Modal
                isOpen={isLoadOpen}
                onClose={() => setIsLoadOpen(false)}
                title="Studienplan laden"
            >
                <LoadPlanForm
                    dispatch={dispatch}
                    onSuccess={() => setIsLoadOpen(false)}
                />
            </Modal>
        </div>
    );
}

export default StudyPlanTopToolbar;
