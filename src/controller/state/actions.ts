import type { Dispatch } from "react";
import type { StudyPlanState } from "@/model/studyPlan";
import type { Module } from "@/model/module";
import type { Category } from "@/model/category";

/** A single cell of the plan grid: one category within one semester. */
export type CellLocation = {
    semesterId: string;
    categoryStr: string;
};

/** Drop target: a cell, optionally at a position within it. */
export type DropLocation = Partial<CellLocation> & {
    /** Insert position in the target cell; omitted = append. */
    index?: number;
};

export type Action =
    | { type: "ADD_SEMESTER" }
    | { type: "REMOVE_SEMESTER"; semesterId: string }
    | { type: "RENAME_SEMESTER"; semesterId: string; label: string }
    | { type: "ADD_CATEGORY"; category: Category }
    | {
          type: "ADD_MODULE";
          module: Module;
          semesterId: string;
          category: string;
      }
    | { type: "REMOVE_MODULE"; moduleId: string }
    | {
          type: "MOVE_MODULE";
          moduleId: string;
          from: Partial<CellLocation>;
          to: DropLocation;
      }
    | {
          type: "UPDATE_MODULE";
          moduleId: string;
          changes: Pick<Module, "name" | "ects" | "category">;
      }
    | { type: "UPDATE_CATEGORY"; name: string; category: Category }
    | { type: "REMOVE_CATEGORY"; name: string }
    | { type: "SET_TARGET_ECTS"; targetEcts: number | undefined }
    | { type: "LOAD_STUDY_PLAN"; state: StudyPlanState }
    | { type: "TOGGLE_MODULE_PASSED"; moduleId: string };

export type StudyPlanDispatch = Dispatch<
    Action | { type: "UNDO" } | { type: "REDO" }
>;
