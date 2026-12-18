import type { StudyPlanState } from "@/model/studyPlan";
import {
    createStudyPlanDocument,
    parseStudyPlanDocument,
} from "./studyPlanDocument";

const STORAGE_KEY = "study-plan";

/** Persists the plan to localStorage. Failures (quota, private mode) are logged, not thrown. */
export function saveStudyPlan(plan: StudyPlanState) {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(createStudyPlanDocument(plan)),
        );
    } catch (err) {
        console.warn("Studienplan konnte nicht gespeichert werden.", err);
    }
}

/** Restores the last saved plan, or null if none exists or it is unreadable. */
export function loadStudyPlan(): StudyPlanState | null {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? parseStudyPlanDocument(JSON.parse(raw)) : null;
    } catch (err) {
        console.warn("Gespeicherter Studienplan ist ungültig.", err);
        return null;
    }
}
