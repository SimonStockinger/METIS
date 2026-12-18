import { useEffect, useRef } from "react";
import type { ReactNode, MouseEvent, KeyboardEvent } from "react";

type ModalProps = {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    children: ReactNode;
};

const FOCUSABLE =
    'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Modal({ isOpen, onClose, title, children }: ModalProps) {
    const contentRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isOpen) return;

        const onKeyDown = (e: globalThis.KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };

        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isOpen, onClose]);

    // On open: focus the first form field. On close: return focus to the
    // element that opened the dialog.
    useEffect(() => {
        if (!isOpen) return;
        const opener = document.activeElement as HTMLElement | null;
        const body = contentRef.current?.querySelector<HTMLElement>(
            ".modal-body input, .modal-body select, .modal-body textarea",
        );
        (body ?? contentRef.current?.querySelector<HTMLElement>(FOCUSABLE))?.focus();
        return () => opener?.focus?.();
    }, [isOpen]);

    if (!isOpen) return null;

    const stopPropagation = (e: MouseEvent) => e.stopPropagation();

    // Keep Tab cycling inside the dialog.
    const trapFocus = (e: KeyboardEvent) => {
        if (e.key !== "Tab" || !contentRef.current) return;
        const items = [
            ...contentRef.current.querySelectorAll<HTMLElement>(FOCUSABLE),
        ];
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div
                ref={contentRef}
                className="modal-content"
                role="dialog"
                aria-modal="true"
                aria-label={title}
                onClick={stopPropagation}
                onKeyDown={trapFocus}
            >
                <div className="modal-header">
                    {title && <h2 className="modal-title">{title}</h2>}
                    <button
                        type="button"
                        className="modal-close-button"
                        onClick={onClose}
                        aria-label="Schließen"
                    >
                        &times;
                    </button>
                </div>
                <div className="modal-body">{children}</div>
            </div>
        </div>
    );
}
