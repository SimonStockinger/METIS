import type { StudyPlanState } from "@/model/studyPlan";
import { createStudyPlanDocument } from "./studyPlanDocument";

function exportStudyPlan(state: StudyPlanState) {
    const payload = createStudyPlanDocument(state);

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "METIS-StudyPlan.json";
    a.click();

    URL.revokeObjectURL(url);
}

export default exportStudyPlan;
