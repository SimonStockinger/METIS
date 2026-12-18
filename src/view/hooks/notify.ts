import { createContext, useContext } from "react";

/** Shows a short message with a "Rückgängig" button for the last change. */
export type Notify = (message: string) => void;

export const NotifyContext = createContext<Notify>(() => {});

export function useNotify(): Notify {
    return useContext(NotifyContext);
}
