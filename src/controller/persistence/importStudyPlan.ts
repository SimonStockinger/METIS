import type { StudyPlanState } from "@/model/studyPlan";
import {
    parseStudyPlanDocument,
    StudyPlanFormatError,
} from "./studyPlanDocument";

export async function importStudyPlan(file: File): Promise<StudyPlanState> {
    let data: unknown;
    try {
        data = JSON.parse(await file.text());
    } catch {
        throw new StudyPlanFormatError("Die Datei ist keine gültige JSON-Datei.");
    }
    return parseStudyPlanDocument(data);
}
