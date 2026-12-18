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

/** Default label for a semester at the given 1-based position. */
const defaultLabel = (order: number) => `Semester ${order}`;

/** Returns a shallow copy of `record` without `key`. */
function omitKey<T>(record: Record<string, T>, key: string): Record<string, T> {
    const next = { ...record };
    delete next[key];
    return next;
}

/** Returns a copy of `modules` without the given ids. */
function withoutModules(
    modules: StudyPlanState["modules"],
    ids: Iterable<string>,
): StudyPlanState["modules"] {
    const next = { ...modules };
    for (const id of ids) delete next[id];
    return next;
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
                        label: defaultLabel(order),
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
            const modules = withoutModules(state.modules, [moduleId]);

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

            const moved = state.modules[moduleId];
            return {
                ...state,
                // Keep the module's own category in sync with its cell.
                modules:
                    moved && moved.category !== targetCategory
                        ? {
                              ...state.modules,
                              [moduleId]: { ...moved, category: targetCategory },
                          }
                        : state.modules,
                semesters: state.semesters.map((s) => {
                    const cleanedModulesByCategory = withoutModule(
                        s.modulesByCategory,
                        moduleId,
                    );

                    if (s.id === targetSemesterId) {
                        const target = [
                            ...(cleanedModulesByCategory[targetCategory] ?? []),
                        ];
                        // `index` refers to the list as shown before the move,
                        // so account for the card's own old slot above it.
                        const before = s.modulesByCategory[targetCategory] ?? [];
                        const oldIndex = before.indexOf(moduleId);
                        let index = action.to.index ?? target.length;
                        if (oldIndex !== -1 && oldIndex < index) index -= 1;
                        target.splice(
                            Math.max(0, Math.min(index, target.length)),
                            0,
                            moduleId,
                        );
                        cleanedModulesByCategory[targetCategory] = target;
                    }

                    return {
                        ...s,
                        modulesByCategory: cleanedModulesByCategory,
                    };
                }),
            };
        }

        case "REMOVE_SEMESTER": {
            const removed = state.semesters.find(
                (s) => s.id === action.semesterId,
            );
            if (!removed) return state;

            const removedIds = Object.values(removed.modulesByCategory).flat();
            const semesters = state.semesters
                .filter((s) => s !== removed)
                .map((s, index) => {
                    const order = index + 1;
                    // Renumber default labels; keep custom ones untouched.
                    const label =
                        s.label === defaultLabel(s.order)
                            ? defaultLabel(order)
                            : s.label;
                    return { ...s, order, label };
                });

            return {
                ...state,
                semesters,
                modules: withoutModules(state.modules, removedIds),
            };
        }

        case "RENAME_SEMESTER": {
            const label = action.label.trim();
            return {
                ...state,
                semesters: state.semesters.map((s) =>
                    s.id === action.semesterId
                        ? { ...s, label: label || defaultLabel(s.order) }
                        : s,
                ),
            };
        }

        case "UPDATE_MODULE": {
            const { moduleId, changes } = action;
            const current = state.modules[moduleId];
            if (!current) return state;

            return {
                ...state,
                modules: {
                    ...state.modules,
                    [moduleId]: { ...current, ...changes },
                },
                // Move the card into the chosen category's cell (same
                // semester) unless it is already there.
                semesters: state.semesters.map((s) => {
                    const placed = Object.values(s.modulesByCategory).some(
                        (ids) => ids.includes(moduleId),
                    );
                    const inTarget =
                        s.modulesByCategory[changes.category]?.includes(
                            moduleId,
                        ) ?? false;
                    if (!placed || inTarget) return s;
                    const cells = withoutModule(s.modulesByCategory, moduleId);
                    cells[changes.category] = [
                        ...(cells[changes.category] ?? []),
                        moduleId,
                    ];
                    return { ...s, modulesByCategory: cells };
                }),
            };
        }

        case "UPDATE_CATEGORY": {
            const { name, category } = action;
            if (!state.categories.some((c) => c.name === name)) return state;
            const renamed = category.name !== name;
            if (
                renamed &&
                state.categories.some((c) => c.name === category.name)
            ) {
                return state;
            }

            return {
                ...state,
                categories: state.categories.map((c) =>
                    c.name === name ? category : c,
                ),
                semesters: renamed
                    ? state.semesters.map((s) => {
                          const ids = s.modulesByCategory[name];
                          const rest = omitKey(s.modulesByCategory, name);
                          return {
                              ...s,
                              modulesByCategory: ids
                                  ? { ...rest, [category.name]: ids }
                                  : rest,
                          };
                      })
                    : state.semesters,
                modules: renamed
                    ? Object.fromEntries(
                          Object.entries(state.modules).map(([id, m]) => [
                              id,
                              m.category === name
                                  ? { ...m, category: category.name }
                                  : m,
                          ]),
                      )
                    : state.modules,
            };
        }

        case "REMOVE_CATEGORY": {
            const { name } = action;
            if (!state.categories.some((c) => c.name === name)) return state;

            const removedIds = state.semesters.flatMap(
                (s) => s.modulesByCategory[name] ?? [],
            );
            return {
                ...state,
                categories: state.categories.filter((c) => c.name !== name),
                semesters: state.semesters.map((s) => ({
                    ...s,
                    modulesByCategory: omitKey(s.modulesByCategory, name),
                })),
                modules: withoutModules(state.modules, removedIds),
            };
        }

        case "SET_TARGET_ECTS": {
            if (action.targetEcts === undefined) {
                const next = { ...state };
                delete next.targetEcts;
                return next;
            }
            return { ...state, targetEcts: action.targetEcts };
        }

        case "LOAD_STUDY_PLAN":
            return action.state;
        default:
            return state;
    }
}
