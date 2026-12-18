import type { Category } from "@/model/category";
import type { Module } from "@/model/module";
import type { Semester } from "@/model/semester";
import type { StudyPlanState } from "@/model/studyPlan";

/**
 * On-disk format shared by file export/import, bundled templates and
 * localStorage.
 *
 * Version history:
 *  1 – categories are plain strings
 *  2 – categories are `{ name, credits }` objects
 */
export const CURRENT_VERSION = 2;

export type StudyPlanDocument = {
    version: number;
    updatedAt: string;
    plan: StudyPlanState;
};

export class StudyPlanFormatError extends Error {}

export function createStudyPlanDocument(
    plan: StudyPlanState,
): StudyPlanDocument {
    return {
        version: CURRENT_VERSION,
        updatedAt: new Date().toISOString(),
        plan,
    };
}

/**
 * Validates a parsed study-plan document of any supported version and returns
 * a normalized plan in the current format. Missing optional fields are filled
 * in, and references that point nowhere are dropped.
 *
 * @throws StudyPlanFormatError with a user-facing (German) message.
 */
export function parseStudyPlanDocument(data: unknown): StudyPlanState {
    if (!isRecord(data) || !isRecord(data.plan)) {
        fail("Die Datei enthält keinen Studienplan.");
    }

    const { version } = data;
    if (typeof version !== "number") {
        fail("Die Datei enthält keine Versionsangabe.");
    }
    if (version > CURRENT_VERSION) {
        fail(
            `Die Datei stammt aus einer neueren METIS-Version (Format ${version}).`,
        );
    }
    if (version < 1 || !Number.isInteger(version)) {
        fail(`Unbekanntes Dateiformat (Version ${version}).`);
    }

    const { plan } = data;
    const categories = parseCategories(plan.categories);
    const modules = parseModules(plan.modules);
    const semesters = parseSemesters(plan.semesters, modules);

    const targetEcts =
        typeof plan.targetEcts === "number" && plan.targetEcts > 0
            ? plan.targetEcts
            : undefined;

    return {
        categories,
        semesters,
        modules: dropUnplaced(modules, semesters),
        ...(targetEcts !== undefined && { targetEcts }),
    };
}

function parseCategories(raw: unknown): Category[] {
    if (!Array.isArray(raw)) fail("Die Kategorienliste fehlt.");

    const categories: Category[] = [];
    for (const entry of raw) {
        // v1 stored categories as bare names.
        const category: Category | null =
            typeof entry === "string"
                ? { name: entry, credits: "" }
                : isRecord(entry) && typeof entry.name === "string"
                  ? { name: entry.name, credits: String(entry.credits ?? "") }
                  : null;

        if (!category) fail("Eine Kategorie ist ungültig.");
        if (!categories.some((c) => c.name === category.name)) {
            categories.push(category);
        }
    }
    return categories;
}

function parseModules(raw: unknown): Record<string, Module> {
    // Older templates omit `modules` entirely when there are none.
    if (raw === undefined) return {};
    if (!isRecord(raw)) fail("Die Modulliste ist ungültig.");

    const modules: Record<string, Module> = {};
    for (const [key, entry] of Object.entries(raw)) {
        if (
            !isRecord(entry) ||
            typeof entry.name !== "string" ||
            typeof entry.ects !== "number"
        ) {
            fail(`Das Modul „${key}“ ist ungültig.`);
        }
        modules[key] = {
            id: key,
            name: entry.name,
            ects: entry.ects,
            category: typeof entry.category === "string" ? entry.category : "",
            passed: entry.passed === true,
        };
    }
    return modules;
}

function parseSemesters(
    raw: unknown,
    modules: Record<string, Module>,
): Semester[] {
    if (!Array.isArray(raw)) fail("Die Semesterliste fehlt.");

    return raw.map((entry, index): Semester => {
        if (!isRecord(entry) || typeof entry.id !== "string") {
            fail(`Semester ${index + 1} ist ungültig.`);
        }

        const modulesByCategory: Semester["modulesByCategory"] = {};
        if (isRecord(entry.modulesByCategory)) {
            for (const [cat, ids] of Object.entries(entry.modulesByCategory)) {
                if (!Array.isArray(ids)) continue;
                // Drop ids whose module no longer exists.
                modulesByCategory[cat] = ids.filter(
                    (id): id is string => typeof id === "string" && id in modules,
                );
            }
        }

        return {
            id: entry.id,
            label:
                typeof entry.label === "string"
                    ? entry.label
                    : `Semester ${index + 1}`,
            order: typeof entry.order === "number" ? entry.order : index + 1,
            modulesByCategory,
        };
    });
}

/** Drops modules that aren't placed in any cell (left over from deletions). */
function dropUnplaced(
    modules: Record<string, Module>,
    semesters: Semester[],
): Record<string, Module> {
    const placed = new Set(
        semesters.flatMap((s) => Object.values(s.modulesByCategory).flat()),
    );
    return Object.fromEntries(
        Object.entries(modules).filter(([id]) => placed.has(id)),
    );
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function fail(message: string): never {
    throw new StudyPlanFormatError(message);
}
