import { useState } from "react";
import { importStudyPlan } from "@/controller/persistence/importStudyPlan";
import {
    findTemplate,
    studyPlanTemplates,
} from "@/controller/persistence/templates";
import { parseStudyPlanDocument } from "@/controller/persistence/studyPlanDocument";
import type { StudyPlanDispatch } from "@/controller/state/actions";
import { useNotify } from "@/view/hooks/notify";

type Props = {
    dispatch: StudyPlanDispatch;
    onSuccess?: () => void;
};

export function LoadPlanForm({ dispatch, onSuccess }: Props) {
    const [selectedTemplate, setSelectedTemplate] = useState("");
    const [error, setError] = useState<string | null>(null);
    const notify = useNotify();

    const handleTemplateChange = (name: string) => {
        setSelectedTemplate(name);
        if (!name) return;

        const tpl = findTemplate(name);
        if (!tpl) return;

        try {
            dispatch({
                type: "LOAD_STUDY_PLAN",
                state: parseStudyPlanDocument(tpl.content),
            });
            notify(`Vorlage „${name}“ geladen.`);
            setError(null);
            onSuccess?.();
        } catch (err) {
            setError(
                err instanceof Error
                    ? `Vorlage „${name}“: ${err.message}`
                    : "Vorlage konnte nicht geladen werden.",
            );
        }
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            const plan = await importStudyPlan(file);
            dispatch({ type: "LOAD_STUDY_PLAN", state: plan });
            notify(`„${file.name}“ geladen.`);
            setError(null);
            onSuccess?.();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Import fehlgeschlagen.",
            );
        }
        e.target.value = "";
    };

    return (
        <div className="load-plan-form">
            {error && <div className="form-error">{error}</div>}

            <label className="form-field">
                <span>Von Vorlage laden</span>
                <select
                    value={selectedTemplate}
                    onChange={(e) => handleTemplateChange(e.target.value)}
                >
                    <option value="">Template wählen</option>
                    {studyPlanTemplates.map((tpl) => (
                        <option key={tpl.name} value={tpl.name}>
                            {tpl.name}
                        </option>
                    ))}
                </select>
            </label>

            <div className="load-plan-divider">oder</div>

            <label className="form-field">
                <span>Von Datei laden</span>
                <input
                    type="file"
                    accept="application/json"
                    onChange={handleFileChange}
                />
            </label>
        </div>
    );
}
