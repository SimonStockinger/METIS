import { useState } from "react";
import type { StudyPlanState } from "@/model/studyPlan";
import type { StudyPlanDispatch } from "@/controller/state/actions";
import { Modal } from "@/view/components/forms/Modal";
import { AddModuleForm } from "@/view/components/forms/AddModuleForm";
import { CategoryForm } from "@/view/components/forms/CategoryForm";

type Props = {
    state: StudyPlanState;
    dispatch: StudyPlanDispatch;
};

type AddSemesterProps = {
    dispatch: StudyPlanDispatch;
};

export function AddSemester({ dispatch }: AddSemesterProps) {
    return (
        <div className="toolbar-row">
            <button onClick={() => dispatch({ type: "ADD_SEMESTER" })}>
                Semester hinzufügen
            </button>
        </div>
    );
}

function StudyPlanBoardToolbar({
    state,
    dispatch,
}: Props) {
    const [isAddModuleOpen, setIsAddModuleOpen] = useState(false);
    const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);

    return (
        <div className="toolbar-row">
            <button type="button" onClick={() => setIsAddModuleOpen(true)}>
                + Modul hinzufügen
            </button>
            <button type="button" onClick={() => setIsAddCategoryOpen(true)}>
                + Kategorie hinzufügen
            </button>

            <AddSemester dispatch={dispatch} />

            <Modal
                isOpen={isAddModuleOpen}
                onClose={() => setIsAddModuleOpen(false)}
                title="Neues Modul"
            >
                <AddModuleForm
                    state={state}
                    dispatch={dispatch}
                    onSuccess={() => setIsAddModuleOpen(false)}
                />
            </Modal>

            <Modal
                isOpen={isAddCategoryOpen}
                onClose={() => setIsAddCategoryOpen(false)}
                title="Neue Kategorie"
            >
                <CategoryForm
                    categories={state.categories}
                    submitLabel="Kategorie hinzufügen"
                    onSubmit={(category) => {
                        dispatch({ type: "ADD_CATEGORY", category });
                        setIsAddCategoryOpen(false);
                    }}
                />
            </Modal>
        </div>
    );
}

export default StudyPlanBoardToolbar;
