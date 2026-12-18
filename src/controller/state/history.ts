import type { StudyPlanState } from "@/model/studyPlan";
import type { Action } from "./actions";
import { studyPlanReducer } from "./reducer";

const MAX_HISTORY = 100;

/** Actions that merge into the previous undo step when repeated (typing). */
const COALESCING_ACTIONS = new Set<Action["type"]>(["SET_TARGET_ECTS"]);

export type HistoryAction = Action | { type: "UNDO" } | { type: "REDO" };

export type HistoryState = {
    past: StudyPlanState[];
    present: StudyPlanState;
    future: StudyPlanState[];
    /** Type of the last recorded action, for coalescing. */
    lastType: Action["type"] | null;
    /** Increments on every change (incl. undo/redo); never capped. */
    revision: number;
};

export function createHistory(present: StudyPlanState): HistoryState {
    return { past: [], present, future: [], lastType: null, revision: 0 };
}

/** Wraps the plan reducer with undo/redo. No-op actions add no history. */
export function historyReducer(
    history: HistoryState,
    action: HistoryAction,
): HistoryState {
    const { past, present, future } = history;
    const revision = history.revision + 1;

    if (action.type === "UNDO") {
        if (past.length === 0) return history;
        return {
            past: past.slice(0, -1),
            present: past[past.length - 1],
            future: [present, ...future],
            lastType: null,
            revision,
        };
    }
    if (action.type === "REDO") {
        if (future.length === 0) return history;
        return {
            past: [...past, present],
            present: future[0],
            future: future.slice(1),
            lastType: null,
            revision,
        };
    }

    const next = studyPlanReducer(present, action);
    if (next === present) return history;

    if (
        COALESCING_ACTIONS.has(action.type) &&
        history.lastType === action.type
    ) {
        return { ...history, present: next, future: [], revision };
    }
    return {
        past: [...past, present].slice(-MAX_HISTORY),
        present: next,
        future: [],
        lastType: action.type,
        revision,
    };
}
