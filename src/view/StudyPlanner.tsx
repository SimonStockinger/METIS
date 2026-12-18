import { useCallback, useEffect, useReducer, useState } from "react";
import StudyPlanTopToolbar from "@/view/components/StudyPlanTopToolbar";
import StudyPlanBoard from "@/view/components/StudyPlanBoard";
import { Toast } from "@/view/components/Toast";
import { NotifyContext } from "@/view/hooks/notify";
import { useUndoShortcuts } from "@/view/hooks/useUndoShortcuts";
import { createHistory, historyReducer } from "@/controller/state/history";
import { initialState } from "@/controller/state/initialState";
import {
    loadStudyPlan,
    saveStudyPlan,
} from "@/controller/persistence/studyPlanStorage";

type ToastState = {
    message: string;
    /** History revision right after the change the toast is about. */
    revision: number;
};

function StudyPlanner() {
    const [history, dispatch] = useReducer(historyReducer, undefined, () =>
        createHistory(loadStudyPlan() ?? initialState),
    );
    const state = history.present;
    const [toast, setToast] = useState<ToastState | null>(null);

    // Autosave so the plan survives page reloads.
    useEffect(() => {
        saveStudyPlan(state);
    }, [state]);

    useUndoShortcuts(dispatch);

    // Called right after dispatching the change, so `history` is still the
    // pre-change snapshot here.
    const notify = (message: string) =>
        setToast({ message, revision: history.revision + 1 });
    const dismissToast = useCallback(() => setToast(null), []);

    // Hide the toast once anything else changes history, so its
    // "Rückgängig" can only ever undo the change it describes.
    const visibleToast =
        toast && toast.revision === history.revision ? toast : null;

    return (
        <NotifyContext value={notify}>
            <div className="study-planner">
                <StudyPlanTopToolbar
                    state={state}
                    dispatch={dispatch}
                    canUndo={history.past.length > 0}
                    canRedo={history.future.length > 0}
                />
                <hr></hr>
                <StudyPlanBoard state={state} dispatch={dispatch} />
            </div>
            {visibleToast && (
                <Toast
                    key={visibleToast.revision}
                    message={visibleToast.message}
                    onUndo={() => {
                        dispatch({ type: "UNDO" });
                        setToast(null);
                    }}
                    onDismiss={dismissToast}
                />
            )}
        </NotifyContext>
    );
}

export default StudyPlanner;
