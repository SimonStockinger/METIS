import type { Category } from "@/model/category";
import type { CountMode } from "@/model/countMode";
import type { Module } from "@/model/module";
import type { Semester } from "@/model/semester";

type Modules = Record<string, Module>;

/** ECTS a module contributes under the given count mode (0 if missing). */
export function moduleEcts(mod: Module | undefined, countMode: CountMode): number {
    if (!mod) return 0;
    if (countMode === "passed" && !mod.passed) return 0;
    return mod.ects;
}

/** ECTS of one category cell within one semester. */
export function cellEcts(
    semester: Semester,
    categoryName: string,
    modules: Modules,
    countMode: CountMode,
): number {
    const ids = semester.modulesByCategory[categoryName] ?? [];
    return ids.reduce((sum, id) => sum + moduleEcts(modules[id], countMode), 0);
}

/** ECTS of a semester, summed over the given categories only. */
export function semesterEcts(
    semester: Semester,
    categories: Category[],
    modules: Modules,
    countMode: CountMode,
): number {
    return categories.reduce(
        (sum, cat) => sum + cellEcts(semester, cat.name, modules, countMode),
        0,
    );
}

/** ECTS of a category, summed over all semesters. */
export function categoryEcts(
    categoryName: string,
    semesters: Semester[],
    modules: Modules,
    countMode: CountMode,
): number {
    return semesters.reduce(
        (sum, semester) =>
            sum + cellEcts(semester, categoryName, modules, countMode),
        0,
    );
}

export type SemesterSummary = {
    semester: Semester;
    ects: number;
    /** Running total up to and including this semester. */
    cumulativeEcts: number;
};

/** Per-semester ECTS with running totals, in the order given. */
export function summarizeSemesters(
    semesters: Semester[],
    categories: Category[],
    modules: Modules,
    countMode: CountMode,
): SemesterSummary[] {
    let cumulativeEcts = 0;
    return semesters.map((semester) => {
        const ects = semesterEcts(semester, categories, modules, countMode);
        cumulativeEcts += ects;
        return { semester, ects, cumulativeEcts };
    });
}
