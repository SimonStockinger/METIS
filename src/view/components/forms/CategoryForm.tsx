import { useState } from "react";
import type { FormEvent } from "react";
import type { Category } from "@/model/category";
import { parseCreditRange } from "@/controller/selectors/credits";

type Props = {
    /** Existing categories, used to reject duplicate names. */
    categories: Category[];
    /** Category being edited; omit to create a new one. */
    initial?: Category;
    submitLabel: string;
    onSubmit: (category: Category) => void;
    /** Shows a delete button when provided (edit mode). */
    onDelete?: () => void;
};

export function CategoryForm({
    categories,
    initial,
    submitLabel,
    onSubmit,
    onDelete,
}: Props) {
    const [name, setName] = useState(initial?.name ?? "");
    const [credits, setCredits] = useState(initial?.credits ?? "");
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();

        const trimmedName = name.trim();
        const trimmedCredits = credits.trim();

        if (!trimmedName) {
            setError("Bitte einen Kategorienamen eingeben.");
            return;
        }
        const isDuplicate = categories.some(
            (c) =>
                c.name !== initial?.name &&
                c.name.trim().toLowerCase() === trimmedName.toLowerCase(),
        );
        if (isDuplicate) {
            setError(`Die Kategorie „${trimmedName}“ existiert bereits.`);
            return;
        }
        const range = parseCreditRange(trimmedCredits);
        if (!range || range.max <= 0) {
            setError(
                "Bitte Credits als Zahl (z. B. 30) oder Bereich (z. B. 38 - 45) eingeben.",
            );
            return;
        }

        onSubmit({ name: trimmedName, credits: trimmedCredits });
    };

    return (
        <form className="add-category-form" onSubmit={handleSubmit}>
            {error && <div className="form-error">{error}</div>}

            <label className="form-field">
                <span>Kategoriename</span>
                <input
                    type="text"
                    placeholder="z. B. Pflichtmodule"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
            </label>

            <label className="form-field">
                <span>Benötigte Credits (LP)</span>
                <input
                    type="text"
                    inputMode="numeric"
                    placeholder="z. B. 30 oder 38 - 45"
                    value={credits}
                    onChange={(e) => setCredits(e.target.value)}
                />
            </label>

            <div className="form-actions">
                <button type="submit">{submitLabel}</button>
                {onDelete && (
                    <button
                        type="button"
                        className="danger-button"
                        onClick={onDelete}
                    >
                        Kategorie löschen
                    </button>
                )}
            </div>
        </form>
    );
}
