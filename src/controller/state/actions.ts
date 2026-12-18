import type { Dispatch } from "react";
import type { StudyPlanState } from "@/model/studyPlan";
import type { Module } from "@/model/module";
import type { Category } from "@/model/category";

/** A single cell of the plan grid: one category within one semester. */
export type CellLocation = {
    semesterId: string;
    categoryStr: string;
};

export type Action =
    | { type: "ADD_SEMESTER" }
    | { type: "REMOVE_SEMESTER"; semesterId: string }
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
          to: Partial<CellLocation>;
      }
    | { type: "LOAD_STUDY_PLAN"; state: StudyPlanState }
    | { type: "TOGGLE_MODULE_PASSED"; moduleId: string };

export type StudyPlanDispatch = Dispatch<Action>;
