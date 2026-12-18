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
import { ModuleCard } from "./ModuleCard";
import type { CellDropData } from "./dnd";

type Props = {
    semesters: Semester[];
    modules: Record<string, Module>;
    categories: Category[];
    dispatch: StudyPlanDispatch;
    countMode: CountMode;
};

export function SemesterGrid({
    semesters,
    modules,
    categories,
    dispatch,
    countMode,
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

                    {categories.map((cat) => (
                        <div key={cat.name} className="category-header">
                            <div>{cat.name}</div>
                            <div>{cat.credits} LP</div>
                            <div className="category-total">
                                (
                                {categoryEcts(
                                    cat.name,
                                    semesters,
                                    modules,
                                    countMode,
                                )}
                                )
                            </div>
                        </div>
                    ))}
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
                                {semester.label}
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
                    Gesamt ({countMode === "passed" ? "Bestanden" : "Geplant"}):{" "}
                    {totalEcts} ECTS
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
};

function SemesterCell({
    semesterId,
    categoryStr,
    modules,
    dispatch,
}: CellProps) {
    const dropData: CellDropData = { semesterId, categoryStr };
    const { setNodeRef, isOver } = useDroppable({
        id: `${semesterId}-${categoryStr}`,
        data: dropData,
    });

    return (
        <div
            ref={setNodeRef}
            className={`semester-cell ${isOver ? "is-over" : ""}`}
        >
            {modules.map((module) => (
                <ModuleCard
                    key={module.id}
                    module={module}
                    semesterId={semesterId}
                    categoryStr={categoryStr}
                    dispatch={dispatch}
                />
            ))}
        </div>
    );
}
