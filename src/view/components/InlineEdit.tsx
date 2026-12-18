import { useRef, useState } from "react";

type Props = {
    value: string;
    onCommit: (value: string) => void;
    onCancel: () => void;
    className?: string;
    ariaLabel: string;
};

/** Text input that commits on Enter/blur and cancels on Escape. */
export function InlineEdit({
    value,
    onCommit,
    onCancel,
    className,
    ariaLabel,
}: Props) {
    const [draft, setDraft] = useState(value);
    // Guards against a second commit from the blur that follows Enter/Escape.
    const done = useRef(false);

    const finish = (commit: boolean) => {
        if (done.current) return;
        done.current = true;
        if (commit) onCommit(draft);
        else onCancel();
    };

    return (
        <input
            type="text"
            className={`inline-edit ${className ?? ""}`}
            aria-label={ariaLabel}
            value={draft}
            autoFocus
            onFocus={(e) => e.target.select()}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={() => finish(true)}
            // Keep typing/clicking from reaching the drag handlers.
            onPointerDown={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === "Enter") finish(true);
                else if (e.key === "Escape") finish(false);
            }}
        />
    );
}
