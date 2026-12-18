import { createContext } from "react";
import type { CellLocation } from "@/controller/state/actions";

/** Payload attached to a draggable module card. */
export type ModuleDragData = {
    moduleId: string;
    from: CellLocation;
};

/** Payload of a droppable: a whole cell, or a card within a cell. */
export type DropData =
    | ({ kind: "cell" } & CellLocation)
    | ({ kind: "card"; moduleId: string; index: number } & CellLocation);

/** Where the dragged card would land relative to a hovered card. */
export type DropIndicator = {
    moduleId: string;
    position: "before" | "after";
} | null;

export const DropIndicatorContext = createContext<DropIndicator>(null);
