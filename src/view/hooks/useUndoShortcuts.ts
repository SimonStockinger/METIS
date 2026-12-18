import { useEffect } from "react";
import type { StudyPlanDispatch } from "@/controller/state/actions";

function isTextInput(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;
    return (
        target.isContentEditable ||
        ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)
    );
}

/** Ctrl/Cmd+Z = undo, Ctrl/Cmd+Shift+Z or Ctrl+Y = redo (outside text fields). */
export function useUndoShortcuts(dispatch: StudyPlanDispatch) {
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
            // Let text fields keep their own native undo.
            if (isTextInput(e.target)) return;

            const key = e.key.toLowerCase();
            if (key === "z") {
                e.preventDefault();
                dispatch({ type: e.shiftKey ? "REDO" : "UNDO" });
            } else if (key === "y") {
                e.preventDefault();
                dispatch({ type: "REDO" });
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [dispatch]);
}
