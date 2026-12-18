import { useEffect } from "react";

const AUTO_HIDE_MS = 6000;

type Props = {
    message: string;
    onUndo: () => void;
    onDismiss: () => void;
};

export function Toast({ message, onUndo, onDismiss }: Props) {
    useEffect(() => {
        const timer = window.setTimeout(onDismiss, AUTO_HIDE_MS);
        return () => window.clearTimeout(timer);
    }, [message, onDismiss]);

    return (
        <div className="toast" role="status">
            <span>{message}</span>
            <button type="button" className="toast-undo" onClick={onUndo}>
                Rückgängig
            </button>
            <button
                type="button"
                className="toast-close"
                aria-label="Schließen"
                onClick={onDismiss}
            >
                ×
            </button>
        </div>
    );
}
