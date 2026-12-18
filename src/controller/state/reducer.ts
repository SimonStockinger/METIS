import type { StudyPlanState } from "@/model/studyPlan";
import type { Semester } from "@/model/semester";
import type { Action } from "./actions";

/** Returns a copy of the semester's cells with `moduleId` removed everywhere. */
function withoutModule(
    modulesByCategory: Semester["modulesByCategory"],
    moduleId: string,
): Semester["modulesByCategory"] {
    return Object.fromEntries(
        Object.entries(modulesByCategory).map(([cat, ids]) => [
            cat,
            ids.filter((id) => id !== moduleId),
        ]),
    );
}

export function studyPlanReducer(
    state: StudyPlanState,
    action: Action,
): StudyPlanState {
    switch (action.type) {
        case "ADD_SEMESTER": {
            const order = state.semesters.length + 1;
            return {
                ...state,
                semesters: [
                    ...state.semesters,
                    {
                        id: crypto.randomUUID(),
                        label: `Semester ${order}`,
                        order,
                        modulesByCategory: {},
                    },
                ],
            };
        }

        case "ADD_CATEGORY": {
            const { category } = action;
            // Categories are keyed by name, so a duplicate would merge cells.
            if (state.categories.some((c) => c.name === category.name)) {
                return state;
            }
            return {
                ...state,
                categories: [...state.categories, category],
            };
        }

        case "ADD_MODULE": {
            const { module, semesterId, category } = action;

            return {
                ...state,
                modules: {
                    ...state.modules,
                    [module.id]: module,
                },
                semesters: state.semesters.map((s) =>
                    s.id === semesterId
                        ? {
                              ...s,
                              modulesByCategory: {
                                  ...s.modulesByCategory,
                                  [category]: [
                                      ...(s.modulesByCategory[category] ?? []),
                                      module.id,
                                  ],
                              },
                          }
                        : s,
                ),
            };
        }

        case "REMOVE_MODULE": {
            const { moduleId } = action;
            const modules = { ...state.modules };
            delete modules[moduleId];

            return {
                ...state,
                modules,
                semesters: state.semesters.map((s) => ({
                    ...s,
                    modulesByCategory: withoutModule(
                        s.modulesByCategory,
                        moduleId,
                    ),
                })),
            };
        }

        case "TOGGLE_MODULE_PASSED": {
            const targetModule = state.modules[action.moduleId];
            if (!targetModule) return state;

            return {
                ...state,
                modules: {
                    ...state.modules,
                    [action.moduleId]: {
                        ...targetModule,
                        passed: !targetModule.passed,
                    },
                },
            };
        }

        case "MOVE_MODULE": {
            const { moduleId } = action;
            const { semesterId: targetSemesterId, categoryStr: targetCategory } =
                action.to;

            if (!targetSemesterId || !targetCategory) return state;

            return {
                ...state,
                semesters: state.semesters.map((s) => {
                    const cleanedModulesByCategory = withoutModule(
                        s.modulesByCategory,
                        moduleId,
                    );

                    if (s.id === targetSemesterId) {
                        cleanedModulesByCategory[targetCategory] = [
                            ...(cleanedModulesByCategory[targetCategory] ?? []),
                            moduleId,
                        ];
                    }

                    return {
                        ...s,
                        modulesByCategory: cleanedModulesByCategory,
                    };
                }),
            };
        }

        case "LOAD_STUDY_PLAN":
            return action.state;
        default:
            return state;
    }
}
