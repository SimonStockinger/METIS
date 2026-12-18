import type { CellLocation } from "@/controller/state/actions";

/** Payload attached to a draggable module card. */
export type ModuleDragData = {
    moduleId: string;
    from: CellLocation;
};

/** Payload attached to a droppable grid cell. */
export type CellDropData = CellLocation;
