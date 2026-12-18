import { useDraggable } from "@dnd-kit/core";
import type { Module } from "@/model/module";
import type { StudyPlanDispatch } from "@/controller/state/actions";
import type { ModuleDragData } from "@/view/components/dnd";

type Props = {
    module: Module;
    semesterId: string;
    categoryStr: string;
    dispatch: StudyPlanDispatch;
};

export function ModuleCard({
    module,
    semesterId,
    categoryStr,
    dispatch,
}: Props) {
    const dragData: ModuleDragData = {
        moduleId: module.id,
        from: { semesterId, categoryStr },
    };
    const { attributes, listeners, setNodeRef, transform } = useDraggable({
        id: module.id,
        data: dragData,
    });

    const handleDelete = () => {
        dispatch({
            type: "REMOVE_MODULE",
            moduleId: module.id,
        });
    };

    const handleTogglePassed = () => {
        dispatch({
            type: "TOGGLE_MODULE_PASSED",
            moduleId: module.id,
        });
    };

    return (
        <div
            ref={setNodeRef}
            {...listeners}
            {...attributes}
            className={`module-card ${module.passed ? "passed" : "planned"}`}
            style={{
                transform: transform
                    ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
                    : undefined,
            }}
        >
            <div>
                <div className="module-card-name">{module.name}</div>
                <div className="module-card-ects">{module.ects} ECTS</div>
            </div>

            <div className="module-card-actions">
                <button
                    type="button"
                    className="module-card-delete"
                    title="Modul entfernen"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={handleDelete}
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
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={handleTogglePassed}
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
