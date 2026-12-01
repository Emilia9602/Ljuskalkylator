import { useState } from "react";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import { mockWaxes } from "../../../data/mockMaterials";
import type { PartWax } from "../../../types/recipe.types";
import ModalAlert, { type ModalAlertData } from "../../ui/ModalAlert";

interface WaxRowsProps {
    wax: PartWax[];
    onChange: (wax: PartWax[]) => void;
}

function WaxRows({ wax, onChange }: WaxRowsProps) {
    const [modal, setModal] = useState<ModalAlertData | null>(null);

    const updateWax = (id: string, changes: Partial<PartWax>) => {
        onChange(
            wax.map((row) =>
                row.id === id ? { ...row, ...changes } : row
            )
        );
    };

    const addWax = () => {
        onChange([
            ...wax,
            {
                id: crypto.randomUUID(),
                materialId: null,
                ratio: "",
            },
        ]);
    };

    const removeWax = (id: string) => {
        onChange(wax.filter((row) => row.id !== id));
    };

    const confirmRemoveWax = (id: string) => {
        setModal({
            type: "confirm",
            title: "Ta bort vax?",
            message: "Vaxet tas bort från den här delen av receptet.",
            confirmText: "Ta bort",
            onConfirm: () => {
                removeWax(id);
                setModal(null);
            },
        });
    };

    return (
        <section className="space-y-3">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h4 className="text-sm font-semibold text-[#342D26]">
                        Vax
                    </h4>
                    <p className="mt-1 text-xs text-[#6B625A]">
                        Välj ett eller flera vaxtyper för denna del.
                    </p>
                </div>

                <span className="rounded-full bg-[#EFE4D2] px-2.5 py-1 text-xs font-medium text-[#8C6843]">
                    {wax.length} {wax.length === 1 ? "rad" : "rader"}
                </span>
            </div>

            <div className="space-y-3">
                {wax.map((row, index) => {
                    const availableWaxes = mockWaxes.filter(
                        (material) =>
                            !material.archived ||
                            material.id === row.materialId
                    );

                    return (
                        <div
                            key={row.id}
                            className="grid grid-cols-1 gap-3 rounded-xl border border-[#E6D3B4] bg-[#FAF7F2] p-3 sm:grid-cols-[1fr_130px_90px]"
                        >
                            <div>
                                <label
                                    htmlFor={`wax-material-${row.id}`}
                                    className="mb-1.5 block text-xs font-semibold text-[#8C6843]"
                                >
                                    Vaxtyp {index + 1}
                                </label>

                                <div className="relative">
                                    <select
                                        id={`wax-material-${row.id}`}
                                        value={row.materialId ?? ""}
                                        onChange={(event) =>
                                            updateWax(row.id, {
                                                materialId:
                                                    event.target.value || null,
                                            })
                                        }
                                        className="min-h-11 w-full appearance-none rounded-xl border border-[#E6D3B4] bg-[#FAF7F2] px-3 pr-10 text-sm text-[#342D26] outline-none focus:border-[#8C6843] focus:ring-1 focus:ring-[#8C6843]"
                                    >
                                        <option value="">Välj vax</option>

                                        {availableWaxes.map((material) => (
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
                                    htmlFor={`wax-ratio-${row.id}`}
                                    className="mb-1.5 block text-xs font-semibold text-[#8C6843]"
                                >
                                    Fördelning
                                </label>

                                <div className="relative">
                                    <input
                                        id={`wax-ratio-${row.id}`}
                                        type="number"
                                        inputMode="decimal"
                                        min="0"
                                        value={row.ratio}
                                        onChange={(event) =>
                                            updateWax(row.id, {
                                                ratio: event.target.value,
                                            })
                                        }
                                        placeholder="0"
                                        className="min-h-11 w-full rounded-xl border border-[#E6D3B4] bg-[#FAF7F2] px-3 pr-8 text-sm text-[#342D26] placeholder:text-[#A69A8D] outline-none focus:border-[#8C6843] focus:ring-1 focus:ring-[#8C6843]"
                                    />

                                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-[#6B625A]">
                                        %
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-end gap-2">
                                <div className="min-w-0 flex-1">
                                    <p className="mb-1.5 text-xs font-semibold text-[#8C6843]">
                                        Beräknad mängd
                                    </p>
                                    <div className="flex min-h-11 items-center rounded-xl border border-dashed border-[#D9BE95] bg-[#FAF7F2] px-3 text-sm text-[#6B625A]">
                                        – g
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => confirmRemoveWax(row.id)}
                                    disabled={wax.length === 1}
                                    aria-label={`Ta bort vaxrad ${index + 1}`}
                                    title="Ta bort vaxrad"
                                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E6D3B4] bg-[#FAF7F2] text-[#9B6257] transition hover:border-[#D9BE95] hover:bg-[#F3E3DE] focus-visible:outline-2 focus-visible:outline-[#9B6257] disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <Trash2 size={17} />
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                    type="button"
                    onClick={addWax}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-dashed border-[#D9BE95] bg-[#FAF7F2] px-3 py-2 text-sm font-semibold text-[#8C6843] transition hover:bg-[#EFE4D2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6843]"
                >
                    <Plus size={16} />
                    Lägg till vax
                </button>

                <span className="text-xs text-[#6B625A]">
                    Summa fördelning: –
                </span>
            </div>

            <ModalAlert
                modal={modal}
                onClose={() => setModal(null)}
            />
        </section>
    );
}

export default WaxRows;
