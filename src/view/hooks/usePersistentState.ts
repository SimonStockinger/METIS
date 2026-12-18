import { useEffect, useState } from "react";

/** useState that survives reloads via localStorage (invalid values fall back to `initial`). */
export function usePersistentState<T>(
    key: string,
    initial: T,
    isValid: (value: unknown) => value is T,
) {
    const [value, setValue] = useState<T>(() => {
        try {
            const raw = localStorage.getItem(key);
            if (raw !== null) {
                const parsed: unknown = JSON.parse(raw);
                if (isValid(parsed)) return parsed;
            }
        } catch {
            // Unavailable storage or bad JSON: use the default.
        }
        return initial;
    });

    useEffect(() => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch {
            // Ignore quota/private-mode errors; this is only a preference.
        }
    }, [key, value]);

    return [value, setValue] as const;
}
