export type StudyPlanTemplate = {
    /** File name without extension, shown in the template picker. */
    name: string;
    /** Raw document; run through parseStudyPlanDocument before use. */
    content: unknown;
};

const templateModules = import.meta.glob("@/assets/templates/*.json", {
    eager: true,
    import: "default",
});

/** All bundled templates from src/assets/templates, sorted by file name. */
export const studyPlanTemplates: StudyPlanTemplate[] = Object.entries(
    templateModules,
).map(([path, content]) => ({
    name: path.split("/").pop()?.replace(".json", "") ?? "",
    content,
}));

export function findTemplate(name: string): StudyPlanTemplate | undefined {
    return studyPlanTemplates.find((t) => t.name === name);
}
