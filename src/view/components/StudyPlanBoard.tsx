import { useState } from "react";
import {
    DndContext,
    DragOverlay,
    KeyboardSensor,
    MouseSensor,
    TouchSensor,
    pointerWithin,
    rectIntersection,
    useSensor,
    useSensors,
} from "@dnd-kit/core";
import type {
    CollisionDetection,
    DragEndEvent,
    DragMoveEvent,
    DragStartEvent,
    Over,
    Active,
} from "@dnd-kit/core";
import type { StudyPlanState } from "@/model/studyPlan";
import type { StudyPlanDispatch } from "@/controller/state/actions";
import type { CountMode } from "@/model/countMode";
import { SemesterGrid } from "@/view/components/SemesterGrid";
import StudyPlanBoardToolbar from "@/view/components/StudyPlanBoardToolbar";
import { CountModeToggle } from "@/view/components/CountModeToggle";
import { TargetEctsInput } from "@/view/components/TargetEctsInput";
import { EmptyState } from "@/view/components/EmptyState";
import { ModuleCardView } from "@/view/components/ModuleCard";
import {
    DropIndicatorContext,
    type DropData,
    type DropIndicator,
    type ModuleDragData,
} from "@/view/components/dnd";
import { Modal } from "@/view/components/forms/Modal";
import { CategoryForm } from "@/view/components/forms/CategoryForm";
import { EditModuleForm } from "@/view/components/forms/EditModuleForm";
import { usePersistentState } from "@/view/hooks/usePersistentState";
import { useNotify } from "@/view/hooks/notify";

type Props = {
    state: StudyPlanState;
    dispatch: StudyPlanDispatch;
};

type Editing =
    | { kind: "module"; moduleId: string; categoryStr: string }
    | { kind: "category"; name: string }
    | null;

const isCountMode = (v: unknown): v is CountMode =>
    v === "planned" || v === "passed";
const isBoolean = (v: unknown): v is boolean => typeof v === "boolean";

/**
 * Prefer the card under the pointer (to insert next to it) over the cell
 * containing it; fall back to rectangle overlap for keyboard dragging.
 */
const collisionDetection: CollisionDetection = (args) => {
    const hits = pointerWithin(args).filter(
        (hit) => hit.id !== `card:${args.active.id}`,
    );
    if (hits.length > 0) {
        const card = hits.find(
            (hit) =>
                (hit.data?.droppableContainer.data.current as DropData)
                    ?.kind === "card",
        );
        return [card ?? hits[0]];
    }
    return rectIntersection(args);
};

/** Before/after a hovered card, by comparing vertical centers. */
function dropPosition(active: Active, over: Over): "before" | "after" {
    const dragged = active.rect.current.translated;
    if (!dragged) return "after";
    const draggedCenter = dragged.top + dragged.height / 2;
    const overCenter = over.rect.top + over.rect.height / 2;
    return draggedCenter < overCenter ? "before" : "after";
}

