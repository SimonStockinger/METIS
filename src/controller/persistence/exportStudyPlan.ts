import type { StudyPlanState } from "@/model/studyPlan";
import { createStudyPlanDocument } from "./studyPlanDocument";

/** Today's date as YYYY-MM-DD in local time. */
function localDate(): string {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function exportStudyPlan(state: StudyPlanState) {
    const payload = createStudyPlanDocument(state);

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `METIS-Studienplan-${localDate()}.json`;
    a.click();

    URL.revokeObjectURL(url);
}

export default exportStudyPlan;
