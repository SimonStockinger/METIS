import { useState } from "react";
import type { FormEvent } from "react";
import type { Category } from "@/model/category";
import type { Module } from "@/model/module";

type ModuleChanges = Pick<Module, "name" | "ects" | "category">;

type Props = {
    module: Module;
    categories: Category[];
    onSubmit: (changes: ModuleChanges) => void;
};

export function EditModuleForm({ module, categories, onSubmit }: Props) {
    const [name, setName] = useState(module.name);
    const [ects, setEcts] = useState(module.ects);
    const [category, setCategory] = useState(module.category);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();

        if (!name.trim()) {
            setError("Bitte einen Modulnamen eingeben.");
            return;
        }
        if (!Number.isFinite(ects) || ects <= 0) {
            setError("Bitte eine gültige ECTS-Zahl eingeben.");
            return;
        }
        if (!categories.some((c) => c.name === category)) {
            setError("Bitte eine Kategorie auswählen.");
            return;
        }

        onSubmit({ name: name.trim(), ects, category });
    };

    return (
        <form className="add-module-form" onSubmit={handleSubmit}>
            {error && <div className="form-error">{error}</div>}

            <label className="form-field">
                <span>Modulname</span>
                <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
            </label>

            <label className="form-field">
                <span>ECTS</span>
                <input
                    type="number"
                    value={ects}
                    onChange={(e) => setEcts(Number(e.target.value))}
                />
            </label>

            <label className="form-field">
                <span>Kategorie</span>
                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                >
                    {!categories.some((c) => c.name === category) && (
                        <option value="">Kategorie wählen</option>
                    )}
                    {categories.map((cat) => (
                        <option key={cat.name} value={cat.name}>
                            {cat.name}
                        </option>
                    ))}
                </select>
            </label>

            <div className="form-actions">
                <button type="submit">Speichern</button>
            </div>
        </form>
    );
}