function StudyPlanBoard({ state, dispatch }: Props) {
    const [countMode, setCountMode] = usePersistentState<CountMode>(
        "metis-count-mode",
        "planned",
        isCountMode,
    );
    const [isSettingsOpen, setIsSettingsOpen] = usePersistentState(
        "metis-settings-open",
        true,
        isBoolean,
    );
    const [editing, setEditing] = useState<Editing>(null);
    const [activeId, setActiveId] = useState<string | null>(null);
    const [indicator, setIndicator] = useState<DropIndicator>(null);
    const notify = useNotify();

    const sensors = useSensors(
        // Small threshold so clicks never start a drag by accident.
        useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
        // Press-and-hold on touch, so swiping still scrolls the page.
        useSensor(TouchSensor, {
            activationConstraint: { delay: 200, tolerance: 6 },
        }),
        useSensor(KeyboardSensor),
    );

    const handleDragStart = ({ active }: DragStartEvent) => {
        setActiveId(String(active.id));
    };

    const handleDragMove = ({ active, over }: DragMoveEvent) => {
        const data = over?.data.current as DropData | undefined;
        const next: DropIndicator =
            over && data?.kind === "card"
                ? {
                      moduleId: data.moduleId,
                      position: dropPosition(active, over),
                  }
                : null;
        if (
            next?.moduleId !== indicator?.moduleId ||
            next?.position !== indicator?.position
        ) {
            setIndicator(next);
        }
    };

    const resetDrag = () => {
        setActiveId(null);
        setIndicator(null);
    };

    const handleDragEnd = ({ active, over }: DragEndEvent) => {
        resetDrag();
        if (!active.data.current || !over?.data.current) return;
        const { moduleId, from } = active.data.current as ModuleDragData;
        const target = over.data.current as DropData;

        let index: number | undefined;
        if (target.kind === "card") {
            index =
                target.index +
                (dropPosition(active, over) === "after" ? 1 : 0);
            // Dropping right before/after itself changes nothing.
            const sameCell =
                target.semesterId === from.semesterId &&
                target.categoryStr === from.categoryStr;
            const semester = state.semesters.find(
                (s) => s.id === from.semesterId,
            );
            const oldIndex =
                semester?.modulesByCategory[from.categoryStr]?.indexOf(
                    moduleId,
                ) ?? -1;
            if (sameCell && (index === oldIndex || index === oldIndex + 1)) {
                return;
            }
        } else if (
            target.semesterId === from.semesterId &&
            target.categoryStr === from.categoryStr
        ) {
            return; // Dropped on its own cell's empty area.
        }

        dispatch({
            type: "MOVE_MODULE",
            moduleId,
            from,
            to: {
                semesterId: target.semesterId,
                categoryStr: target.categoryStr,
                index,
            },
        });
    };

    const handleRemoveSemester = (semesterId: string) => {
        const semester = state.semesters.find((s) => s.id === semesterId);
        if (!semester) return;
        const count = Object.values(semester.modulesByCategory).flat().length;
        dispatch({ type: "REMOVE_SEMESTER", semesterId });
        notify(
            count > 0
                ? `„${semester.label}“ mit ${count} ${count === 1 ? "Modul" : "Modulen"} gelöscht.`
                : `„${semester.label}“ gelöscht.`,
        );
    };

    const handleRemoveCategory = (name: string) => {
        const count = state.semesters.reduce(
            (sum, s) => sum + (s.modulesByCategory[name]?.length ?? 0),
            0,
        );
        dispatch({ type: "REMOVE_CATEGORY", name });
        setEditing(null);
        notify(
            count > 0
                ? `Kategorie „${name}“ mit ${count} ${count === 1 ? "Modul" : "Modulen"} gelöscht.`
                : `Kategorie „${name}“ gelöscht.`,
        );
    };

    const activeModule = activeId ? state.modules[activeId] : undefined;
    const editedModule =
        editing?.kind === "module" ? state.modules[editing.moduleId] : undefined;
    const editedCategory =
        editing?.kind === "category"
            ? state.categories.find((c) => c.name === editing.name)
            : undefined;
    const isIncomplete =
        state.semesters.length === 0 || state.categories.length === 0;

    return (
        <div className="board">
            <div className="board-toolbar">
                <button
                    type="button"
                    className="toolbar-collapse-toggle"
                    onClick={() => setIsSettingsOpen((open) => !open)}
                    aria-expanded={isSettingsOpen}
                >
                    <span
                        className={
                            isSettingsOpen
                                ? "toolbar-collapse-arrow open"
                                : "toolbar-collapse-arrow"
                        }
                        aria-hidden="true"
                    >
                        ▸
                    </span>
                    Einstellungen
                </button>

                {isSettingsOpen && (
                    <div className="toolbar-panel">
                        <div className="toolbar-actions">
                            <StudyPlanBoardToolbar
                                state={state}
                                dispatch={dispatch}
                            />
                        </div>
                        <div className="toolbar-view-settings">
                            <span className="toolbar-view-settings-label">
                                Anzeige:
                            </span>
                            <CountModeToggle
                                mode={countMode}
                                onChange={setCountMode}
                            />
                            <TargetEctsInput
                                targetEcts={state.targetEcts}
                                dispatch={dispatch}
                            />
                        </div>
                    </div>
                )}
            </div>

            {isIncomplete && <EmptyState state={state} dispatch={dispatch} />}

            {!(state.semesters.length === 0 && state.categories.length === 0) && (
                <DndContext
                    sensors={sensors}
                    collisionDetection={collisionDetection}
                    onDragStart={handleDragStart}
                    onDragMove={handleDragMove}
                    onDragEnd={handleDragEnd}
                    onDragCancel={resetDrag}
                >
                    <DropIndicatorContext value={indicator}>
                        <SemesterGrid
                            semesters={state.semesters}
                            modules={state.modules}
                            categories={state.categories}
                            targetEcts={state.targetEcts}
                            dispatch={dispatch}
                            countMode={countMode}
                            onEditModule={(moduleId, categoryStr) =>
                                setEditing({
                                    kind: "module",
                                    moduleId,
                                    categoryStr,
                                })
                            }
                            onEditCategory={(name) =>
                                setEditing({ kind: "category", name })
                            }
                            onRemoveSemester={handleRemoveSemester}
                        />
                    </DropIndicatorContext>
                    <DragOverlay dropAnimation={null}>
                        {activeModule && (
                            <div className="drag-preview">
                                <ModuleCardView module={activeModule} />
                            </div>
                        )}
                    </DragOverlay>
                </DndContext>
            )}

            <Modal
                isOpen={editing?.kind === "module" && Boolean(editedModule)}
                onClose={() => setEditing(null)}
                title="Modul bearbeiten"
            >
                {editing?.kind === "module" && editedModule && (
                    <EditModuleForm
                        key={editing.moduleId}
                        module={{
                            ...editedModule,
                            // The cell is the source of truth for the category.
                            category: editing.categoryStr,
                        }}
                        categories={state.categories}
                        onSubmit={(changes) => {
                            dispatch({
                                type: "UPDATE_MODULE",
                                moduleId: editing.moduleId,
                                changes,
                            });
                            setEditing(null);
                        }}
                    />
                )}
            </Modal>

            <Modal
                isOpen={editing?.kind === "category" && Boolean(editedCategory)}
                onClose={() => setEditing(null)}
                title="Kategorie bearbeiten"
            >
                {editing?.kind === "category" && editedCategory && (
                    <CategoryForm
                        key={editing.name}
                        categories={state.categories}
                        initial={editedCategory}
                        submitLabel="Speichern"
                        onSubmit={(category) => {
                            dispatch({
                                type: "UPDATE_CATEGORY",
                                name: editing.name,
                                category,
                            });
                            setEditing(null);
                        }}
                        onDelete={() => handleRemoveCategory(editing.name)}
                    />
                )}
            </Modal>
        </div>
    );
}

export default StudyPlanBoard;
