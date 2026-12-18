import { useContext, useState } from "react";
import { useDraggable, useDroppable } from "@dnd-kit/core";
import type { Module } from "@/model/module";
import type { StudyPlanDispatch } from "@/controller/state/actions";
import { InlineEdit } from "@/view/components/InlineEdit";
import { useNotify } from "@/view/hooks/notify";
import {
    DropIndicatorContext,
    type DropData,
    type ModuleDragData,
} from "@/view/components/dnd";

type Props = {
    module: Module;
    semesterId: string;
    categoryStr: string;
    /** Position within its cell, for drop-to-reorder. */
    index: number;
    dispatch: StudyPlanDispatch;
    onEdit: () => void;
};

/** Draggable, droppable module card with inline renaming. */
export function ModuleCard({
    module,
    semesterId,
    categoryStr,
    index,
    dispatch,
    onEdit,
}: Props) {
    const [isRenaming, setIsRenaming] = useState(false);
    const notify = useNotify();
    const indicator = useContext(DropIndicatorContext);

    const dragData: ModuleDragData = {
        moduleId: module.id,
        from: { semesterId, categoryStr },
    };
    const {
        attributes,
        listeners,
        setNodeRef: setDragRef,
        isDragging,
    } = useDraggable({ id: module.id, data: dragData, disabled: isRenaming });

    const dropData: DropData = {
        kind: "card",
        moduleId: module.id,
        semesterId,
        categoryStr,
        index,
    };
    const { setNodeRef: setDropRef } = useDroppable({
        id: `card:${module.id}`,
        data: dropData,
    });

    const dropClass =
        indicator?.moduleId === module.id ? `drop-${indicator.position}` : "";

    return (
        <div
            ref={(node) => {
                setDragRef(node);
                setDropRef(node);
            }}
            {...listeners}
            {...attributes}
            className={`module-card-slot ${isDragging ? "is-dragging" : ""} ${dropClass}`}
        >
            <ModuleCardView
                module={module}
                name={
                    isRenaming ? (
                        <InlineEdit
                            value={module.name}
                            ariaLabel="Modulname"
                            onCommit={(name) => {
                                setIsRenaming(false);
                                const trimmed = name.trim();
                                if (trimmed && trimmed !== module.name) {
                                    dispatch({
                                        type: "UPDATE_MODULE",
                                        moduleId: module.id,
                                        changes: {
                                            name: trimmed,
                                            ects: module.ects,
                                            category: categoryStr,
                                        },
                                    });
                                }
                            }}
                            onCancel={() => setIsRenaming(false)}
                        />
                    ) : undefined
                }
                onRename={() => setIsRenaming(true)}
                onEdit={onEdit}
                onDelete={() => {
                    dispatch({ type: "REMOVE_MODULE", moduleId: module.id });
                    notify(`„${module.name}“ entfernt.`);
                }}
                onTogglePassed={() =>
                    dispatch({
                        type: "TOGGLE_MODULE_PASSED",
                        moduleId: module.id,
                    })
                }
            />
        </div>
    );
}

type ViewProps = {
    module: Module;
    /** Replaces the name text (e.g. with an inline editor). */
    name?: React.ReactNode;
    onRename?: () => void;
    onEdit?: () => void;
    onDelete?: () => void;
    onTogglePassed?: () => void;
};

/** Presentational card; also used, without handlers, as the drag preview. */
export function ModuleCardView({
    module,
    name,
    onRename,
    onEdit,
    onDelete,
    onTogglePassed,
}: ViewProps) {
    const stop = (e: React.PointerEvent) => e.stopPropagation();

    return (
        <div className={`module-card ${module.passed ? "passed" : "planned"}`}>
            <div>
                {name ?? (
                    <div
                        className="module-card-name"
                        title="Doppelklick zum Umbenennen"
                        onDoubleClick={onRename}
                    >
                        {module.name}
                    </div>
                )}
                <div className="module-card-ects">{module.ects} ECTS</div>
            </div>

            <div className="module-card-actions">
                <button
                    type="button"
                    className="module-card-edit"
                    title="Modul bearbeiten"
                    onPointerDown={stop}
                    onClick={onEdit}
                >
                    ✎
                </button>
                <button
                    type="button"
                    className="module-card-delete"
                    title="Modul entfernen"
                    onPointerDown={stop}
                    onClick={onDelete}
                >
                    ✕
                </button>
                <button
                    type="button"
                    className="module-card-status"
                    title={
                        module.passed
                            ? "Als 'Geplant' markieren"
                            : "Als 'Bestanden' markieren"
                    }
                    onPointerDown={stop}
                    onClick={onTogglePassed}
                >
                    {module.passed ? <PassedIcon /> : <PlannedIcon />}
                </button>
            </div>
        </div>
    );
}

function PassedIcon() {
    return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" fill="#22c55e" />
            <path
                d="M7.5 12.5L10.5 15.5L16.5 9"
                stroke="#ffffff"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

function PlannedIcon() {
    return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" fill="#f97316" />
            <path
                d="M12 7.5V13"
                stroke="#ffffff"
                strokeWidth="2.2"
                strokeLinecap="round"
            />
            <circle cx="12" cy="16.5" r="1.25" fill="#ffffff" />
        </svg>
    );
}
