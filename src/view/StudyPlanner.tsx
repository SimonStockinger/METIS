import StudyPlanTopToolbar from "@/view/components/StudyPlanTopToolbar";
import StudyPlanBoard from "@/view/components/StudyPlanBoard";
import { useEffect, useReducer } from "react";
import { studyPlanReducer } from "@/controller/state/reducer";
import { initialState } from "@/controller/state/initialState";
import {
    loadStudyPlan,
    saveStudyPlan,
} from "@/controller/persistence/studyPlanStorage";

function StudyPlanner() {
    const [state, dispatch] = useReducer(
        studyPlanReducer,
        undefined,
        () => loadStudyPlan() ?? initialState,
    );

    // Autosave so the plan survives page reloads.
    useEffect(() => {
        saveStudyPlan(state);
    }, [state]);

    return (
        <div className="study-planner">
            <StudyPlanTopToolbar state={state} dispatch={dispatch} />
            <hr></hr>
            <StudyPlanBoard state={state} dispatch={dispatch} />
        </div>
    );
}

export default StudyPlanner;
