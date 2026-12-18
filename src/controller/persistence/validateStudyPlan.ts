import type { StudyPlanState } from "@/model/studyPlan";

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

export function isValidStudyPlanDocument(data: unknown): data is {
    version: 1;
    updatedAt: string;
    plan: StudyPlanState;
} {
    return (
        isRecord(data) &&
        data.version === 1 &&
        typeof data.updatedAt === "string" &&
        isRecord(data.plan) &&
        Array.isArray(data.plan.semesters) &&
        typeof data.plan.modules === "object"
    );
}
