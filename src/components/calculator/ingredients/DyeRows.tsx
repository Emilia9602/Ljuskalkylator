import { useState } from "react";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import { mockDyes } from "../../../data/mockMaterials";
import type { PartDye } from "../../../types/recipe.types";
import UnitSelect from "./UnitSelect";
import ModalAlert, { type ModalAlertData } from "../../ui/ModalAlert";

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

    return (
        <section className="space-y-3">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h4 className="text-sm font-semibold text-[#342D26]">
                        Färgämnen
                    </h4>
                    <p className="mt-1 text-xs text-[#6B625A]">
                        Lägg till färgämnen om delen ska färgas.
                    </p>
                </div>

                <span className="rounded-full bg-[#EFE4D2] px-2.5 py-1 text-xs font-medium text-[#8C6843]">
                    {dyes.length} {dyes.length === 1 ? "rad" : "rader"}
                </span>
            </div>

            {dyes.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#D9BE95] bg-[#FAF7F2] px-4 py-3 text-sm text-[#6B625A]">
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
                                className="grid grid-cols-1 gap-3 rounded-xl border border-[#E6D3B4] bg-[#FAF7F2] p-3 sm:grid-cols-[1fr_150px_90px]"
                            >
                                <div>
                                    <label
                                        htmlFor={`dye-material-${row.id}`}
                                        className="mb-1.5 block text-xs font-semibold text-[#8C6843]"
                                    >
                                        Färgämne {index + 1}
                                    </label>

                                    <div className="relative">
                                        <select
                                            id={`dye-material-${row.id}`}
                                            value={row.materialId ?? ""}
                                            onChange={(event) =>
                                                updateDye(row.id, {
                                                    materialId:
                                                        event.target.value || null,
                                                })
                                            }
                                            className="min-h-11 w-full appearance-none rounded-xl border border-[#E6D3B4] bg-[#FAF7F2] px-3 pr-10 text-sm text-[#342D26] outline-none focus:border-[#8C6843] focus:ring-1 focus:ring-[#8C6843]"
                                        >
                                            <option value="">
                                                Välj färgämne
                                            </option>

                                            {availableDyes.map((material) => (
                                                <option
                                                    key={material.id}
                                                    value={material.id}
                                                >
                                                    {material.name}
                                                    {material.archived
                                                        ? " (arkiverat)"
                                                        : ""}
                                                </option>
                                            ))}
                                        </select>

                                        <ChevronDown
                                            size={16}
                                            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#8C6843]"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor={`dye-amount-${row.id}`}
                                        className="mb-1.5 block text-xs font-semibold text-[#8C6843]"
                                    >
                                        Mängd
                                    </label>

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
                                        className="min-h-11 w-full rounded-xl border border-[#E6D3B4] bg-[#FAF7F2] px-3 text-sm text-[#342D26] placeholder:text-[#A69A8D] outline-none focus:border-[#8C6843] focus:ring-1 focus:ring-[#8C6843]"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor={`dye-unit-${row.id}`}
                                        className="mb-1.5 block text-xs font-semibold text-[#8C6843]"
                                    >
                                        Enhet
                                    </label>

                                    <UnitSelect
                                        id={`dye-unit-${row.id}`}
                                        value={row.unit}
                                        onChange={(unit) =>
                                            updateDye(row.id, { unit })
                                        }
                                    />
                                </div>

                                <div className="flex items-center justify-between gap-3 sm:col-span-3">
                                    <p className="text-xs text-[#6B625A]">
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
                                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E6D3B4] bg-[#FAF7F2] text-[#9B6257] transition hover:border-[#D9BE95] hover:bg-[#F3E3DE] focus-visible:outline-2 focus-visible:outline-[#9B6257]"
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
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-dashed border-[#D9BE95] bg-[#FAF7F2] px-3 py-2 text-sm font-semibold text-[#8C6843] transition hover:bg-[#EFE4D2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6843]"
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
