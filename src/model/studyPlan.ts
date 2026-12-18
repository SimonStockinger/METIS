import type { Semester } from "./semester";
import type { Module } from "./module";
import type { Category } from "./category";

export type StudyPlanState = {
    semesters: Semester[];
    categories: Category[];
    modules: Record<string, Module>;
    /** ECTS needed for the degree (e.g. 180 for a Bachelor); unset = no target. */
    targetEcts?: number;
};
