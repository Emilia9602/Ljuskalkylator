import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { mockDyes } from "../../../data/mockMaterials";
import type { PartDye } from "../../../types/recipe.types";
import UnitSelect from "./UnitSelect";
import ModalAlert, { type ModalAlertData } from "../../ui/ModalAlert";
import FormField from "../../ui/FormField";
import MaterialSelect from "../shared/MaterialSelect";

interface DyeRowsProps {
    dyes: PartDye[];
    onChange: (dyes: PartDye[]) => void;
}

function DyeRows({ dyes, onChange }: DyeRowsProps) {
    const [modal, setModal] = useState<ModalAlertData | null>(null);

    const updateDye = (id: string, changes: Partial<PartDye>) => {
        onChange(
            dyes.map((row) =>
                row.id === id ? { ...row, ...changes } : row
            )
        );
    };

    const addDye = () => {
        onChange([
            ...dyes,
            {
                id: crypto.randomUUID(),
                materialId: null,
                amount: "",
                unit: "pct",
            },
        ]);
    };

    const removeDye = (id: string) => {
        onChange(dyes.filter((row) => row.id !== id));
    };

    const confirmRemoveDye = (id: string) => {
        setModal({
            type: "confirm",
            title: "Ta bort färgämne?",
            message: "Färgämnet tas bort från den här delen av receptet.",
            confirmText: "Ta bort",
            onConfirm: () => {
                removeDye(id);
                setModal(null);
            },
        });
    };

    const fieldLabelClassName =
        "mb-1.5 block text-xs font-semibold text-accent";

    return (
        <section className="space-y-3">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h4 className="text-sm font-semibold text-foreground">
                        Färgämnen
                    </h4>
                    <p className="mt-1 text-xs text-muted">
                        Lägg till färgämnen om delen ska färgas.
                    </p>
                </div>

                <span className="rounded-full bg-icon-default-bg px-2.5 py-1 text-xs font-medium text-accent">
                    {dyes.length} {dyes.length === 1 ? "rad" : "rader"}
                </span>
            </div>

            {dyes.length === 0 ? (
                <p className="rounded-xl border border-dashed border-accent-light bg-surface px-4 py-3 text-sm text-muted">
                    Inga färgämnen tillagda.
                </p>
            ) : (
                <div className="space-y-3">
                    {dyes.map((row, index) => {
                        const availableDyes = mockDyes.filter(
                            (material) =>
                                !material.archived ||
                                material.id === row.materialId
                        );

                        return (
                            <div
                                key={row.id}
                                className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-surface p-3 sm:grid-cols-[1fr_150px_90px]"
                            >
                                <MaterialSelect
                                    id={`dye-material-${row.id}`}
                                    label={`Färgämne ${index + 1}`}
                                    value={row.materialId}
                                    materials={availableDyes}
                                    placeholder="Välj färgämne"
                                    onChange={(materialId) =>
                                        updateDye(row.id, { materialId })
                                    }
                                />

                                <FormField
                                    id={`dye-amount-${row.id}`}
                                    label="Mängd"
                                    labelClassName={fieldLabelClassName}
                                    className="gap-0"
                                >
                                    <input
                                        id={`dye-amount-${row.id}`}
                                        type="number"
                                        inputMode="decimal"
                                        min="0"
                                        value={row.amount}
                                        onChange={(event) =>
                                            updateDye(row.id, {
                                                amount: event.target.value,
                                            })
                                        }
                                        placeholder="Ange mängd"
                                        className="min-h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-foreground placeholder:text-muted outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                                    />
                                </FormField>

                                <FormField
                                    id={`dye-unit-${row.id}`}
                                    label="Enhet"
                                    labelClassName={fieldLabelClassName}
                                    className="gap-0"
                                >
                                    <UnitSelect
                                        id={`dye-unit-${row.id}`}
                                        value={row.unit}
                                        onChange={(unit) =>
                                            updateDye(row.id, { unit })
                                        }
                                    />
                                </FormField>

                                <div className="flex items-center justify-between gap-3 sm:col-span-3">
                                    <p className="text-xs text-muted">
                                        Beräknad mängd: – g · – ml
                                        <span className="ml-1">
                                            {row.unit === "pct"
                                                ? "· följer delens vaxmängd"
                                                : "· fast mängd"}
                                        </span>
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() => confirmRemoveDye(row.id)}
                                        aria-label={`Ta bort färgämne ${index + 1}`}
                                        title="Ta bort färgämne"
                                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-danger transition hover:border-accent-light hover:bg-danger-soft focus-visible:outline-2 focus-visible:outline-danger"
                                    >
                                        <Trash2 size={17} />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            <button
                type="button"
                onClick={addDye}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-dashed border-accent-light bg-surface px-3 py-2 text-sm font-semibold text-accent transition hover:bg-icon-default-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
                <Plus size={16} />
                Lägg till färgämne
            </button>

            <ModalAlert
                modal={modal}
                onClose={() => setModal(null)}
            />
        </section>
    );
}

export default DyeRows;