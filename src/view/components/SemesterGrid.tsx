import { useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import type { CSSProperties } from "react";
import type { Semester } from "@/model/semester";
import type { Module } from "@/model/module";
import type { Category } from "@/model/category";
import type { CountMode } from "@/model/countMode";
import type { StudyPlanDispatch } from "@/controller/state/actions";
import {
    categoryEcts,
    summarizeSemesters,
} from "@/controller/selectors/ects";
import { creditStatus, parseCreditRange } from "@/controller/selectors/credits";
import { ModuleCard } from "./ModuleCard";
import type { DropData } from "./dnd";
import { InlineEdit } from "./InlineEdit";

type Props = {
    semesters: Semester[];
    modules: Record<string, Module>;
    categories: Category[];
    targetEcts: number | undefined;
    dispatch: StudyPlanDispatch;
    countMode: CountMode;
    onEditModule: (moduleId: string, categoryStr: string) => void;
    onEditCategory: (name: string) => void;
    onRemoveSemester: (semesterId: string) => void;
};

const STATUS_HINT = {
    under: "Mindestanzahl noch nicht erreicht",
    met: "Anforderung erfüllt",
    over: "Anforderung erfüllt (über dem Maximum)",
} as const;

export function SemesterGrid({
    semesters,
    modules,
    categories,
    targetEcts,
    dispatch,
    countMode,
    onEditModule,
    onEditCategory,
    onRemoveSemester,
}: Props) {
    const columnStyle = { "--cols": categories.length } as CSSProperties;
    const summaries = summarizeSemesters(
        semesters,
        categories,
        modules,
        countMode,
    );
    const totalEcts = summaries.at(-1)?.cumulativeEcts ?? 0;

    return (
        <>
            <div className="semester-grid">
                <div className="semester-grid-header" style={columnStyle}>
                    <div className="semester-label-header">Semester</div>

                    {categories.map((cat) => {
                        const ects = categoryEcts(
                            cat.name,
                            semesters,
                            modules,
                            countMode,
                        );
                        const range = parseCreditRange(cat.credits);
                        const status = range && creditStatus(ects, range);
                        return (
                            <div key={cat.name} className="category-header">
                                <div className="category-header-title">
                                    <span>{cat.name}</span>
                                    <button
                                        type="button"
                                        className="icon-button"
                                        title="Kategorie bearbeiten"
                                        aria-label={`Kategorie ${cat.name} bearbeiten`}
                                        onClick={() => onEditCategory(cat.name)}
                                    >
                                        ✎
                                    </button>
                                </div>
                                <div>{cat.credits} LP</div>
                                <div
                                    className={`category-total ${status ? `credit-${status}` : ""}`}
                                    title={status ? STATUS_HINT[status] : undefined}
                                >
                                    ({ects})
                                </div>
                            </div>
                        );
                    })}
                    <div className="semester-label-header">ECTS</div>
                </div>

                <div className="semester-grid-rows">
                    {summaries.map(({ semester, ects, cumulativeEcts }) => (
                        <div
                            key={semester.id}
                            className="semester-row"
                            style={columnStyle}
                        >
                            <div className="semester-label">
                                <SemesterLabel
                                    label={semester.label}
                                    onRename={(label) =>
                                        dispatch({
                                            type: "RENAME_SEMESTER",
                                            semesterId: semester.id,
                                            label,
                                        })
                                    }
                                />
                                <button
                                    type="button"
                                    className="icon-button icon-button-danger"
                                    title="Semester löschen"
                                    aria-label={`${semester.label} löschen`}
                                    onClick={() => onRemoveSemester(semester.id)}
                                >
                                    ✕
                                </button>
                            </div>
                            {categories.map((cat) => (
                                <SemesterCell
                                    key={cat.name}
                                    semesterId={semester.id}
                                    categoryStr={cat.name}
                                    modules={(
                                        semester.modulesByCategory[cat.name] ??
                                        []
                                    )
                                        .map((id) => modules[id])
                                        .filter((mod): mod is Module =>
                                            Boolean(mod),
                                        )}
                                    dispatch={dispatch}
                                    onEditModule={onEditModule}
                                />
                            ))}

                            <div className="semester-cell semester-summary-cell">
                                <div>{ects} LP</div>
                                <div>&Sigma; {cumulativeEcts}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="semester-footer">
                <div className="semester-grid-total">
                    <span>
                        Gesamt ({countMode === "passed" ? "Bestanden" : "Geplant"}
                        ): {totalEcts}
                        {targetEcts !== undefined && ` / ${targetEcts}`} ECTS
                    </span>
                    {targetEcts !== undefined && (
                        <progress
                            className={`total-progress ${totalEcts >= targetEcts ? "credit-met" : "credit-under"}`}
                            value={Math.min(totalEcts, targetEcts)}
                            max={targetEcts}
                            title={`${Math.round((totalEcts / targetEcts) * 100)} %`}
                        />
                    )}
                </div>
            </div>
        </>
    );
}

type CellProps = {
    semesterId: string;
    categoryStr: string;
    modules: Module[];
    dispatch: StudyPlanDispatch;
    onEditModule: (moduleId: string, categoryStr: string) => void;
};

function SemesterCell({
    semesterId,
    categoryStr,
    modules,
    dispatch,
    onEditModule,
}: CellProps) {
    const dropData: DropData = { kind: "cell", semesterId, categoryStr };
    const { setNodeRef, isOver } = useDroppable({
        id: `${semesterId}-${categoryStr}`,
        data: dropData,
    });

    return (
        <div
            ref={setNodeRef}
            className={`semester-cell ${isOver ? "is-over" : ""}`}
        >
            {modules.map((module, index) => (
                <ModuleCard
                    key={module.id}
                    module={module}
                    index={index}
                    semesterId={semesterId}
                    categoryStr={categoryStr}
                    dispatch={dispatch}
                    onEdit={() => onEditModule(module.id, categoryStr)}
                />
            ))}
        </div>
    );
}

/** Semester name; double-click to rename (empty restores the default). */
function SemesterLabel({
    label,
    onRename,
}: {
    label: string;
    onRename: (label: string) => void;
}) {
    const [isEditing, setIsEditing] = useState(false);

    if (isEditing) {
        return (
            <InlineEdit
                value={label}
                ariaLabel="Semestername"
                onCommit={(value) => {
                    setIsEditing(false);
                    if (value.trim() !== label) onRename(value);
                }}
                onCancel={() => setIsEditing(false)}
            />
        );
    }
    return (
        <span
            className="semester-label-text"
            title="Doppelklick zum Umbenennen"
            onDoubleClick={() => setIsEditing(true)}
        >
            {label}
        </span>
    );
}
