import { useState } from "react";
import type { StudyPlanState } from "@/model/studyPlan";
import type { StudyPlanDispatch } from "@/controller/state/actions";
import { Modal } from "@/view/components/forms/Modal";
import { LoadPlanForm } from "@/view/components/forms/LoadPlanForm";
import { CategoryForm } from "@/view/components/forms/CategoryForm";

type Props = {
    state: StudyPlanState;
    dispatch: StudyPlanDispatch;
};

/** Getting-started guide shown while the plan has no semesters or no categories. */
export function EmptyState({ state, dispatch }: Props) {
    const [isLoadOpen, setIsLoadOpen] = useState(false);
    const [isCategoryOpen, setIsCategoryOpen] = useState(false);

    const hasSemesters = state.semesters.length > 0;
    const hasCategories = state.categories.length > 0;
    const isBlank = !hasSemesters && !hasCategories;

    return (
        <section className="empty-state">
            <h2>{isBlank ? "Willkommen bei METIS" : "Fast geschafft"}</h2>
            <p>
                {isBlank
                    ? "Starte mit der Vorlage deines Studiengangs oder baue deinen Plan selbst auf."
                    : "Dein Plan braucht noch mindestens ein Semester und eine Kategorie."}
            </p>

            {isBlank && (
                <>
                    <button
                        type="button"
                        className="empty-state-primary"
                        onClick={() => setIsLoadOpen(true)}
                    >
                        Vorlage laden
                    </button>
                    <div className="load-plan-divider">oder selbst anlegen</div>
                </>
            )}

            <ol className="empty-state-steps">
                <li className={hasSemesters ? "done" : ""}>
                    <span>Semester anlegen</span>
                    {hasSemesters ? (
                        <span className="empty-state-check">✓</span>
                    ) : (
                        <button
                            type="button"
                            onClick={() => dispatch({ type: "ADD_SEMESTER" })}
                        >
                            + Semester
                        </button>
                    )}
                </li>
                <li className={hasCategories ? "done" : ""}>
                    <span>Kategorien anlegen (z. B. „Mathematik“, 38 - 45 LP)</span>
                    {hasCategories ? (
                        <span className="empty-state-check">✓</span>
                    ) : (
                        <button
                            type="button"
                            onClick={() => setIsCategoryOpen(true)}
                        >
                            + Kategorie
                        </button>
                    )}
                </li>
                <li>
                    <span>
                        Module hinzufügen und per Drag &amp; Drop verschieben
                    </span>
                </li>
            </ol>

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
            <Modal
                isOpen={isCategoryOpen}
                onClose={() => setIsCategoryOpen(false)}
                title="Neue Kategorie"
            >
                <CategoryForm
                    categories={state.categories}
                    submitLabel="Kategorie hinzufügen"
                    onSubmit={(category) => {
                        dispatch({ type: "ADD_CATEGORY", category });
                        setIsCategoryOpen(false);
                    }}
                />
            </Modal>
        </section>
    );
}
